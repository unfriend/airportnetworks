# The people in the hall behind the two friends: hall-crowd.mjs's figures, what nobody sees of them taken away, thinned to two levels, lit by rays (how open, how much of the
# key), painted a little about eyes, brows and lips, with the weights that let a walker walk. And their cases. Writes data/hallcrowd.bin; MakeHuman CC0 (notes/hall.md).
#   HALL_SRC=<downloads>/crowd/makehuman HALL_TMP=<folder> node tools/forms/python.mjs packages/infection/src/models/hall-crowd.py       (about a minute)
import sys, os, json, gzip, struct, time, importlib.util
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import numpy as np
from scipy.spatial import cKDTree
sp = importlib.util.spec_from_file_location('two', HERE + '/hall-two.py'); T = importlib.util.module_from_spec(sp); sp.loader.exec_module(T); M, C, mo = T.M, T.C, T.mo; unit, sm = T.unit, T.sm
TMP, OUT, RIG, IX, BASE = T.TMP, T.OUT, T.RIG, T.IX, T.BASE
KIND = dict(skin=0, hair=1, top=2, legs=3, shoes=4, coat=5, accent=6, dark=7, pale=8, hat=9, trim=2, metal=7, sole=7, wood=6, screen=8)
W = RIG['w']; share = lambda b: W[:, [IX[k] for k in T.under(b)]].sum(1); LEG = [share('upperleg01.L'), share('upperleg01.R')]; SHIN = share('lowerleg01.L') + share('lowerleg01.R'); ARM = [share('upperarm01.L'), share('upperarm01.R')]
USED = np.unique(BASE['f'][BASE['g'] == 'body']); grp = lambda n: np.unique(BASE['f'][BASE['g'] == n]); NEAR = ['waits', 'camel', 'crossed', 'tote', 'tall', 'teen', 'veil', 'hugA', 'hugB', 'walkF', 'walkP']


def packed(m, name, arrays, box):
    lo, d = box; v, n = m['v'], unit(m['n']); q = n[:, :2] / np.abs(n).sum(1, keepdims=True); neg = n[:, 2] < 0; q = np.where(neg[:, None], (1 - np.abs(q[:, ::-1])) * np.where(q >= 0, 1, -1), q); f = m['f'].astype(np.uint32); g = np.zeros(f.size, np.uint32); mo.optimize_vertex_cache(g, f.ravel(), f.size, len(v)); u, first = np.unique(g, return_index=True); o = u[np.argsort(first)]; no = np.zeros(len(v), np.uint32); no[o] = np.arange(len(o)); u8 = lambda x: np.clip(np.round(x * 255), 0, 255).astype(np.uint8)
    A = dict(index=no[g].astype(np.uint16), position=np.round((v - lo) / d * 65535).astype(np.uint16)[o], aN=np.round(q * 32767).astype(np.int16)[o], aCol=u8(np.concatenate([np.sqrt(np.clip(m['paint'], 0, 1)), m['rough'][:, None]], 1))[o], aBake=u8(np.stack([np.clip(m['open'], 0, 1), m['sun'], 1 - 0 * m['sun'], m['arm'][:, 1]], 1))[o], aRig=u8(np.concatenate([m['leg'], m['shin'][:, None], m['arm'][:, :1]], 1))[o], aKind=m['kind'].astype(np.uint8)[o])
    for k, a in A.items(): arrays[f'{name}.{k}'] = a.reshape(-1)


