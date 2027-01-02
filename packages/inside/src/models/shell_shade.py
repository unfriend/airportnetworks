# The key light's shade on the clothes, evened out. shell.py asks at each corner of the skin how much of the low sun arrives there, for eight ways the figure can stand (aCol, aKind); on the clothes what it found had the
# outline of every fold and, under her right breast, of the breast itself: a dark spot like a stain. Cloth is thin and scatters light, and the hall's sun comes through a glass wall: a shade on it has no edge. Each of its
# corners takes the mean of those within some four centimetres that look the same way, and never lies darker than a third.
# shell.py pack ends with these steps; by themselves: node tools/forms/python.mjs packages/inside/src/models/shell_shade.py (once: `meta.shade` says that it is done)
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
# And his shirt's one straight crease, from under his right arm down over the ribs to the belly: a step of the form itself, ruled as with a ruler. Its places stay (the trunk's opening runs beside it); what the light asks for,
# the corners' normals and the fine ones of the sheet, goes over it evenly. (once: `meta.fold`) FOLD: seen from 35 degrees to his right, from where to where, metres across and up, and how far round it
FOLD = ((-.085, 1.331), (.066, 1.138), .030)
def fold(path=FILE, wide=.017):
    from scipy.spatial import cKDTree; from scipy.ndimage import gaussian_filter as G; from shell_crop import Bin, drawn, nz, sm
    B = Bin(path); k = 'm'
    if B.H['meta'].get('fold'): print('shell_shade, fold: done before'); return
    P, N, uv, I = B.mesh(k); a = np.radians(-35); ax, dr = np.array([np.cos(a), 0, -np.sin(a)]), np.array([np.sin(a), 0, np.cos(a)]); q = np.c_[P @ ax, P[:, 1]]; A, E, far = (np.array(x) for x in FOLD); d = E-A; L = np.linalg.norm(d); d = d/L; s = (q-A) @ d; off = np.abs((q-A) @ [-d[1], d[0]]); C = B.pic(k+'_cloth')[:, :, 0]/255.; h = len(C)
    cloth = C[np.clip((uv[:, 1]*h).astype(int), 0, h-1), np.clip((uv[:, 0]*h).astype(int), 0, h-1)] > .5; w = sm(far, .45*far, off)*sm(-.022, .004, s)*sm(L+.022, L-.004, s)*(N @ dr > -.1)*cloth; on = np.flatnonzero(w > 0); near = np.flatnonzero(cloth & (N @ dr > -.3)); D, J = cKDTree(P[near]).query(P[on], k=240); g = np.exp(-.5*(D/wide)**2); M = N.copy(); M[on] = nz(N[on]*(1-w[on, None])+nz((g[..., None]*N[near][J]).sum(1))*w[on, None]); print('the fold: corners', len(on), 'turned by', np.degrees(np.arccos(np.clip((M[on]*N[on]).sum(1), -1, 1))).max().round(1), 'degrees at most')
    o = B.H['meshes'][k][0]['arrays']['aN']; e = M/abs(M).sum(1)[:, None]; e = np.where(e[:, 2:] < 0, (1-abs(e[:, 1::-1]))*np.where(e[:, :2] < 0, -1, 1), e[:, :2]); was = np.frombuffer(bytes(B.d[B.base+o[0]:B.base+o[0]+2*o[1]]), np.int16).reshape(-1, 2).copy(); was[on] = np.round(e[on]*32767).astype(np.int16); B.d[B.base+o[0]:B.base+o[0]+2*o[1]] = was.tobytes()
    pic = B.pic(k).copy(); W = len(pic); T = I[np.isin(I, on).any(1)]; O, got = drawn(uv*W, np.c_[N, M, w].astype(np.float32), T, (W, W)); f = pic[:, :, :3]/127.5-1; hi = nz(O[..., :3]+f*abs(f)); m = got.astype(float); calm = nz(np.stack([G(hi[..., i]*m, 9) for i in range(3)], 2)); t = np.clip(O[..., 6:], 0, 1)*got[..., None]; n = nz(hi*(1-.9*t)+calm*.9*t); f2 = n-nz(O[..., 3:6]); f2 = np.sign(f2)*np.sqrt(np.clip(abs(f2), 0, 1))*.5+.5
    op = pic[:, :, 3]/255.; pale = G(op*m, 14)/np.maximum(G(m, 14), 1e-3); pic[:, :, :3] = np.where(got[..., None], np.round(f2*255), pic[:, :, :3]); pic[:, :, 3] = np.where(got, np.round(255*(op*(1-t[..., 0])+np.maximum(op, pale)*t[..., 0])), pic[:, :, 3]); B.put(k, pic, quality=90, exact=True, alpha_quality=86); B.H['meta']['fold'] = 1; B.save(path)
