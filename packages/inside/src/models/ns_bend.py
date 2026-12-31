# How the flu story's head (packages/infection/data/head.bin; sources there) is bent to the outline of the head one flies into: hers or his, from the two people's own files (data/shell.bin, made by shell_open.py; models/fit.json).
# Their cut heads carry, corner by corner, where in that story's head each place comes from; read back, that is how far each of its places moves: x, y, z in cm about the palate, and how high it then lies above the cut across the neck.
# Evened out over a net of one centimetre and written into data/ns_air.bin (`bend`, 1/1000 cm; sets/ns_cut.js, NOSEHEAD, reads it). Run again after shell_open.py or ns_air.py: python3 src/models/ns_bend.py
import os, gzip, struct, json, numpy as np
from scipy.interpolate import RBFInterpolator
HERE = os.path.dirname(os.path.abspath(__file__)); DATA = os.path.join(HERE, '../../data'); T = {'u16': np.uint16, 's16': np.int16, 'i16': np.int16, 'u8': np.uint8, 's8': np.int8, 'u32': np.uint32}
LOW = dict(w=(-.092, -.22), m=(-.099, -.26)); MID = .024   # (shell_open.py, LOW: where the neck is cut)
LO, N = (-11., -16.), (26, 36)                              # (the net: its first corner, its corners along x and y, a centimetre apart)
def read(f):
    d = open(f, 'rb').read(); z = d[:2] == b'\x1f\x8b'; d = gzip.decompress(d) if z else d; n = struct.unpack('<I', d[4:8])[0]; return json.loads(d[8:8 + n]), d, (8 + n + 3) // 4 * 4
def bend(k, h, d, base, fit):
    l = h['meshes'][k + '_head'][0]; A = {q: np.frombuffer(d, T[t], c, base + o) for q, (o, c, t) in l['arrays'].items()}; n = len(A['position']) // 3; q = np.array(l['box'][0]) + A['position'].reshape(-1, 3) / 65535 * np.array(l['box'][1])
    v = A['aUv'].reshape(-1, 2) / 65535 * [24.5, 38] - [10, 20]; kind = A['aKind'].reshape(n, -1)[:, 0]; H = fit[k]['head']; p = (q - np.array(H['at'])) @ np.array(H['turn']); keep = (p[:, 0] > -.0011) & (kind != h['meta']['cut'].get('hair', 27))
    m = np.array(h['meta'][k]['move']['head']); c, V = m[:3], m[3:6]; s = np.clip((q[:, 1] - m[6]) / (m[7] - m[6]), 0, 1); a = (np.linalg.norm(V) * s * s * (3 - 2 * s))[:, None]; u = V / np.linalg.norm(V); g = q - c
    w = c + g * np.cos(a) + np.cross(u, g) * np.sin(a) + u * (g @ u)[:, None] * (1 - np.cos(a)) - np.array(fit[k]['site']['nose']['at'])                      # (sets/shell.js, sway: the head stands straight once it is cut open)
    to = np.c_[-w[:, 2], w[:, 1], w[:, 0]] * 100; D = np.c_[to - np.c_[v, 0 * v[:, 0]], (p[:, 1] - LOW[k][0] - LOW[k][1] * (p[:, 2] - MID)) * 100]; v, D = v[keep], D[keep]; _, i = np.unique(np.round(v * 4), axis=0, return_index=True); v, D = v[i], D[i]
    ok = np.ones(len(v), bool)
    for _ in range(4): W = RBFInterpolator(v[ok], D[ok], kernel='thin_plate_spline', smoothing=.4); e = np.linalg.norm(W(v)[:, :3] - D[:, :3], axis=1); ok = e < .12
    x, y = np.meshgrid(LO[0] + np.arange(N[0]), LO[1] + np.arange(N[1])); G = W(np.stack([x, y], -1).reshape(-1, 2)); near = np.sqrt(((np.stack([x, y], -1).reshape(-1, 1, 2) - v[None]) ** 2).sum(-1)).min(1)
    print(k, 'lowest corner over the cut, cm', D[:, 3].min().round(3)); print(k, 'corners', len(v), 'left out', (~ok).sum(), 'off by, cm', np.quantile(e, [.5, .9, .99]).round(3), 'moved at most', np.abs(G[near < 1][:, :3]).max(0).round(2)); return np.round(np.clip(G, -32, 32) * 1000).astype(np.int16)
def main():
    import io; h, d, b = read(os.path.join(DATA, 'shell.bin')); fit = json.load(open(os.path.join(HERE, 'fit.json'))); G = np.concatenate([bend(k, h, d, b, fit).ravel() for k in 'wm'])
    f = os.path.join(DATA, 'ns_air.bin'); h, d, b = read(f); body = bytearray(d[b:])
    if 'bend' in h['arrays'] and h['arrays']['bend'][1] == G.size: o = h['arrays']['bend'][0]; body[o:o + G.nbytes] = G.tobytes()
    else: body += b'\0' * (-len(body) % 4); h['arrays']['bend'] = [len(body), int(G.size), 's16']; body += G.tobytes()
    h['meta']['bend'] = {'lo': LO, 'n': N}; t = json.dumps(h, separators=(',', ':')).encode(); out = d[:4] + struct.pack('<I', len(t)) + t; out += b'\0' * (-len(out) % 4) + bytes(body); s = io.BytesIO()
    with gzip.GzipFile(fileobj=s, mode='wb', compresslevel=9, mtime=0) as z: z.write(out)
    open(f, 'wb').write(s.getvalue()); print(f, len(s.getvalue()))
if __name__ == '__main__': main()
