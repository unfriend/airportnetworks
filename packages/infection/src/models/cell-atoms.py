# What was measured, laid straight for models/cell.mjs: the walker (dynein with its dynactin on a rail), the hook as it springs, the acid pump, the kinesin, and the rail's own
# surface as a picture that repeats. Nanometres. Sources and terms: src/notes/cell.md.
# usage: python -I packages/infection/src/models/cell-atoms.py <folder with the .cif.gz files> <folder to write to> [--only walker,hook,pump,kinesin,rail]
import sys, os, json, math, itertools
import numpy as np, gemmi
from scipy.ndimage import gaussian_filter
SRC, OUT = sys.argv[1], sys.argv[2]; ONLY = sys.argv[4].split(',') if len(sys.argv) > 4 else None
os.makedirs(OUT, exist_ok=True); want = lambda n: ONLY is None or n in ONLY
VDW = {'C': 1.7, 'N': 1.55, 'O': 1.52, 'S': 1.8, 'P': 1.8}; META = {}
def model(n): return gemmi.read_structure(os.path.join(SRC, n + '.cif.gz'))[0]
def atoms(m, chains):   # xyz (Angstrom), radius, residue, which of the chains
    o = [(a.pos.x, a.pos.y, a.pos.z, VDW.get(a.element.name, 1.7), r.seqid.num, k) for k, c in enumerate(chains) for r in m[c] if r.name not in ('HOH',) for a in r if a.element.name not in ('H', 'D') and a.altloc in ('\0', 'A')]; o = np.array(o); return o[:, :3], o[:, 3], o[:, 4].astype(int), o[:, 5].astype(int)
def ca(m, c): return {r.seqid.num: np.array([a.pos.x, a.pos.y, a.pos.z]) for r in m[c] for a in r if a.name == 'CA'}
def arr(m, c, a=-99, b=9999): return np.array([v for k, v in ca(m, c).items() if a <= k <= b])
def fit(P, Q):
    p, q = P.mean(0), Q.mean(0); U, _, Vt = np.linalg.svd((P - p).T @ (Q - q)); d = np.sign(np.linalg.det(Vt.T @ U.T)); R = Vt.T @ np.diag([1, 1, d]) @ U.T; return R, q - R @ p
def pair(a, b): k = [i for i in a if i in b]; return np.array([a[i] for i in k]), np.array([b[i] for i in k])
def turnaxis(R): w, v = np.linalg.eig(R); return np.real(v[:, np.argmin(abs(w - 1))])
def frame(y, x=(1, 0, 0)):
    y = np.array(y, float); y /= np.linalg.norm(y); x = np.array(x, float); x -= y * (x @ y); x /= np.linalg.norm(x); return np.array([x, y, np.cross(x, y)])
def save(name, cols, **meta): a = np.column_stack(cols).astype('<f4'); a.tofile(os.path.join(OUT, name + '.f32')); META[name] = dict(n=len(a), w=a.shape[1], lo=a[:, :3].min(0).round(2).tolist(), hi=a[:, :3].max(0).round(2).tolist(), **meta); print(name, META[name], flush=True)
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))

# ---- the walker: 7Z8F (dynein, dynactin and an adaptor on a rail). One of its two dyneins. x: the way it walks, y: away from the rail, whose outer face is y 0; z: towards you
if want('walker'):
    m = model('7Z8F'); far = lambda c: (lambda r, s: s[np.argsort(-np.linalg.norm(s - r, axis=1))[:25]].mean(0))(arr(m, c, 1850, 4646).mean(0), arr(m, c, 3180, 3510))
    tips = np.array([far(c) for c in 'efmn']); a = np.linalg.svd(tips - tips.mean(0))[2][0]; arp = np.vstack([arr(m, c) for c in 'ABCDEFGHI']); a = a * np.sign(a @ (tips.mean(0) - arp.mean(0))); u = arp.mean(0) - tips[:2].mean(0); u -= a * (u @ a); u /= np.linalg.norm(u); M = np.array([a, u, np.cross(a, u)]); O = tips[:2].mean(0)
    L = lambda P: (P - O) @ M.T * .1; rows = []; PART = dict(motor=0, stalk=1, tail=2, light=3, arp=4, shoulder=5, adaptor=6); bones = {}
    for k, c in enumerate('ef'):
        X, R, S, _ = atoms(m, [c]); P = L(X); ring = L(arr(m, c, 1850, 4646)).mean(0); foot = L(far(c)[None])[0]; bones[c] = dict(ring=ring.round(3).tolist(), foot=foot.round(3).tolist())
        st = (S >= 3170) & (S <= 3520); t = np.clip((P - ring) @ (foot - ring) / ((foot - ring) @ (foot - ring)), 0, 1); wf = np.where(st, sm(.38, .92, t), 0); wr = np.where(S < 1250, 0, np.where(S < 1480, sm(1250, 1480, S), 1.0)) * (1 - wf)
        part = np.where(st & (t > .42), 1, np.where(S < 1400, 2, 0)); rows.append(np.column_stack([P, R * .1, part, wr, wf, np.full(len(P), k)]))
    for part, cs in (('light', 'ghijkl'), ('arp', 'ABCDEFGHIKL'), ('shoulder', 'MNOPQRSTUVYJ'), ('adaptor', 'Ww')):
        X, R, S, _ = atoms(m, cs); P = L(X); rows.append(np.column_stack([P, R * .1, np.full(len(P), PART[part]), np.zeros((len(P), 3))]))
    A = np.vstack(rows); save('walker', [A], bones=bones)

