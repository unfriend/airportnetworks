# The two figures' outlines as seen level from 32 sides, for their long shadows on the hall's floor and their picture in it: our own shell's skins (data/shell.bin, models/shell.py), nothing else.
#   node tools/forms/python.mjs packages/inside/src/models/hall-figures.py        writes figures.npz into HALL_TMP; then hall-place.py packs it. Again when the skins change shape
# A tile is 1 m wide and 2 m high, the feet at its foot; column k: seen from k/32 of a turn round to the figure's left; the upper row hers, the lower his
import gzip, json, os, struct, sys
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
np.savez_compressed(TMP + 'figures.npz', a=out); Image.fromarray(out).save(TMP + 'figures.png'); print('figures', out.shape)
