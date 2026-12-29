# The two figures' outlines as seen level from 32 sides, for their long shadows on the hall's floor and their picture in it: our own shell's skins (data/shell.bin, models/shell.py), nothing else.
#   node tools/forms/python.mjs packages/inside/src/models/hall-figures.py        writes figures.npz into HALL_TMP; then hall-place.py packs it. Again when the skins change shape
#   ... hall-figures.py --into        lays the new pictures into data/hall.bin itself, all else in it byte for byte as it was (what hall-place.py would pack of them; its rays need not run again)
# figures: a tile is 1 m wide and 2 m high, the feet at its foot; column k: seen from k/32 of a turn round to the figure's left; the upper row hers, the lower his
# feet: how open the top of each disc is to the room under whoever stands on it, by rays; a tile is 1 m square, x right, z down, hers and beside it his
import gzip, io, json, os, struct, sys
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); TMP = os.environ['HALL_TMP'].rstrip('/') + '/'; W, H, N, Q = 80, 160, 32, 5
d = gzip.decompress(open(os.environ.get('HALL_SHELL') or os.path.join(HERE, '../../data/shell.bin'), 'rb').read()); n = struct.unpack('<I', d[4:8])[0]; j = json.loads(d[8:8 + n]); at = 8 + n; at += -at % 4
def skin(w):
    m = j['meshes'][w][0]; o, c, _ = m['arrays']['position']; b = np.array(m['box']); i, k, t = m['arrays']['index']
    return b[0] + np.frombuffer(d, '<u2', c, at + o).reshape(-1, 3) / 65535 * b[1], np.frombuffer(d, '<u2' if t == 'u16' else '<u4', k, at + i).reshape(-1, 3)
out = np.zeros((2 * H, N * W), np.uint8)
for r, w in enumerate('wm'):
    v, f = skin(w); print(w, v.min(0).round(3), v.max(0).round(3), len(f))
    for k in range(N):
        a = k / N * 2 * np.pi; u = v[:, 0] * np.cos(a) - v[:, 2] * np.sin(a); x = (u + .5) * W * Q; y = (1 - v[:, 1] / 2) * H * Q
        im = Image.new('L', (W * Q, H * Q)); D = ImageDraw.Draw(im); P = np.stack([x, y], 1)[f].reshape(-1, 6)
        for t in P: D.polygon(t.tolist(), fill=255)
        out[r * H:(r + 1) * H, k * W:(k + 1) * W] = np.asarray(im).reshape(H, Q, W, Q).mean((1, 3)).round()
from embreex import rtcore_scene as rs, mesh_construction as mc
FT, RAYS = 256, 400; feet = np.zeros((FT, 2 * FT), np.uint8); r = np.random.default_rng(5)
for i, w in enumerate('wm'):
    v, f = skin(w); S = rs.EmbreeScene(); mc.TriangleMesh(S, v[f].astype(np.float32)); u = (np.arange(FT) + .5) / FT - .5; x, z = np.meshgrid(u, u); on = (x ** 2 + z ** 2 < .46 ** 2).ravel(); p = np.stack([x.ravel(), np.full(FT * FT, .0012), z.ravel()], 1)[on]; o = np.zeros(len(p))
    for _ in range(RAYS): a, q = r.random(len(p)) * 2 * np.pi, r.random(len(p)); j_ = r.uniform(-.5, .5, (len(p), 2)) / FT; d_ = np.stack([np.sqrt(q) * np.cos(a), np.sqrt(1 - q), np.sqrt(q) * np.sin(a)], 1); o += S.run((p + np.c_[j_[:, 0], 0 * a, j_[:, 1]]).astype(np.float32), d_.astype(np.float32), query='OCCLUDED') < 0
    t = np.ones(FT * FT); t[on] = o / RAYS; feet[:, i * FT:(i + 1) * FT] = (t.reshape(FT, FT) * 255).round(); print(w, 'disc: open', np.round(np.quantile(o / RAYS, [0, .05, .25, .5]), 2))
np.savez_compressed(TMP + 'figures.npz', a=out, feet=feet); Image.fromarray(out).save(TMP + 'figures.png'); Image.fromarray(feet).save(TMP + 'feet.png'); print('figures', out.shape, feet.shape)
if '--into' in sys.argv:
    F = os.path.join(HERE, '../../data/hall.bin'); d = gzip.decompress(open(F, 'rb').read()); n = struct.unpack('<I', d[4:8])[0]; j = json.loads(d[8:8 + n]); at = 8 + n; at += -at % 4; new, blobs, end = {}, [], 0
    for k, a, q in (('figures', out, 80), ('feet', feet, 92)): b = io.BytesIO(); Image.fromarray(a).save(b, 'WEBP', quality=q, method=6); new[k] = b.getvalue()
    for g, k in sorted(((g, k) for g in ('arrays', 'images') for k in j[g]), key=lambda q: j[q[0]][q[1]][0]) + [('images', k) for k in new if k not in j['images']]:   # (everything one after the other: a picture that is replaced leaves no hole)
        o, c, *_ = j[g].get(k, [0, 0]); b = new[k] if g == 'images' and k in new else d[at + o:at + o + c * (1 if g == 'images' else {'8': 1, '6': 2, '2': 4}[j[g][k][2][-1]])]
        j[g][k] = [end, len(b) if g == 'images' else c, j[g][k][2] if k in j[g] else 'image/webp']; pad = -len(b) % 4; blobs += [b, b'\0' * pad]; end += len(b) + pad
    js = json.dumps(j, separators=(',', ':')).encode(); head = b'FUT1' + struct.pack('<I', len(js)) + js; head += b'\0' * (-len(head) % 4); z = gzip.compress(head + b''.join(blobs), 9, mtime=0); open(F, 'wb').write(z); print('hall.bin', len(z) // 1024, 'KB packed')