# ---- the hook in four states: closed (6Y5G), its heads apart and its spring out (6Y5K), half folded, folded back (1QU1). Foot at y 0; +z: away from the place where the skins meet
if want('hook'):
    g, k, p = model('6Y5G'), model('6Y5K'), model('1QU1'); A = {c: ca(g, c) for c in 'ACE'}; B = {c: ca(g, c) for c in 'BDF'}; ax = turnaxis(fit(*pair(B['B'], B['D']))[0]); c2 = np.mean([np.mean(list(B[c].values()), 0) for c in 'BDF'], 0); c1 = np.mean([np.mean(list(A[c].values()), 0) for c in 'ACE'], 0); ax = ax * np.sign(ax @ (c1 - c2)); M = frame(ax); L0 = lambda P: (P - c2) @ M.T * .1
    y0 = min(L0(np.array(list(d.values())))[:, 1].min() for d in (*A.values(), *B.values())) - .25; L = lambda P: L0(P) - [0, y0, 0]
    # which of the open form's chains goes on which of the closed one's
    ks = range(78, 104); KB = {c: ca(k, c) for c in 'BDF'}; e, perm, R, t = min(((lambda P, Q: (lambda R, t: (float((((P @ R.T + t) - Q) ** 2).sum(1).mean()), pm, R, t))(*fit(P, Q)))(np.vstack([[KB[c][i] for i in ks] for c in 'BDF']), np.vstack([[B[c][i] for i in ks] for c in pm])) for pm in itertools.permutations('BDF')), key=lambda v: v[0]); print('6Y5K on 6Y5G:', round(math.sqrt(e), 2), perm)
    LK = lambda P: L(P @ R.T + t); of = dict(zip(perm, 'BDF')); head_of = {'B': 'A', 'D': 'C', 'F': 'E'}
    q = {c: ca(p, c) for c in 'ABC'}; a2 = turnaxis(fit(*pair(q['A'], q['B']))[0]); mid = np.mean([q[c][i] for c in 'ABC' for i in range(76, 100)], 0); lo = np.mean([q[c][38] for c in 'ABC'], 0); a2 = a2 * np.sign(a2 @ (lo - mid)); Mq = frame(a2); LQ = lambda P: (P - mid) @ Mq.T * .1   # (y: towards the end that sits in the skins)
    RES = list(range(1, 173)); states = []
    for i, c in enumerate('BDF'):
        kc = of[c]; pre = {r: L(v[None])[0] for r, v in B[c].items()}; ext = {r: LK(v[None])[0] for r, v in KB[kc].items()}; az = math.atan2(ext[60][0], ext[60][2])
        top = ext[37]; d = np.array([math.sin(az), 0, math.cos(az)])   # the greasy tip: a loose stretch up from residue 37, then a short helix lying in the wall
        def tip(r, base, up, out):
            if r > 22: w = (37 - r) / 15; return base + up * (2.6 * w) + out * (.5 * math.sin(w * 3.1)) + np.cross(up, out) * .22 * math.sin(r * 1.7)
            w = (22 - r) / 21; ph = r * 1.745; return base + up * (2.6 + .5 * math.sin(w * 2.6)) + out * (.2 + 2.5 * w) + .23 * (math.cos(ph) * up + math.sin(ph) * np.cross(up, out))
        S1 = [ext[r] if r in ext else (tip(r, top, np.array([0, 1., 0]), d) if r < 37 else ext[169] + np.array([0, -.12 * (r - 169), 0])) for r in RES]; S0 = [pre[r] if r in pre else pre[172] for r in RES]
        # folded back, lying on its side: its two ends (38 and 172) at the place where the skins meet, its elbow away from it
        qc = 'ABC'[i]; post = {r: LQ(v[None])[0] for r, v in q[qc].items()}; ptop = post[38]; pz = math.atan2(ptop[0], ptop[2]); dq = np.array([math.sin(pz), 0, math.cos(pz)]); lie = lambda v, w: (lambda y: np.array([v[0], 4.4 + v[2] * math.cos(w) + y * -math.sin(w) * -1 * 0 + y * math.sin(w), -(y) * math.cos(w) + v[2] * math.sin(w)]))(v[1] - 7.8)
        full = {r: post[r] if r in post else (tip(r, post[38], np.array([0, 1., 0]) * .75, dq) if r < 38 else None) for r in RES}; last = max(r for r in post if r <= 172); full.update({r: post[last] for r in RES if full[r] is None}); W3 = math.radians(9); S3 = [lie(full[r], W3) for r in RES]
        # halfway: the long rod still whole, tipped over; its lower legs pulled out long between the virus's skin and the elbow
        W2 = math.radians(48); rod = {r: ext[r] - ext[37] * [0, 1, 0] for r in ext}; S2 = []
        for r in RES:
            if r < 37: v = tip(r, ext[37] - ext[37] * [0, 1, 0], np.array([0, 1., 0]), d)
            elif r <= 108: v = rod[r]
            else: v = None
            if v is not None: S2.append(np.array([v[0], 11.4 + v[1] * math.sin(W2) + v[2] * math.cos(W2), -v[1] * math.cos(W2) + v[2] * math.sin(W2)])); continue
            w = (r - 108) / 64; e0 = S2[107]; foot = ext[min(r, 169)] * [1, 0, 1] + [0, .5, 0]; s = w * w * (3 - 2 * w); S2.append(e0 * (1 - s) + foot * s + np.array([.45 * math.cos(r * 1.7), 1.0 * math.sin(math.pi * w), .45 * math.sin(r * 1.7)]) * math.sin(math.pi * w))
        states.append([np.array(s).round(3).tolist() for s in (S0, S1, S2, S3)])
    rows = []; heads = []
    for i, c in enumerate('BDF'):
        kc = of[c]; X, R_, S, _ = atoms(k, [kc]); P = LK(X); w = S <= 172; P, R_, S = P[w], R_[w], S[w]; T = np.array(states[i][1]); add = [(T[r - 1] + .16 * np.array([math.cos(j * 2.1 + r), math.sin(j * 1.3 + r), math.sin(j * 2.9)])) for r in range(1, 38) for j in range(4)]; P = np.vstack([P, add]); R_ = np.concatenate([R_, np.full(len(add), 1.75)]); S = np.concatenate([S, np.repeat(np.arange(1, 38), 4)]); rows.append(np.column_stack([P, R_ * .1, np.full(len(P), i), S]))
        h = head_of[c]; hk = min('ACE', key=lambda z: np.linalg.norm(LK(np.array(list(ca(k, z).values()))).mean(0) - LK(np.array(list(KB[kc].values()))).mean(0) * 0 - L(np.array(list(A[h].values()))).mean(0))); X, R_, S, _ = atoms(g, [h]); P = L(X); rows.append(np.column_stack([P, R_ * .1, np.full(len(P), 3 + i), S]))
        Rh, th = fit(*(lambda a, b: (L(a), LK(b)))(*pair({r: v for r, v in A[h].items() if 60 < r < 260}, ca(k, hk)))); heads.append(dict(R=Rh.round(5).tolist(), t=th.round(4).tolist(), c=L(np.array([v for r, v in A[h].items() if 60 < r < 260])).mean(0).round(3).tolist()))
    save('hook', [np.vstack(rows)], states=states, heads=heads)

