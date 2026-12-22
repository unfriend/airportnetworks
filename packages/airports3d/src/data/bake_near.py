"""The living globe's maps, the near ones: the land as finely as it was measured, for a viewer on a page who comes close.
The six faces' angles, not their flat sides, are cut into 6 x 6 tiles of 15 degrees (1,024 texels: 1.6 km each everywhere),
one file for each with land in it, near/<face><column><row>.bin: four lengths (Uint32), then four AVIF pictures:
  colour   1024     Blue Marble at 1 km, graded and snowed on as bake_land.py does the coarse one
  slopes   2048 x 1024, grey: the fall of the drawn ground to the east, beside it to the north
  water    2048 x 1024, grey: the way to the water's edge (+ over water, 8 texels each way), beside it the night's lights
  height   512, grey: the drawn ground here less the coarse mesh's (ground.bin), which this must match: bake it again after that
and near/tiles.json, their names. Steps: python3 bake_near.py <raw> <work> <maps folder> maps, then the same with heights, then
with tiles (or tiles 521,431 for those alone; paint instead of tiles: their colour, shore and lights only). The heights: one gain for everything makes needles of real ridges, 5 km apart and 2 km high;
so the broad shape is lifted as the coarse mesh is, what is finer less and less, and least where the land is wildest."""
import sys, os, io, json, time
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from numba import njit
from cube import *
RAW, OUT, TO, STEP = sys.argv[1:5]; ONLY = sys.argv[5].split(',') if len(sys.argv) > 5 else None
T0 = time.time(); say = lambda *a: print(f'{time.time() - T0:6.1f}s', *a, flush=True)
R = 6371000.0; N, T, G = 6, 1024, 2                      # tiles across a face, texels across a tile, its rim (its neighbours' first texels)
GW, GH, M = 21600, 10800, 48; CW, CH = 40960, 20480             # ETOPO's grid; Blue Marble's, the lights' and the water's at 1 km

def blurb(a, la, s):
    """cube.py's blur for a band of the globe: la, each row's latitude"""
    k = s * a.shape[1] / 360; a = ndi.gaussian_filter1d(a, k, axis=0, mode='nearest', truncate=3)
    sg = np.minimum(k / np.maximum(np.cos(np.radians(la)), .02), a.shape[1] / 6) * 2 * np.pi / a.shape[1]
    f = np.fft.rfft(a, axis=1); m = np.arange(f.shape[1]); f *= np.exp(-.5 * (sg[:, None] * m[None]) ** 2); return np.fft.irfft(f, n=a.shape[1], axis=1).astype('f4')
def mosaic(name, ext, ch, fill, to, f=lambda a: a):
    m = np.lib.format.open_memmap(to, 'w+', 'u1', (CH, CW, ch) if ch > 1 else (CH, CW)); m[:] = fill
    for r in range(40):
        for c in range(80):
            p = f'{RAW}/{name}/{r}-{c}.{ext}'
            if os.path.exists(p): m[r * 512:r * 512 + 512, c * 512:c * 512 + 512] = f(np.asarray(Image.open(p).convert('RGBA' if ext == 'png' and name == 'wm6' else 'RGB')))
    m.flush(); return m

