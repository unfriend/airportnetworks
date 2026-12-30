# the town's data files as the story reads them (tools/forms/pack.mjs: D3F1): pictures as WebP, colour and alpha apart, lists of whole numbers
import os, sys, io, json, struct, gzip, numpy as np, geo; from PIL import Image; from bake import srgb
def webp(a, q, **k): b = io.BytesIO(); Image.fromarray(a).save(b, 'WEBP', quality=q, method=6, **k); return b.getvalue()
SAT = 1.18   # (one grade for all three: the evening's colours a little further apart than the photograph of a hazy summer noon has them)
def grade(c): y = (c@np.array([.3, .59, .11], 'f4'))[..., None]; return np.maximum(y+(c-y)*SAT, 0)
def picture(P, q, qa=60, gain=1.):
    c = (np.clip(srgb(np.clip(grade(P[..., :3])*gain, 0, 1)), 0, 1)*255+.5).astype('u1'); o = {'w': P.shape[1], 'h': P.shape[0], 'col': webp(c, q), 'alpha': None, 'nrm': None}
    if P.shape[2] > 3: a = (np.clip(P[..., 3], 0, 1)*255+.5).astype('u1'); o['alpha'] = webp(np.repeat(a[..., None], 3, -1), qa)
    return o
def write(out, maps, tables, anchors={}):
    parts = []; off = 0
    def put(b):
        nonlocal off
        o = off; pad = (4-len(b) % 4) % 4; parts.append(b+b'\0'*pad); off += len(b)+pad; return o
    H = {'hash': '', 'stats': {}, 'meshes': {}, 'crowds': {}, 'maps': {}, 'anchors': anchors, 'tables': {}}; T = {'uint8': 'u8', 'uint16': 'u16', 'int16': 's16', 'int32': 's32'}
    for k, m in maps.items(): H['maps'][k] = {a: ([put(b), len(b)] if isinstance(b, bytes) else b) for a, b in m.items()}
    for k, a in tables.items(): a = np.asarray(a).ravel(); H['tables'][k] = {'$': [put(a.tobytes()), int(a.size), T[a.dtype.name]]}
    j = json.dumps(H, separators=(',', ':')).encode(); raw = b'D3F1'+struct.pack('<I', len(j))+j; raw += b'\0'*((4-len(raw) % 4) % 4)+b''.join(parts); b = gzip.compress(raw, 9, mtime=0); open(out, 'wb').write(b)
    print(out, len(b), {k: [len(m['col']), m['alpha'] and len(m['alpha'])] for k, m in maps.items()}, {k: int(np.asarray(a).nbytes) for k, a in tables.items()})
def joined(a, b):   # the town's houses and after them those in the park (sector 6)
    n = len(a['P']); g = {k: np.concatenate([a[k], b[k]]) for k in ('P', 'R', 'F', 'X', 'W')}; g['cuts'] = np.concatenate([a['cuts'][:-1], b['cuts']+np.array([0, 0, n], 'u2')]).astype('u2'); T = a['towers'].ravel(); L = np.split(a['rings'], np.cumsum(T)[:-1]); L = [q for q in L if q[-1][0] > (380 if q[0][1] > 30 else 460)]   # (what looks over the roofs: no masts and cranes)
    g['towers'] = np.array([len(q) for q in L], a['towers'].dtype); g['rings'] = np.concatenate(L); print('towers', len(L)); return g
def had(f, k):   # (a picture's alpha as the file in the story has it: how much of the real park lies there was painted once, by hand and plan)
    d = gzip.decompress(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../data', f), 'rb').read()); n = struct.unpack('<I', d[4:8])[0]; a = json.loads(d[8:8+n])['maps'][k]['alpha']; o = 8+n+(4-(8+n) % 4) % 4; return d[o+a[0]:o+a[0]+a[1]]
if __name__ == '__main__':
    import polar, lawn; to = sys.argv[1]; q = dict(zip(('round', 'real', 'around', 'wide'), map(int, (sys.argv[2:6]+['56', '60', '50', '40'][len(sys.argv[2:6]):])))); D = geo.D
    if os.path.exists(D+'/town3/round.npy'):
        P = np.load(D+'/town3/round.npy'); R = lawn.on(np.load(D+'/town3/real.npy'), SAT); G = joined(np.load(D+'/town/geo.npz'), np.load(D+'/town/geo_in.npz'))
        write(to+'/town.bin', {'town.round': picture(P, q['round'], 50), 'park.real': dict(picture(R[..., :3], q['real']), alpha=had('town.bin', 'park.real'))}, {'town.edge': np.round(polar.edge*10).astype('u2'), **{'town.'+k: G[k] for k in G}})
    if os.path.exists(D+'/around/around.npy'): W = np.load(D+'/around/wide.npy'); write(to+'/around.bin', {'evening.around': picture(np.load(D+'/around/around.npy'), q['around'], 50), 'evening.wide': {'w': W.shape[1], 'h': W.shape[0], 'col': webp((np.clip(W, 0, 1)*255+.5).astype('u1'), q['wide']), 'alpha': None, 'nrm': None}}, {})