# ---- the acid pump (V-ATPase, 6WM2): its foot in the skin (y 0 the skin's middle), its head out in the cell's water (y up)
if want('pump'):
    m = model('6WM2'); c = lambda s: np.mean([arr(m, x).mean(0) for x in s], 0); X, R, S, C = atoms(m, [x.name for x in m if len(ca(m, x.name)) > 60]); N = [x.name for x in m if len(ca(m, x.name)) > 60]; ring = c('0123456789'); y = c('ABCDEF') - ring; P = (X - ring) @ frame(y).T * .1; save('pump', [P, R * .1, np.isin([N[k] for k in C], list('ABCDEF')).astype(float) + 2 * np.isin([N[k] for k in C], list('0123456789RQ')).astype(float)])
# ---- the other motor (kinesin, 4HNA): its two feet 8 nm apart, a stalk of 58 nm that was not measured. x the way it walks, y off the rail
if want('kinesin'):
    m = model('4HNA'); t = arr(m, 'B').mean(0) - arr(m, 'A').mean(0); kc = arr(m, 'K').mean(0); y = kc - (arr(m, 'A').mean(0) + arr(m, 'B').mean(0)) / 2; t /= np.linalg.norm(t); y -= t * (y @ t); y /= np.linalg.norm(y); M = np.array([t, y, np.cross(t, y)]); X, R, S, C = atoms(m, ['K']); P = (X - kc) @ M.T * .1; P[:, 1] -= P[:, 1].min(); rows = []
    for dx, dz in ((-4.1, .4), (4.1, -.4)): rows.append(np.column_stack([P + [dx, 0, dz], R * .1, np.zeros(len(P))]))
    n = 190; s = np.linspace(0, 1, n); for_ = [np.array([-1 - 16 * w * w + .55 * math.cos(w * 34 + f), 5.5 + 52 * w, .55 * math.sin(w * 34 + f)]) for f in (0, math.pi) for w in s]; rows.append(np.column_stack([for_, np.full(2 * n, .5), np.ones(2 * n)])); save('kinesin', [np.vstack(rows)])