# And where two pieces of the sheet meet at an armhole, each had its own end of the cloth: steps of two millimetres, and at the back of his left shoulder a tooth of eight. Here the line is drawn anew on the body itself, over
# the pieces' borders: a dot is cloth where most of what lies round it on the body is. (once: `meta.holes`)
def holes(path=FILE, wide=dict(m=7., w=6.)):
    from scipy.spatial import cKDTree; from scipy.ndimage import distance_transform_edt as edt; from shell_crop import Bin, drawn, nz
    B = Bin(path)
    if B.H['meta'].get('holes'): print('shell_shade, holes: done before'); return
    for k in 'mw':
        P, N, uv, I = B.mesh(k); c0 = np.array(B.H['meta'][k]['balls']['head'][0][:3]); cl = B.pic(k+'_cloth').copy(); h = len(cl); q = (P-c0)*1000; T = I[(abs(q[I][:, :, 0]).mean(1) > 55) & (abs(q[I][:, :, 1]+235).mean(1) < 130)]; O, on = drawn(uv*h, np.c_[q, N].astype(np.float32), T, (h, h))
        ys, xs = np.where(on); p, n = O[ys, xs, :3], nz(O[ys, xs, 3:]); c = cl[ys, xs, 0]/255.; t = cKDTree(p); side = cKDTree(p[c < .5]), cKDTree(p[c >= .5]); e = np.maximum(side[0].query(p)[0], side[1].query(p)[0]); i = np.where(e < 15)[0]; s = wide[k]
        room = 1/np.array([len(x) for x in t.query_ball_point(p, 4.)]); g = np.zeros(len(i)); c1 = c.copy()
        for a in list(range(0, len(i), 4000))*(2 if k == 'w' else 1):
            b = i[a:a+4000]; D, J = t.query(p[b], k=700, distance_upper_bound=3*s); J_ = np.minimum(J, len(p)-1); W = np.where(np.isfinite(D), np.exp(-.5*(D/s)**2)*np.clip((n[b][:, None]*n[J_]).sum(2)+.2, 0, 1)*room[J_], 0); g[a:a+4000] = (W*c1[J_]).sum(1)/W.sum(1)
            if a+4000 >= len(i): c1[i] = np.clip((g-.5)*.75*s+.5, 0, 1)   # (hers twice over, the first leaves a dot's unrest; his skin lies close under the hem, and a second time counted it in)
        out = np.clip((g-.5)*.75*s+.5, 0, 1); near = np.clip((15-e[i])/3, 0, 1)*np.clip((abs(p[i, 0])-86)/8, 0, 1); M = cl[:, :, 0].astype(float); M[ys[i], xs[i]] = 255*(c[i]*(1-near)+out*near); print(k, 'armholes: dots', len(i), 'changed', int((abs(out-c[i]) > .5).sum())); gap, (gi, gj) = edt(~on, return_indices=True); ed = (gap > 0) & (gap < 3); M[ed] = M[gi[ed], gj[ed]]
        cl[:, :, 0] = np.round(M); B.put(k+'_cloth', cl, quality=92)
    B.H['meta']['holes'] = 1; B.save(path)
if __name__ == '__main__': even(); edge(); fold(); holes()
