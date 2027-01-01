# The key light's shade on the clothes, evened out. shell.py asks at each corner of the skin how much of the low sun arrives there, for eight ways the figure can stand (aCol, aKind); on the clothes what it found had the
# outline of every fold and, under her right breast, of the breast itself: a dark spot like a stain. Cloth is thin and scatters light, and the hall's sun comes through a glass wall: a shade on it has no edge. Each of its
# corners takes the mean of those within some four centimetres that look the same way, and never lies darker than a third.
# shell.py pack ends with both steps; by themselves: node tools/forms/python.mjs packages/inside/src/models/shell_shade.py (once: `meta.shade` says that it is done)
import os, io, gzip, json, struct, numpy as np; from PIL import Image
FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../data/shell.bin')
def even(path=FILE, wide=.020, least=.20, K=150):
    from scipy.spatial import cKDTree
    d = bytearray(gzip.decompress(open(path, 'rb').read())); n = struct.unpack('<I', d[4:8])[0]; H = json.loads(bytes(d[8:8+n])); base = (8+n+3)//4*4
    if H['meta'].get('shade'): print('shell_shade: done before'); return
    for k in 'wm':
        m = H['meshes'][k][0]; A = m['arrays']; T = {'u16': np.uint16, 's16': np.int16, 'u8': np.uint8}; get = lambda q: np.frombuffer(d, T[A[q][2]], A[q][1], base+A[q][0])
        P = get('position').reshape(-1, 3)/65535.*np.array(m['box'][1])+np.array(m['box'][0]); e = get('aN').reshape(-1, 2)/32767.; N = np.c_[e, 1-abs(e).sum(1)]; t = np.clip(-N[:, 2], 0, 1); N[:, 0] -= np.sign(N[:, 0])*t; N[:, 1] -= np.sign(N[:, 1])*t; N /= np.linalg.norm(N, axis=1)[:, None]
        uv = get('aUv').reshape(-1, 2)/65535.; o = H['images'][k+'_cloth']; C = np.asarray(Image.open(io.BytesIO(bytes(d[base+o[0]:base+o[0]+o[1]]))).convert('RGB'))[:, :, 0]/255.; h, w = C.shape
        on = np.flatnonzero(np.maximum(*[C[np.clip((v*h).astype(int), 0, h-1), np.clip((uv[:, 0]*w).astype(int), 0, w-1)] for v in (uv[:, 1],)*2]) > .5); print(k, 'cloth', len(on), 'of', len(P), 'high', P[on, 1].min().round(2), P[on, 1].max().round(2))
        S = np.c_[get('aCol').reshape(-1, 4), get('aKind').reshape(-1, 4)].astype(float); q = S[on]/255; p, g = P[on], N[on]; D, I = cKDTree(p).query(p, k=K, workers=-1); was = q.copy()
        for _ in range(2):
            W = np.exp(-.5*(D/wide)**2)*np.clip((g[:, None]*g[I]).sum(-1)*1.6-.6, 0, 1); q = (W[..., None]*q[I]).sum(1)/W.sum(1)[:, None]
        q = least+(1-least)*q; S[on] = np.round(q*255); print('  moved by', abs(q-was).mean().round(3), 'at most', abs(q-was).max().round(2)); S = S.astype(np.uint8)
        for c, a in (('aCol', S[:, :4]), ('aKind', S[:, 4:])): i = base+A[c][0]; d[i:i+a.size] = a.tobytes()
    H['meta']['shade'] = 1; j = json.dumps(H, separators=(',', ':'), ensure_ascii=False).encode(); j += b' '*(-(8+len(j)) % 4); z = gzip.compress(b'FUT1'+struct.pack('<I', len(j))+j+bytes(d[base:]), 9, mtime=0); open(path, 'wb').write(z); print('shell.bin', len(z)//1024, 'kB')
# And where the cloth ends: the small picture that says so has dots two millimetres wide, and where the edge does not lie under its band (his right armhole, six millimetres beside it) it was a saw's. The line is drawn
# anew through the dots' middle, over each piece of the sheet by itself: a neighbour on the paper is none on the body. (once: `meta.edge`)
def edge(path=FILE, wide=1.9, steep=2.4):
    from scipy.ndimage import gaussian_filter as G
    from PIL import ImageDraw
    d = bytearray(gzip.decompress(open(path, 'rb').read())); n = struct.unpack('<I', d[4:8])[0]; H = json.loads(bytes(d[8:8+n])); base = (8+n+3)//4*4
    if H['meta'].get('edge'): print('shell_shade, edge: done before'); return
    for k in 'wm':
        m = H['meshes'][k][0]; A = m['arrays']; uv = np.frombuffer(d, np.uint16, A['aUv'][1], base+A['aUv'][0]).copy().reshape(-1, 2)/65535.; t = np.frombuffer(d, np.uint32 if A['index'][2] == 'u32' else np.uint16, A['index'][1], base+A['index'][0]).copy().reshape(-1, 3)
        o = H['images'][k+'_cloth']; C = np.asarray(Image.open(io.BytesIO(bytes(d[base+o[0]:base+o[0]+o[1]]))).convert('RGB')).copy(); h = len(C); M = Image.new('L', (h, h)); D = ImageDraw.Draw(M)
        for q in (uv[t]*h-.5): D.polygon([tuple(x) for x in q], fill=1)
        M = np.asarray(M, float); c = C[:, :, 0]/255.; g = G(c*M, wide)/np.maximum(G(M, wide), 1e-3); near = (M > 0) & (g > .02) & (g < .98); q = np.where(near, np.clip((g-.5)*steep+.5, 0, 1), c); C[:, :, 0] = np.round(q*255)
        b = io.BytesIO(); Image.fromarray(C).save(b, 'WEBP', quality=92, method=6); b = b.getvalue(); d[base+o[0]:base+o[0]+o[1]] = bytes(o[1]); d += bytes(-(len(d)-base) % 4); print(k, 'dots of the cloth\'s edge', int(near.sum()), 'kB', len(b)//1024); o[0] = len(d)-base; o[1] = len(b); d += b
    H['meta']['edge'] = 1; j = json.dumps(H, separators=(',', ':'), ensure_ascii=False).encode(); j += b' '*(-(8+len(j)) % 4); z = gzip.compress(b'FUT1'+struct.pack('<I', len(j))+j+bytes(d[base:]), 9, mtime=0); open(path, 'wb').write(z); print('shell.bin', len(z)//1024, 'kB')
if __name__ == '__main__': even(); edge()