# ---- the rail's outer face (6DPU, tubulin in its lattice) unrolled: one strand wide, one pair of beads (8.2 nm) long; r g: which way it faces, b: how open it lies, a: 1 on the one kind of bead, 0 on the other
if want('rail'):
    m = model('6DPU'); X, R, S, C = atoms(m, list('GHIEACFBDJKL')); cc = {c: arr(m, c).mean(0) for c in 'EACFBD'}; p1, p2, p3 = [(cc[a][:2] + cc[b][:2]) / 2 for a, b in ('EF', 'AB', 'CD')]
    A_ = 2 * np.array([p2 - p1, p3 - p1]); O = np.linalg.solve(A_, [p2 @ p2 - p1 @ p1, p3 @ p3 - p1 @ p1]); rad = np.linalg.norm(p2 - O); ang = lambda P: np.arctan2(P[..., 0] - O[0], P[..., 1] - O[1]); step = (ang(p3) - ang(p1)) / 2; rise = (cc['C'][2] - cc['E'][2]) / 2; print('rail: radius', rad.round(1), 'strands', round(2 * math.pi / abs(step), 2), 'rise', round(rise, 2)); per = cc['K'][2] - cc['A'][2] if 'K' in cc else 83.1
    K = arr(m, 'K').mean(0); per = K[2] - cc['A'][2]; W, H = 80, 128; f = 6; w, h = W * f, H * f; u = (ang(X) - ang(p2)) / step; r_ = np.linalg.norm(X[:, :2] - O, axis=1); z = X[:, 2] - cc['A'][2] - rise * u; lat = abs(step) * (rad + 12); best = np.full((h, w), -1e3); own = np.zeros((h, w))   # (the strands' own rise taken out: the shader puts it back)
    al = np.isin(np.array(list('GHIEACFBDJKL'))[C], list('EACJKL'))
    for sh in (-1, 0, 1):
        for cx, cy, rr, vr, a_ in zip((u + .5) * w, ((z + sh * per) / per + .25) * h, r_, R + 1.6, al):
            kx, ky = vr / lat * w, vr / per * h
            if cx < -kx or cx > w + kx or cy < -ky or cy > h + ky: continue
            x0, x1, y0, y1 = max(0, int(cx - kx)), min(w, int(cx + kx) + 2), max(0, int(cy - ky)), min(h, int(cy + ky) + 2)
            if x0 >= x1 or y0 >= y1: continue
            yy, xx = np.mgrid[y0:y1, x0:x1]; q = 1 - ((xx - cx) / kx) ** 2 - ((yy - cy) / ky) ** 2; v = np.where(q > 0, rr + vr * np.sqrt(np.maximum(q, 0)), -1e3); b = best[y0:y1, x0:x1]; t = v > b; b[t] = v[t]; own[y0:y1, x0:x1][t] = a_
    best = np.maximum(best, rad - 22); hgt = gaussian_filter(best, (3.4 / per * h, 3.4 / lat * w), mode='wrap'); own = gaussian_filter(own, 8, mode='wrap'); wide = gaussian_filter(hgt, (16 / per * h, 16 / lat * w), mode='wrap'); open_ = np.clip(1 - np.maximum(wide - hgt, 0) / 9, .2, 1); gy, gx = np.gradient(np.pad(hgt, 4, mode='wrap')); gx = gx[4:-4, 4:-4] * w / lat; gy = gy[4:-4, 4:-4] * h / per; l = np.sqrt(1 + gx * gx + gy * gy)
    im = np.stack([.5 - .5 * gx / l, .5 - .5 * gy / l, open_, own], -1).reshape(H, f, W, f, 4).mean((1, 3)); from PIL import Image
    Image.fromarray(np.round(im * 255).astype(np.uint8), 'RGBA').save(os.path.join(OUT, 'rail.png')); META['rail'] = dict(relief=[float(hgt.min() - rad), float(hgt.max() - rad)], period=per * .1); print(META['rail'])
f = os.path.join(OUT, 'meta.json'); old = json.load(open(f)) if os.path.exists(f) else {}; old.update(META); json.dump(old, open(f, 'w'))