s60 = int((90 + 60) / 180 * CH)
if STEP == 'maps':
    # ---- the water: seas, lakes and broad rivers; a river of a pixel or two would come out as a string of beads: left to the ground's colour
    w = mosaic('wm6', 'png', 1, 1, f'{OUT}/w40.npy', lambda a: (a[..., 3] > 127).astype('u1')); say('water read')
    sea8 = np.load(f'{OUT}/seaf.npy').astype('f4')
    for r in range(s60, CH, 1024): w[r:r + 1024] = (np.asarray(Image.fromarray(sea8).resize((CW, min(1024, CH - r)), Image.BILINEAR, box=(0, r / 5, 8192, min(r + 1024, CH) / 5))) > .5)      # (the far south is not in it)
    for r in range(0, s60, 1024):
        a, b = max(r - 8, 0), min(r + 1032, s60); q = w[a:b] > 0; o = ndi.binary_dilation(ndi.binary_opening(q, np.ones((3, 3))), iterations=2) & q; w[r:min(r + 1024, s60)] = o[r - a:r - a + min(1024, s60 - r)]
    q = w[::2, ::2].astype('u1') + w[1::2, ::2] + w[::2, 1::2] + w[1::2, 1::2] >= 2; lab, n = ndi.label(q); big = np.bincount(lab.ravel()); keep = big > 14; keep[0] = False; sea = big.argsort()[::-1]; sea = [k for k in sea if k][:1]; say('waters', n, 'kept', keep.sum(), 'the sea', big[sea[0]])
    k2 = keep[lab]; w[:] = np.repeat(np.repeat(ndi.binary_dilation(k2), 2, 0), 2, 1) & (w > 0); isea = lab == sea[0]; w.flush(); del lab, q, k2; np.save(f'{OUT}/isea.npy', isea)
    # ---- the lights, as bake_sky.py reads them, at 1 km (the lower seven tenths; over that how white a city's heart is), and Blue Marble
    def lights(a):
        n = a.astype('f4') / 255; warm = n[..., 0] * .6 + n[..., 1] * .4; li = np.clip((warm - .10 - .8 * np.maximum(n[..., 2] - n[..., 0], 0)) / .75, 0, 1) * np.clip(np.maximum((n[..., 0] - n[..., 2] + .10) * 6, (warm - .6) * 5), 0, 1); return np.round((np.sqrt(li) * .7 + np.clip((n[..., 2] - .55) / .45, 0, 1) * .3) * 255)
    mosaic('bk6', 'png', 1, 0, f'{OUT}/li41.npy', lights); mosaic('bm6', 'jpeg', 3, 0, f'{OUT}/bm40.npy'); say('lights, colours')
