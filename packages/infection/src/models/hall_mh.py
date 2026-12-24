# What the hall's people are made from: MakeHuman's CC0 base mesh, its morphs, its skeleton and what is bound to it (src/notes/hall.md says where
# the two archives come from). Offline only. HALL_SRC: the folder with makehuman-master/ and assets/. Lengths: metres; a person faces +z, their left is +x.
import os, json, functools, numpy as np
SRC = os.environ.get('HALL_SRC', ''); D = SRC + '/makehuman-master/makehuman/data/'; A = SRC + '/assets/'


def read_obj(p):
    v, t, F, T, G, cur = [], [], [], [], [], 'all'
    for l in open(p, encoding='latin1'):
        if l.startswith('v '): v.append([float(x) for x in l.split()[1:4]])
        elif l.startswith('vt '): t.append([float(x) for x in l.split()[1:3]])
        elif l.startswith('g '): cur = l[2:].strip()
        elif l.startswith('f '):
            c = [x.split('/') for x in l.split()[1:]]; a = [int(x[0]) - 1 for x in c]; b = [int(x[1]) - 1 if len(x) > 1 and x[1] else 0 for x in c]
            F.append(a + a[-1:] * (4 - len(a))); T.append(b + b[-1:] * (4 - len(b))); G.append(cur)
    return dict(v=np.array(v), vt=np.array(t), f=np.array(F), ft=np.array(T), g=np.array(G))


@functools.lru_cache(None)
def base(): return read_obj(D + '3dobjs/base.obj')


@functools.lru_cache(None)
def target(n):
    p = D + 'targets/' + n + '.target'
    if not os.path.exists(p): return None
    I, X = [], []
    for l in open(p, encoding='latin1'):
        a = l.split()
        if len(a) == 4 and a[0].isdigit(): I.append(int(a[0])); X.append([float(x) for x in a[1:]])
    return np.array(I, int), np.array(X).reshape(-1, 3)


def off(v, n, k):
    t = target(n)
    if t is None: raise FileNotFoundError(n)
    if k: v[t[0]] += k * t[1]


# who: sex 0 (woman) to 1 (man), age (years), muscle, weight, height, prop 0 to 1, kin: [African, Asian, Caucasian], more: { target: share }
def morph(w):
    v = base()['v'].copy(); age = w['age']; a = (age - 1) / 48 if age < 25 else .5 + (age - 25) / 130; old = 0 if a < .5 else 2 * a - 1; young = min(1, max(0, (a - .1875) * 3.2)) if a < .5 else 1 - old
    three = lambda x, n: [(n[0], max(0, 1 - 2 * x)), (n[1], 1 - abs(2 * x - 1)), (n[2], max(0, 2 * x - 1))]; K = np.array(w.get('kin', [0, 0, 1]), float); K /= K.sum()
    def p(n, k):
        if k > 1e-4 and target('macrodetails/' + n) is not None: off(v, 'macrodetails/' + n, k)
    for sx, ws in (('female', 1 - w['sex']), ('male', w['sex'])):
        for ag, wa in (('young', young), ('old', old)):
            k = ws * wa
            if k < 1e-4: continue
            for r, q in zip(('african', 'asian', 'caucasian'), K): p(f'{r}-{sx}-{ag}', k * q)
            for mu, wm in three(w.get('muscle', .5), ('minmuscle', 'averagemuscle', 'maxmuscle')):
                for we, ww in three(w.get('weight', .5), ('minweight', 'averageweight', 'maxweight')):
                    n, q = f'{sx}-{ag}-{mu}-{we}', k * wm * ww
                    if q < 1e-4: continue
                    p('universal-' + n, q); h, r = w.get('height', .5), w.get('prop', .7)
                    p(f"height/{n}-{'minheight' if h < .5 else 'maxheight'}", q * abs(2 * h - 1)); p(f"proportions/{n}-{'uncommonproportions' if r < .5 else 'idealproportions'}", q * abs(2 * r - 1))
    for n, k in w.get('more', {}).items():
        if n.split('/')[1].startswith('*'): off(v, n.replace('*', 'l'), k); off(v, n.replace('*', 'r'), k)
        else: off(v, n, k)
    return v


# the expression units: what each adds to a body (the three kins' share of it)
def unit(w, n):
    v = np.zeros_like(base()['v']); K = np.array(w.get('kin', [0, 0, 1]), float); K /= K.sum()
    for r, q in zip(('african', 'asian', 'caucasian'), K):
        if q > 0: off(v, f'expression/units/{r}/{n}', q)
    return v


# a thing bound to the base (.mhclo): its faces and the three base points each of its points hangs on; laid on a body v
@functools.lru_cache(None)
def asset(p):
    d = A + os.path.dirname(p) + '/'; W, scale, f, mode, hide = [], {}, '', '', []
    for l in open(A + p, encoding='latin1'):
        a = l.split()
        if not a or a[0][0] == '#': continue
        if a[0] in ('x_scale', 'y_scale', 'z_scale'): scale['xyz'.index(a[0][0])] = (int(a[1]), int(a[2]), float(a[3]))
        elif a[0] == 'obj_file': f = a[1]
        elif a[0] == 'verts': mode = 'v'
        elif a[0] in ('delete_verts', 'weights'): mode = a[0]
        elif mode == 'v':
            if len(a) == 1: i = int(a[0]); W.append(([i, i, i], [1, 0, 0], [0, 0, 0]))
            elif len(a) >= 6: W.append(([int(x) for x in a[:3]], [float(x) for x in a[3:6]], [float(x) for x in a[6:9]] if len(a) >= 9 else [0, 0, 0]))
        elif mode == 'delete_verts': hide += a
    o = read_obj(d + f); o['I'] = np.array([w[0] for w in W]); o['W'] = np.array([w[1] for w in W]); o['O'] = np.array([w[2] for w in W]); o['scale'] = scale; return o


def bound(p, v):
    a = asset(p); s = np.array([abs(v[a['scale'][k][0], k] - v[a['scale'][k][1], k]) / a['scale'][k][2] if k in a['scale'] else 1 for k in range(3)])
    return (v[a['I']] * a['W'][:, :, None]).sum(1) + a['O'] * s


def tris(f): return np.concatenate([f[:, [0, 1, 2]], f[:, [0, 2, 3]][f[:, 2] != f[:, 3]]])


@functools.lru_cache(None)
def rig():
    S = json.load(open(D + 'rigs/default.mhskel')); W = json.load(open(D + 'rigs/default_weights.mhw'))['weights']; names = []
    def go(n):
        if n in names: return
        p = S['bones'][n]['parent']
        if p: go(p)
        names.append(n)
    for n in S['bones']: go(n)
    ix = {n: i for i, n in enumerate(names)}; w = np.zeros((len(base()['v']), len(names)), np.float32)
    for n, l in W.items():
        if n in ix:
            for i, k in l: w[int(i), ix[n]] += k
    w /= np.maximum(w.sum(1, keepdims=True), 1e-9)
    return dict(names=names, ix=ix, parent=[ix[S['bones'][n]['parent']] if S['bones'][n]['parent'] else -1 for n in names], head=[S['joints'][S['bones'][n]['head']] for n in names], tail=[S['joints'][S['bones'][n]['tail']] for n in names], w=w)