def figure(n):
    j = json.load(open(TMP + 'c-' + n + '.json')); b = open(TMP + 'c-' + n + '.bin', 'rb').read(); ty = dict(Float32Array='f4', Uint32Array='u4'); a = {k: np.frombuffer(b, ty[t], c, o) for k, t, o, c in j['arrays']}; X = a['body'].reshape(-1, 3).astype(float); L = []; tree = cKDTree(X[USED])
    for i, q in enumerate(j['parts']):
        v = a[f'p{i}.v'].reshape(-1, 3).astype(float); f = a[f'p{i}.f'].reshape(-1, 3).astype(int)
        if len(f) < 4: continue
        w = USED[tree.query(v, k=4)[1]]; mean = lambda s: s[w].mean(1); cloth = q['cloth'] or q['part'] in ('skin', 'shoes'); arm = np.stack([mean(ARM[0]), mean(ARM[1])], 1); leg = np.stack([mean(LEG[0]), mean(LEG[1])], 1)
        if q['part'] in ('coat', 'top'): leg = leg * (.75 if q['part'] == 'coat' else 0); shin = 0 * mean(SHIN)
        elif not cloth: leg = leg * 0; shin = 0 * mean(SHIN); arm = arm * (0 if q['name'] in ('bag', 'backpack', 'scarf', 'hood', 'hair') else 1)
        else: shin = mean(SHIN)
        L.append(dict(v=v, f=f, n=C.normals(v, f), kind=np.full(len(v), KIND.get(q['part'], 6)), rough=np.full(len(v), dict(skin=.55, hair=.75, shoes=.45, dark=.45, metal=.35).get(q['part'], .86)), leg=leg, shin=shin, arm=arm, paint=np.ones((len(v), 3))))
    m = T.joined(L); m['kind'] = m['kind'].astype(int); e = [X[grp('helper-' + s + '-eye')].mean(0) for s in 'lr']; mouth = X[np.concatenate([grp('helper-upper-teeth'), grp('helper-lower-teeth')])].mean(0); up = unit((e[0] + e[1]) / 2 - mouth); k = np.linalg.norm(e[0] - e[1]) / .062; s = m['kind'] == 0; P = m['paint']; fwd = unit(np.cross(e[0] - e[1], up)); inf = (m['v'] - (e[0] + e[1]) / 2) @ fwd > -.02 * k
    for c in e: d = m['v'] - c; h = d @ up; r = np.sqrt((np.linalg.norm(d - np.outer(d @ fwd, fwd), axis=1) ** 2)); P[s & inf] *= (1 - .72 * np.exp(-((r / (.0095 * k)) ** 2) * (1 + 1.2 * (np.abs(h) > .006 * k))))[s & inf, None]; hb = np.linalg.norm(d - np.outer(d @ fwd, fwd) - up * .021 * k, axis=1); side = np.abs(d @ unit(e[0] - e[1])); P[s & inf] *= (1 - .55 * np.exp(-((h - .021 * k) / (.0042 * k)) ** 2) * (side < .017 * k))[s & inf, None]
    lip = mouth + fwd * .03 * k; d = m['v'] - lip; g = np.exp(-((d @ up) / (.0075 * k)) ** 2 - ((d @ unit(e[0] - e[1])) / (.022 * k)) ** 2) * s * inf; P *= 1 - g[:, None] * np.array([.18, .48, .42])
    # what lies within three centimetres under something else, all about, is never seen
    R = T.Rays([(m['v'], m['f'])]); t = unit(np.cross(m['n'], [.31, 1, .12])); b2 = np.cross(m['n'], t); hid = np.ones(len(m['v']), bool)
    for x in (m['n'], *(unit(m['n'] + .9 * (np.cos(a_) * t + np.sin(a_) * b2)) for a_ in np.arange(5) * 1.2566)): hid &= R.far(m['v'] + m['n'] * .0008, x) < .05
    m = T.picked(m, m['f'][~hid[m['f']].all(1)]); floor = (np.array([[-6, 0, -6], [6, 0, -6], [6, 0, 6], [-6, 0, 6.]]), np.array([[0, 2, 1], [0, 3, 2]])); R = T.Rays([(m['v'], m['f']), floor]); out = []
    for target, w in ((1450 if n in NEAR else 1000, .10), (470, .05), (240, .04)):   # (the third: for when your head stands open and all this is far out of focus)
        at = np.concatenate([m['n'], m['paint'] * 2.5], 1).astype(np.float32); d = np.zeros(m['f'].size, np.uint32); c = mo.simplify_with_attributes(d, m['f'].ravel().astype(np.uint32), m['v'].astype(np.float32), at, np.full(6, w, np.float32), target_index_count=3 * target, target_error=.2, options=0); g = d[:c].reshape(-1, 3).astype(int)
        if len(g) > 1.1 * target: u, i = np.unique(m['v'].round(5), axis=0, return_inverse=True); c = mo.simplify_sloppy(d, g.ravel().astype(np.uint32), m['v'].astype(np.float32), target_index_count=3 * target, target_error=.3) if False else c
        q = T.picked(m, g); q['open'], q['sun'] = T.light(R, q['v'], q['n'], 64, 12, .7, .004, .2); q['n'] = unit(q['n']); out.append(q)
    hip = [X[RIG['head'][IX['upperleg01.' + s_]]].mean(0) for s_ in 'LR']; knee = [X[RIG['head'][IX['lowerleg01.' + s_]]].mean(0) for s_ in 'LR']; sh = [X[RIG['head'][IX['upperarm01.' + s_]]].mean(0) for s_ in 'LR']
    return out, dict(tall=j['tall'], kin=j['kin'], sex=j['who']['sex'], age=j['who']['age'], hip=float(np.mean([h[1] for h in hip])), knee=float(np.mean([h[1] for h in knee])), arm=float(np.mean([h[1] for h in sh])), z=float(np.mean([h[2] for h in hip])))