if STEP in ('maps', 'rivers'):
    # ---- a broad river comes out of that as a string of beads, and one that carries mud is brown: both left to the ground's own colour
    w = np.load(f'{OUT}/w40.npy', mmap_mode='r+'); c40 = np.load(f'{OUT}/bm40.npy', mmap_mode='r'); isea = np.load(f'{OUT}/isea.npy', mmap_mode='r'); B, E = 2048, 256; gone = 0
    for y in range(0, s60, B):
        for x in range(0, CW, B):
            y0, y1 = max(y - E, 0), min(y + B + E, s60); xs = np.arange(x - E, x + B + E) % CW; q = np.asarray(w[y0:y1][:, xs]) > 0; ins = np.repeat(np.repeat(isea[y0 // 2:y1 // 2][:, xs[::2] // 2], 2, 0), 2, 1); q0 = q & ~ins
            if not q0.any(): continue
            lab, n = ndi.label(q0); at = range(n + 1); size1 = np.bincount(lab.ravel()); d, (iy, ix) = ndi.distance_transform_edt(~q0, return_indices=True); by = lab[iy, ix] * (d <= 7) * (lab == 0) * ~ins; raw = np.zeros(q.shape, bool)
            for r in range(y0 // 512, (y1 - 1) // 512 + 1):
                for k in range((x - E) // 512, (x + B + E - 1) // 512 + 1):
                    p = f'{RAW}/wm6/{r}-{k % 80}.png'
                    if os.path.exists(p): raw[max(r * 512 - y0, 0):r * 512 + 512 - y0, max(k * 512 - x + E, 0):k * 512 + 512 - x + E] = (np.asarray(Image.open(p).convert('RGBA'))[..., 3] > 127)[max(y0 - r * 512, 0):y1 - r * 512, max(x - E - k * 512, 0):x + B + E - k * 512]
            c = np.asarray(c40[y0:y1][:, xs]).astype('f4'); lum = c @ np.array([.3, .6, .1], 'f4'); lat = abs(90 - (y + B / 2) / CH * 180); ring = np.bincount((by * raw).ravel(), minlength=n + 1) / np.maximum(size1, 1)
            red, blue, own = (ndi.mean(a, lab, at) for a in (c[..., 0], c[..., 2], lum)); round_ = ndi.mean(lum, by * ~raw, at)
            out = (red > blue * 1.12) & (red > 34) & (own > .75 * round_) | (ring > (.06 if lat < 25 else .16)) & (size1 < 2500) & (lat < 47) | (size1 < 700) & (lat < 14); out[0] = False; gone += out.sum()
            keep = ~out[lab]; a, b = y - y0, min(y + B, s60) - y0; w[y:y + b - a, x:x + B] = (q & keep)[a:b, E:E + B]
    w.flush(); say('waters given back to the ground', gone)
if STEP == 'heights':
    import h5py
    isea = np.load(f'{OUT}/isea.npy').astype('f4')
    z = h5py.File(f'{RAW}/etopo.nc', 'r')['z']; h8 = np.load(f'{OUT}/h.npy'); b3 = blur(h8, .9); b9 = blur(h8, 2.6); lake = blur(np.load(f'{OUT}/lake.npy').astype('f4'), .03); H8 = np.load(f'{OUT}/H.npy')
    hn = np.lib.format.open_memmap(f'{OUT}/hn.npy', 'w+', 'f4', (GH, GW)); hs = {k: np.lib.format.open_memmap(f'{OUT}/hs{k}.npy', 'w+', 'f4', (GH, GW)) for k in 'AB'}
    up = lambda a, y0, y1: np.asarray(Image.fromarray(a).resize((GW, y1 - y0), Image.BILINEAR, box=(0, y0 * a.shape[0] / GH, a.shape[1], y1 * a.shape[0] / GH)), 'f4')
    for y in range(0, GH, 900):
        a, b = max(y - 90, 0), min(y + 990, GH); la = 90 - (np.arange(a, b) + .5) / 60; h = np.maximum(z[GH - b:GH - a][::-1].astype('f4'), 0)
        hA, hB, hC = blurb(h, la, .055), blurb(h, la, .16), blurb(h, la, .42); h3, h9 = up(b3, a, b), up(b9, a, b); wild = np.sqrt(np.maximum(blurb((h - hB) ** 2, la, .22), 0))
        k = 1 / np.sqrt(1 + (wild / 260) ** 2)
        shore = 1 - np.clip(2.4 * blurb(up(isea, a, b), la, .05), 0, 1)      # (a coast starts at the sea and rises from it, however high the land behind is)
        H = shore * (15 * h9 + 21 * (h3 - h9) + 19 * (hC - h3)) + (.3 + .7 * shore) * (8 + 7 * k) * (hB - hC) + (4.5 + 6 * k) * (hA - hB) + (3 + 5.5 * k) * (h - hA); H = np.maximum(H / R, 0)
        H = np.where(H > .03, .03 + .022 * np.tanh((H - .03) / .022), H); l = np.clip(up(lake, a, b) * 1.6 - .3, 0, 1); H = H + (up(H8, a, b) - H) * l
        s = slice(y - a, y - a + 900); hn[y:y + 900] = H[s]; hs['A'][y:y + 900] = hA[s]; hs['B'][y:y + 900] = blurb(h, la, .35)[s]; say('heights', y, H.max())
if STEP not in ('tiles', 'paint'): sys.exit(0)

w40 = np.load(f'{OUT}/w40.npy', mmap_mode='r'); li41 = np.load(f'{OUT}/li41.npy', mmap_mode='r'); bm40 = np.load(f'{OUT}/bm40.npy', mmap_mode='r'); hn = np.load(f'{OUT}/hn.npy', mmap_mode='r'); hA, hB = (np.load(f'{OUT}/hs{k}.npy', mmap_mode='r') for k in 'AB')
import h5py
z = h5py.File(f'{RAW}/etopo.nc', 'r')['z']; b3 = blur(np.load(f'{OUT}/h.npy'), 1.1)
def dirs(f, i, j, n, g, sub=(0, 0), more=0):
    """the directions of a tile's texels (n across, g of them its rim, more: so many beyond that)"""
    k = np.arange(-more, n + more) + .5; a = np.tan(((i + (k + sub[0] - g) / (n - 2 * g)) / N * 2 - 1) * np.pi / 4); b = np.tan(((j + (k + sub[1] - g) / (n - 2 * g)) / N * 2 - 1) * np.pi / 4)
    s, t = np.meshgrid(a, b); o = np.ones_like(s); d = np.stack([(o, -t, -s), (-o, -t, s), (s, o, t), (s, -o, -t), (s, -t, o), (-s, -t, -o)][f], -1); return (d / np.linalg.norm(d, axis=-1, keepdims=True)).astype('f4')
def crop(m, la, lo, south=False):
    """a world map's part under these places, and where they lie in it (rows, columns)"""
    H, W = m.shape[:2]; y = (90 - la) / 180 * H - .5; x = (lo + 180) / 360 * W - .5
    if x.max() - x.min() > W * .6: x = np.where(x < W / 2, x + W, x)
    y0, y1 = max(int(y.min()) - 2, 0), min(int(y.max()) + 3, H); x0, x1 = int(np.floor(x.min())) - 2, int(x.max()) + 3
    rows = (lambda c: m[H - y1:H - y0, c][::-1]) if south else (lambda c: m[y0:y1, c]); parts = []; c = x0
    while c < x1: e = min(x1, (c // W + 1) * W); parts.append(rows(slice(c % W, c % W + e - c))); c = e
    return np.concatenate(parts, 1), y - y0, x - x0
def take(m, v, order=1, south=False):
    la, lo = latlon(v); a, y, x = crop(m, la, lo, south); a = a.astype('f4')
    return ndi.map_coordinates(a, [y, x], order=order, mode='nearest') if a.ndim == 2 else np.stack([ndi.map_coordinates(a[..., k], [y, x], order=order, mode='nearest') for k in range(a.shape[2])], -1)
def fine(m, f, i, j, more):      # (four places a texel, for maps finer than it)
    return sum(take(m, dirs(f, i, j, T, G, (a, b), more)) for a in (-.25, .25) for b in (-.25, .25)) / 4
# ---- the coarse mesh's own height at a direction: each triangle over the texels it covers
b = open(f'{TO}/ground.bin', 'rb').read(); n, m = np.frombuffer(b, '<u4', 2); r = np.frombuffer(b, '<u2', n * 3, 8).reshape(-1, 3); a = r[:, :2].view('<i2') / 32767; h = r[:, 2] / 65535 * .06
x, zz = a[:, 0].copy(), a[:, 1].copy(); y = 1 - abs(x) - abs(zz); sg = lambda v: np.where(v < 0, -1, 1); q = y < 0; x[q], zz[q] = ((1 - abs(zz)) * sg(x))[q], ((1 - abs(x)) * sg(zz))[q]
P = np.stack([x, y, zz], -1); P /= np.linalg.norm(P, axis=1, keepdims=True); P *= (1 + h)[:, None]; tri = np.frombuffer(b, '<u2' if n <= 65535 else '<u4', m * 3, 8 + n * 6 + (2 if n % 2 else 0)).reshape(-1, 3)
AX = [(2, -1, 1, -1, 0, 1), (2, 1, 1, -1, 0, -1), (0, 1, 2, 1, 1, 1), (0, 1, 2, -1, 1, -1), (0, 1, 1, -1, 2, 1), (0, -1, 1, -1, 2, -1)]
@njit(cache=True)
def raster(P, tri, px, py, pm, v, out):
    n = v.shape[0]
    for k in range(tri.shape[0]):
        a, b, c = tri[k]
        if min(pm[a], pm[b], pm[c]) < .3: continue
        x0 = int(np.floor(min(px[a], px[b], px[c]))) - 3; x1 = int(np.ceil(max(px[a], px[b], px[c]))) + 3; y0 = int(np.floor(min(py[a], py[b], py[c]))) - 3; y1 = int(np.ceil(max(py[a], py[b], py[c]))) + 3
        if x1 < 0 or y1 < 0 or x0 >= n or y0 >= n: continue
        M = np.empty((3, 3))
        for q in range(3): M[q, 0] = P[a, q]; M[q, 1] = P[b, q]; M[q, 2] = P[c, q]
        I = np.linalg.inv(M)
        for y in range(max(y0, 0), min(y1 + 1, n)):
            for x in range(max(x0, 0), min(x1 + 1, n)):
                d = v[y, x]; s = 0.; ok = True
                for q in range(3):
                    u = I[q, 0] * d[0] + I[q, 1] * d[1] + I[q, 2] * d[2]; s += u
                    if u < -1e-5: ok = False
                if ok: out[y, x] = max(out[y, x], 1 / s - 1)
def mesh(f, i, j, n, g):
    c = AX[f]; ma = P[:, c[4]] * c[5]; s = np.where(ma > .05, ma, 1); px, py = (((np.arctan2(P[:, c[k]] * c[k + 1], s) * 4 / np.pi + 1) / 2 * N - q) * (n - 2 * g) + g - .5 for k, q in ((0, i), (2, j)))
    out = np.full((n, n), -1., 'f8'); raster(P, tri, px, py, ma / np.linalg.norm(P, axis=1), dirs(f, i, j, n, g).astype('f8'), out); assert (out > -1).all(); return out
def avif(a, q, **k): o = io.BytesIO(); Image.fromarray(a).save(o, format='AVIF', quality=q, speed=4, **k); return o.getvalue()
b8 = lambda a: np.clip(np.round(a), 0, 255).astype('u1')
def shore(water, f, i, j):
    """the way to the water's edge, in texels, 8 each way, and the lights"""
    wet = water > .5; way = np.where(wet, ndi.distance_transform_edt(wet) - .5, .5 - ndi.distance_transform_edt(~wet)) if wet.any() and not wet.all() else np.full(wet.shape, 99. if wet.any() else -99.)
    way = np.where(np.abs(way) < 1.2, (water - .5) * 2, way); way = ndi.gaussian_filter(np.clip(way, -9, 9), .7)
    # (the map is as white as it can be over all of a large city: how much of one lies round a place says where its heart is)
    li = fine(li41, f, i, j, M) / 255; hot = np.maximum(li - .7, 0) / .3; li = np.minimum(li, .7) + .3 * hot * (.12 + .88 * np.clip(ndi.gaussian_filter(hot, 9) * 1.25, 0, 1) ** 1.6)
    return np.concatenate([b8(128 + 127 * way[M:-M, M:-M] / 8), b8(li[M:-M, M:-M] * 255)], 1)
os.makedirs(f'{TO}/near', exist_ok=True); names = []; size = np.zeros(4, 'i8'); worst = []
for f, i, j in [(f, i, j) for f in range(6) for j in range(N) for i in range(N)]:
    name = f'{f}{i}{j}'
    if ONLY and name not in ONLY: continue
    v = dirs(f, i, j, T, G, more=M); la, lo = latlon(v); water = fine(w40, f, i, j, M)
    if (water[M:-M, M:-M] < .5).sum() < 14: continue
    # the land's colour, carried out over the water
    c = fine(bm40, f, i, j, M) / 255; bad = (water > .12) | ((c.sum(-1) < .30) & (c[..., 2] > c[..., 0] + .02) & (c[..., 2] > c[..., 1] + .005))
    # (water that map has and the mask has not: an inkblot in a desert, a brown rim along the ice in the south)
    lum = ndi.gaussian_filter(c @ np.array([.3, .6, .1], 'f4'), 14); bad |= ndi.maximum_filter((c.sum(-1) < .40) & (lum > .38), 5)
    if bad.all(): continue
    d, idx = ndi.distance_transform_edt(bad, return_indices=True); c = c[idx[0], idx[1]]; soft = np.stack([ndi.gaussian_filter(c[..., k], 24) for k in range(3)], -1); c += (soft - c) * np.clip((d - 3) / 24, 0, 1)[..., None]
    h, h1, h2 = take(z, v, south=True).clip(0), take(hA, v), take(hB, v); c[(la < -60) & (h < 250) & (ndi.maximum_filter(water, 25) > .5)] = [.90, .92, .95]; lin, white = grade(c, 20); cav = np.tanh((h1 - h2) / 420) * .30 + np.tanh((h2 - take(b3, v)) / 700) * .16; lin *= (1 + cav + np.tanh((h - h1) / 260) * .10)[..., None]
    lin = snowed(lin, white, h, h1, h2, cav, np.abs(la)); col = srgb(lin)
    if STEP == 'paint' and os.path.exists(f'{TO}/near/{name}.bin'):      # (colour, shore and lights alone, into the files that are there)
        p = f'{TO}/near/{name}.bin'; b = open(p, 'rb').read(); ln = np.frombuffer(b, '<u4', 4).copy(); o = [16, *(16 + np.cumsum(ln).astype(int)).tolist()]; q = [b[o[k]:o[k + 1]] for k in range(4)]
        q[0] = avif(b8(col[M:-M, M:-M] * 255), 44, subsampling='4:2:0'); q[2] = avif(shore(water, f, i, j), 44); ln[:] = [len(k) for k in q]; open(p + '.part', 'wb').write(ln.tobytes() + b''.join(q)); os.replace(p + '.part', p); names.append(name); size += ln; say(name, *(ln // 1000)); continue
    # the drawn ground's fall, east and north, one difference of ETOPO's grid
    e = np.stack([v[..., 2], 0 * la, -v[..., 0]], -1); e /= np.maximum(np.linalg.norm(e, axis=-1, keepdims=True), 1e-4); no = np.cross(v, e); s = np.radians(1 / 60) * .75
    un = lambda q: q / np.linalg.norm(q, axis=-1, keepdims=True); gx, gy = ((take(hn, un(v + q * s)) - take(hn, un(v - q * s))) / (2 * s) for q in (e, no)); land = np.clip(1.5 - water * 1.5, 0, 1)
    slope = np.concatenate([b8(128 + 127 * (g / np.sqrt(1 + (g / 1.5) ** 2) / 1.5 * land)[M:-M, M:-M]) for g in (gx, gy)], 1)
    misc = shore(water, f, i, j)
    vm = dirs(f, i, j, 512, 1); dh = take(hn, vm) - mesh(f, i, j, 512, 1); hh = b8(128 + 127 * np.sign(dh) * np.sqrt(np.clip(np.abs(dh) / .008, 0, 1)))
    parts = [avif(b8(col[M:-M, M:-M] * 255), 44, subsampling='4:2:0'), avif(slope, 42), avif(misc, 44), avif(hh, 52)]; ln = np.array([len(p) for p in parts], '<u4')
    p = f'{TO}/near/{name}.bin'; open(p + '.part', 'wb').write(ln.tobytes() + b''.join(parts)); os.replace(p + '.part', p); names.append(name); size += ln
    say(name, f'{la[M:-M, M:-M].min():.0f} to {la[M:-M, M:-M].max():.0f} N, {lo[T // 2, T // 2]:.0f} E', *(ln // 1000), 'height off the mesh', np.round([dh.min(), dh.max()], 4))
json.dump(sorted(x[:3] for x in os.listdir(f'{TO}/near') if x.endswith('.bin')), open(f'{TO}/near/tiles.json', 'w')); say(len(names), 'tiles', *(size // 1000), 'kB, together', size.sum() // 1000)
