# src/models/fit.json: how the atlas's organs and BodyParts3D's bones lie in the two figures, where the branches begin, where the skin is cut. Everybody reads it; this writes it.
#   HRA=<folder with the atlas's f2/m2.json and .bin> HALL_SRC=.. SHELL_TMP=.. node tools/forms/python.mjs packages/inside/src/models/shell_fit.py
# Atlas: Human Reference Atlas, united female and male v1.10 (CC BY 4.0). Bones: BodyParts3D 4.0 as packages/future/data/body.bin has them (CC BY 4.0).
import os, sys, json, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import shell_body as B
def clothed(k): import shell as S; return S.front(k)   # the front as one sees it, cloth and all
HERE = B.HERE; D = os.environ.get('HRA', '') + '/'
def atlas(s):
    H = json.load(open(D + s + '2.json')); b = open(D + s + '2.bin', 'rb').read(); return {h['name']: (np.frombuffer(b, np.float32, h['v'] * 3, h['off']).reshape(-1, 3).astype(float), np.frombuffer(b, np.uint32, h['t'] * 3, h['off'] + h['v'] * 12).reshape(-1, 3)) for h in H}
RIBS = B.RIBS
def bones(k, p): return B.bent(k, B.cage3(k, p))
def front(p, f, x, y):   # where a line from the front meets a surface first: the place, and its way outwards evened out over a centimetre
    a, b, c = p[f[:, 0]], p[f[:, 1]], p[f[:, 2]]; d = (b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (c[:, 0] - a[:, 0]) * (b[:, 1] - a[:, 1]); d = np.where(abs(d) < 1e-14, 1, d)
    u = ((x - a[:, 0]) * (c[:, 1] - a[:, 1]) - (c[:, 0] - a[:, 0]) * (y - a[:, 1])) / d; v = ((b[:, 0] - a[:, 0]) * (y - a[:, 1]) - (x - a[:, 0]) * (b[:, 1] - a[:, 1])) / d; i = np.where((u >= 0) & (v >= 0) & (u + v <= 1))[0]
    if not len(i): return None
    z = a[i, 2] + u[i] * (b[i, 2] - a[i, 2]) + v[i] * (c[i, 2] - a[i, 2]); q = np.array([x, y, z.max()]); n = np.cross(b - a, c - a); m = (a + b + c) / 3; w = np.exp(-((np.linalg.norm(m - q, axis=1) / .010) ** 2)) * (n[:, 2] > 0); return q, B.nz((n * w[:, None]).sum(0))
CUT = dict(   # the open front's line: how high, and how far out as a share of the trunk's half width there (the arms left out); from the notch over the breastbone up under the collarbone, down the flank where the chest is widest, in at the waist, along the groin and as a narrow tongue down before the pubic bone, so that what lies in the pelvis is seen at its own height, one side
    w=[(1.314, 0), (1.322, .16), (1.332, .36), (1.330, .56), (1.305, .73), (1.260, .80), (1.20, .81), (1.12, .80), (1.05, .78), (.985, .76), (.930, .72), (.890, .66), (.856, .57), (.828, .45), (.804, .30), (.788, .14), (.784, 0)],
    m=[(1.456, 0), (1.466, .16), (1.479, .36), (1.478, .56), (1.453, .73), (1.400, .79), (1.33, .80), (1.24, .79), (1.15, .77), (1.08, .75), (1.022, .71), (.984, .65), (.954, .55), (.939, .42), (.929, .28), (.923, .13), (.921, 0)])
PATH = os.path.join(HERE, 'fit.json')
def write(out): import re; s = json.dumps(out, indent=1); s = re.sub(r'\[\s+([^\[\]{}]*?)\s+\]', lambda m: '[' + re.sub(r'\s*\n\s*', ' ', m[1]) + ']', s); open(PATH, 'w').write(s + '\n'); return len(s)
def cortex(k, b):   # the hand and arm's part of the left motor cortex on the brain as it was placed (b: fit.json's 'brain'): 38 mm from the middle, 50 over and 5 behind the brain's own middle, where a line that way leaves the brain; and that way itself
    p = atlas(B.WHO[k]['skin'])['brain'][0] - np.array(b['from']); d = B.nz(np.array([.038, .050, -.005])); t = p @ d; off = np.linalg.norm(p - np.outer(t, d), axis=1); i = np.where(off < .005)[0]; q = d * np.quantile(t[i], .97); T = np.array(b['turn']); return dict(at=(T @ q * b['scale'] + b['to']).round(4).tolist(), out=(T @ d).round(3).tolist(), note='the left motor cortex, hand and arm, on the brain as it lies in the finished head')
def also(more):   # what only the finished forms can say (shell.py pack): the head's stand, the brain's place in it, the skull's rim, the lifted forearm
    out = json.load(open(PATH)); [out[k].update(more[k]) for k in more]; [out[k]['site'].update(brain=cortex(k, out[k]['brain'])) for k in 'wm' if 'brain' in out[k]]; [out[k]['site'].update(nose=out[k].pop('palate')) for k in 'wm' if 'palate' in out[k]]; [out[k]['site']['muscle'].update(at=(np.array(out[k]['arm']['shoulder']) * .45 + np.array(out[k]['arm']['elbow']) * .55 + [0, 0, .030]).round(4).tolist()) for k in more if 'arm' in more[k]]; write(out); return out
if __name__ == '__main__' and 'brain' in sys.argv[1:]: import pickle; o = also({k: dict(tall=round(float(pickle.load(open(os.path.join(os.environ['SHELL_TMP'], f'made-{k}.pkl'), 'rb'))[0][0].pos[:, 1].max()), 3)) for k in 'wm'}); [print(k, o[k]['site']['brain'], 'crown', o[k]['tall']) for k in 'wm']; sys.exit()   # (only the height as they stand, and where the way into the brain begins)
if __name__ == '__main__':
    out = dict(about="How the atlas's organs and the bones lie in the two figures (metres; soles at y 0, +x the person's left, z to the front, x and z 0 on the plinth's axis). Written by models/shell_fit.py; rule: q = (p - from) * scale + shift, then the bend: q.x += X(q.y), q.y += old q.x * R(q.y), X and R read straight between the values of bend.x and bend.roll, one every bend.step metres of height from 0. bones: a place of packages/future/data/body.bin (its units: 2 high) as p = (b - [0, .45, 0]) * scale; p += shift; p.z += lean * (p.y - shift.y); then the same bend.")
    for k in 'wm':
        a = B.WHO[k]; o = atlas(a['skin']); X, R = B.bend(k); v, J = B.figure(k); f, _ = B.cage(); T = B.M.tris(f); at = lambda n: J[n][2].round(4).tolist(); r = RIBS[k]
        v, T, arms = clothed(k); tt = T[arms[T].max(1) < .5]
        def half(y): q = v[tt]; m = abs(q[:, :, 1] - y).min(1) < .012; x = q[m][:, :, 0]; return x.min(), x.max()
        line = []
        for y, s in CUT[k]:
            lo, hi = half(y); mid, w = (lo + hi) / 2, (hi - lo) / 2; mid = np.interp(y, np.arange(41) * B.STEP, X)
            line.append([(mid + s * w * g, y) for g in (1, -1)])
        ring = [q[0] for q in line] + [q[1] for q in line[-2:0:-1]]; cut = [front(v, T, x, y)[0].round(4).tolist() for x, y in ring]
        def site(n, x, y):   # an organ's own surface, met from the front at the atlas's x (from its middle), y (from its soles)
            p, q = o[n]; g = front(p - [a['midx'], B.sole(k), 0], q, x, y); w = B.placed(k, g[0], False); return dict(at=w.round(4).tolist(), out=B.nz(g[1] / a['scale']).round(3).tolist())
        S = dict(liver=site('liver', -.063, 1.12 if k == 'w' else 1.27), heart=site('heart', .052, 1.225 if k == 'w' else 1.365))
        el, sh, wr = (np.array(at(n + '.R')) for n in ('lowerarm01', 'upperarm01', 'wrist')); S['muscle'] = dict(at=(sh * .45 + el * .55 + [0, 0, .030]).round(4).tolist(), out=[0, 0, 1], note='about: the arm lifts; the final one follows the muscle')
        hd = np.array(at('head')); S['brain'] = dict(at=(hd + [.045, .150, .0]).round(4).tolist(), out=[.55, .82, .1], note='about: the left motor cortex, hand and arm'); S['nose'] = dict(at=(hd + [0, -.005, .035]).round(4).tolist(), out=[1, 0, 0], note='about: the soft palate, seen from the left')
        out[k] = {'atlas': {'from': [a['midx'], B.sole(k), 0], 'scale': a['scale'], 'shift': a['shift']}, 'bend': dict(step=B.STEP, x=X.tolist(), roll=R.tolist()), 'bones': dict(scale=r[:3], lean=r[3], shift=r[4:]), 'cut': cut, 'site': S,
                  'arm': dict(shoulder=at('upperarm01.R'), elbow=at('lowerarm01.R'), wrist=at('wrist.R')), 'tall': a['tall'], 'state': 'settled 26 December: atlas, bend, bones and cut stay; head, brain, skull and lifted follow the finished forms'}
    old = json.load(open(PATH)) if os.path.exists(PATH) else {}; [out[k].update({n: old[k][n] for n in ('head', 'brain', 'skull', 'lifted', 'tall', 'arm') if n in old.get(k, {})}) for k in 'wm']; print(write(out)); [print(k, json.dumps(out[k]['site']), out[k]['arm']) for k in 'wm']
