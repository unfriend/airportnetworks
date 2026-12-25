# work/mesh.npz, comb.npy, coat.png and fur.png into the files the headset fetches: ../cat.bin (a line of JSON, then the
# numbers), ../coat.webp, ../fur.webp. pack.py <work folder> [pixels of the pictures]
import sys, os, json, numpy as np, body as B
from PIL import Image
work, out = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); N = int(sys.argv[2]) if len(sys.argv) > 2 else 1024
M = np.load(os.path.join(work, 'mesh.npz')); comb = np.load(os.path.join(work, 'comb.npy'))
v = M['v'] / 100; n = M['n']; bn = [str(b) for b in M['bones']]
lo, hi = v.min(0), v.max(0); q = np.round((v - lo) / (hi - lo) * 65535).astype('<u2')
q4 = np.zeros((len(v), 4), '<u2'); q4[:, :3] = q
s8 = lambda a, w=None: np.concatenate([np.clip(np.round(a * 127), -127, 127), np.zeros((len(a), 1)) if w is None else np.round(w * 127)[:, None]], 1).astype('i1')
F = np.asarray(Image.open(os.path.join(work, 'fur.png'))); fi = np.clip((M['uv'] * F.shape[0]).astype(int), 0, F.shape[0] - 1); flen = F[fi[:, 1], fi[:, 0], 2] / 255   # (how long the coat is at each corner)
w = np.round(M['bw'] * 255).astype(int); w[:, 0] += 255 - w.sum(1)
# (the fur's order: triangles kept near one another in the file are near one another on the cat, for the GPU's cache)
parts = [('pos', q4.tobytes(), 'u2n4'), ('nor', s8(n).tobytes(), 'i1n4'), ('comb', s8(comb, flen).tobytes(), 'i1n4'), ('uv', np.round(np.clip(M['uv'], 0, 1) * 65535).astype('<u2').tobytes(), 'u2n2'),
         ('bi', M['bi'].astype('u1').tobytes(), 'u1i4'), ('bw', w.astype('u1').tobytes(), 'u1n4'), ('idx', M['f'].astype('<u2').tobytes(), 'u2')]
head = {'v': 1, 'n': len(v), 'tri': len(M['f']), 'lo': lo.round(6).tolist(), 'hi': hi.round(6).tolist(), 'open': B.OPEN,
        'bones': [[b, bn.index(B.J[b][0]) if B.J[b][0] else -1, *(B.J[b][1] / 100).round(5).tolist()] for b in bn], 'eye': B.ER / 100, 'parts': {}}
off = 0; body = b''
for k, b, t in parts: head['parts'][k] = [off, len(b), t]; b += b'\0' * (-len(b) % 4); body += b; off += len(b)
h = json.dumps(head, separators=(',', ':')).encode(); h += b' ' * (-(len(h) + 1) % 4) + b'\n'
open(os.path.join(out, 'cat.bin'), 'wb').write(h + body)
for f, ql, n in (('coat', 88, N), ('fur', 74, 2 * N)): Image.open(os.path.join(work, f + '.png')).resize((n, n), Image.BOX).save(os.path.join(out, f + '.webp'), quality=ql, method=6)
print({f: os.path.getsize(os.path.join(out, f)) for f in ('cat.bin', 'coat.webp', 'fur.webp')}, len(v), 'corners', len(M['f']), 'triangles')