def fewer(m, n):
    d = np.zeros(m['f'].size, np.uint32); c = mo.simplify_with_attributes(d, m['f'].ravel().astype(np.uint32), m['v'].astype(np.float32), m['n'].astype(np.float32), np.full(3, .05, np.float32), target_index_count=3 * n, target_error=.3, options=0); return T.picked(m, d[:c].reshape(-1, 3).astype(int))


def case(w, h, d, r, soft=False):   # a case on four wheels, its handle drawn out; the ribs of its shell
    L = []; P = importlib.util.module_from_spec(ps); ps.loader.exec_module(P)
    def take(kind, rough): v, f = np.concatenate(P.V), np.concatenate(P.F); P.V.clear(); P.F.clear(); P.COL.clear(); P.EMI.clear(); P.UV.clear(); P.no = 0; k = len(v); u, i = np.unique(v.round(5), axis=0, return_inverse=True); f = i.ravel()[f]; k = len(u); L.append(dict(v=u, f=f, n=C.normals(u, f), kind=np.full(k, kind), rough=np.full(k, rough), leg=np.zeros((k, 2)), shin=np.zeros(k), arm=np.zeros((k, 2)), paint=np.ones((k, 3))))
    if soft: P.pillow(-w / 2, .0, -d / 2, w / 2, h, d / 2, r, (1, 1, 1), None, 2); take(6, .85); P.tube([[-w * .22, h * .9, d * .3], [-w * .2, h + .10, d * .05], [w * .2, h + .10, d * .05], [w * .22, h * .9, d * .3]], .012, (0, 0, 0), 5); take(7, .7)
    else:
        P.pillow(-w / 2, .055, -d / 2, w / 2, .055 + h, d / 2, r, (1, 1, 1), None, 2); v = P.V
        for i in range(len(v)): q = v[i]; on = (np.abs(q[:, 2]) > d / 2 - .004); q[on, 2] *= 1 + .03 * np.cos(q[on, 0] * 60)
        take(6, .34); [P.box(-w / 2 + .03 + i * (w - .06) / 5 - .004, .10, -d / 2 - .004, -w / 2 + .03 + i * (w - .06) / 5 + .004, .02 + h, d / 2 + .004, (1, 1, 1)) for i in (1, 2, 3, 4)]; take(6, .3)
        for s in (-1, 1):
            for t in (-1, 1): P.round_(s * (w / 2 - .045), 0, t * (d / 2 - .04), [(.022, .0), (.026, .02), (.022, .05)], (0, 0, 0), 6)
            P.tube([[s * w * .24, .05 + h, -d / 2 + .035], [s * w * .24, 1.02, -d / 2 + .035]], .009, (0, 0, 0), 5)
        P.tube([[-w * .26, 1.02, -d / 2 + .035], [w * .26, 1.02, -d / 2 + .035]], .014, (0, 0, 0), 6, True); P.box(-.05, h + .055, -.012, .05, h + .075, .012, (0, 0, 0)); take(7, .4)
    m = T.joined(L); R = T.Rays([(m['v'], m['f']), (np.array([[-6, 0, -6], [6, 0, -6], [6, 0, 6], [-6, 0, 6.]]), np.array([[0, 2, 1], [0, 3, 2]]))]); m['open'], m['sun'] = T.light(R, m['v'], m['n'], 64, 12, .7, .004, .2); return m


ps = importlib.util.spec_from_file_location('place', HERE + '/hall-place.py')
def main():
    t = time.time(); names = sorted(f[2:-5] for f in os.listdir(TMP) if f.startswith('c-') and f.endswith('.json')); F, meta, arrays = {}, dict(figures={}), {}
    for n in names: F[n], meta['figures'][n] = figure(n); print(n, [len(q['f']) for q in F[n]], end='  ')
    F['cabin'] = [case(.36, .50, .22, .045)]; F['big'] = [case(.48, .70, .29, .055)]; F['duffel'] = [case(.56, .30, .28, .12, True)]; [F[k].append(fewer(F[k][0], 170)) for k in ('cabin', 'big', 'duffel')]; [meta['figures'].__setitem__(k, dict(tall=1, hip=9, knee=9, arm=9, z=0)) for k in ('cabin', 'big', 'duffel')]; print({k: len(F[k][0]['f']) for k in ('cabin', 'big', 'duffel')})
    allv = np.concatenate([q['v'] for l in F.values() for q in l]); lo, hi = allv.min(0), allv.max(0); meta['box'] = [lo.tolist(), (hi - lo).tolist()]
    for n, l in F.items(): [packed(q, f'{n}.{i}', arrays, (lo, hi - lo)) for i, q in enumerate(l)]; meta['figures'][n]['tris'] = [len(q['f']) for q in l]
    T.write('hallcrowd', arrays, {}, meta); print(round(time.time() - t), 's')


if __name__ == '__main__': main()
