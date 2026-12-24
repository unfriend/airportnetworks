# hra.py: the reference body's parts in metres, y up, z to the front (the file's own frame), by path of names
import json, struct, os, numpy as np
RAW = os.path.expanduser('~/petraw/hra/')
class Body:
    def __init__(s, f):
        s.f = open(RAW + f, 'rb'); s.f.read(12); n, t = struct.unpack('<II', s.f.read(8)); s.J = json.loads(s.f.read(n)); s.at = 20 + n + 8; s.W = {}; s.P = {}; s.K = {}
        for r in s.J['scenes'][0]['nodes']: s._walk(r, np.eye(4), '')
    def _m(s, n):
        if 'matrix' in n: return np.array(n['matrix'], float).reshape(4, 4).T
        m = np.eye(4)
        if 'rotation' in n: x, y, z, w = n['rotation']; m[:3, :3] = [[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)], [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)], [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]]
        if 'scale' in n: m[:3, :3] = m[:3, :3] * np.array(n['scale'])
        if 'translation' in n: m[:3, 3] = n['translation']
        return m
    def _walk(s, i, M, p):
        n = s.J['nodes'][i]; M = M @ s._m(n); q = p + '/' + n.get('name', '?'); s.W[i] = M; s.P[i] = q
        for c in n.get('children', []): s._walk(c, M, q)
    def acc(s, k):
        a = s.J['accessors'][k]; b = s.J['bufferViews'][a['bufferView']]; dt = {5126: 'f4', 5125: 'u4', 5123: 'u2', 5121: 'u1'}[a['componentType']]; w = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]; st = b.get('byteStride', 0) or np.dtype(dt).itemsize * w
        s.f.seek(s.at + b.get('byteOffset', 0) + a.get('byteOffset', 0)); raw = s.f.read(st * (a['count'] - 1) + np.dtype(dt).itemsize * w)
        if st == np.dtype(dt).itemsize * w: return np.frombuffer(raw, dt).reshape(-1, w)
        u = np.frombuffer(raw + b'\0' * (st - np.dtype(dt).itemsize * w), 'u1').reshape(-1, st)[:, :np.dtype(dt).itemsize * w]; return np.frombuffer(u.tobytes(), dt).reshape(-1, w)
    def get(s, *names, skip=('landmark', 'extraction')):
        V, F, k = [], [], 0
        for i, p in s.P.items():
            n = s.J['nodes'][i]
            if 'mesh' not in n or any(w in p for w in skip) or not any(m in p for m in names): continue
            for q in s.J['meshes'][n['mesh']]['primitives']:
                v = s.acc(q['attributes']['POSITION']).astype(float); f = s.acc(q['indices']).reshape(-1, 3).astype(np.int64); v = v @ s.W[i][:3, :3].T + s.W[i][:3, 3]; V.append(v); F.append(f + k); k += len(v)
        return (np.concatenate(V), np.concatenate(F)) if V else (np.zeros((0, 3)), np.zeros((0, 3), int))
    def names(s, m, d=9): return [p for i, p in s.P.items() if m in p and p.count('/') <= d]
