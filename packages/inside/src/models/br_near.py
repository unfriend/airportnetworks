"""The last picture of the way down the brain, as bodies: every thing of the packed crowd (br_mol.py, folk) that stands at the cut about the opening bag, each a closed mesh at its own place and turn, with the
light that reaches each of its corners worked out beforehand; the skins' and the bags' light as well. Only what an eye at the seat can see is kept. Nanometres, from the thorn. Behind these bodies lies plate J
(br_mol.py, cleft), which leaves them out. Writes data/br_near.bin (a computer's) and br_near_s.bin (a headset's), read by sets/br_syn.js. Shapes and their sources: br_mol.py."""
from br_mol import *
C0 = np.array([-37., 10.]); RX, RY, LOW, DEEP, GAP = 118., 92., 112., -23., -54.   # (the middle, how far to the sides, up and down, how deep; and in the gap itself)
EYES = [(-35, 67, 149), (-35, 43, 81), (-35, 27, 32), (-35, 40, 72), (-65, 70, 140), (-5, 70, 140), (-35, 100, 135), (-35, 40, 150), (-70, 50, 75), (0, 50, 75), (-35, 110, 230), (-110, 60, 90), (40, 60, 90), (-35, 0, 110)]
TRIS = {True: dict(ubiquitin=44, p1433=120, cdk5=150, actin=72, calpain=220, pkm=240, hsp90=300, camk=560, turbine=1000, ampa=2400, nmda=2600, ampa2=640, nmda2=700, s=44, l=92), False: dict(ubiquitin=44, p1433=110, cdk5=150, actin=60, calpain=180, pkm=200, hsp90=260, camk=640, turbine=700, ampa=1300, nmda=1400, ampa2=460, nmda2=500, s=42, l=80)}
def outward(m):
    p = m.pos[m.idx]; v = float(np.einsum('ij,ij->', p[:, 0], np.cross(p[:, 1], p[:, 2]))); I = m.idx if v > 0 else m.idx[:, [0, 2, 1]]; p = m.pos[I]; f = np.cross(p[:, 1] - p[:, 0], p[:, 2] - p[:, 0]); n = np.zeros_like(m.pos)
    for c in range(3): np.add.at(n, I[:, c], f)
    return np.asarray(m.pos, float), I, norm(n)
def down(m, t):
    """at most about t triangles, by the shape (a wider error than kit's simplify allows: these are small in the picture)"""
    if m.tris <= t: return m
    from kit import simplify_attr, tidy; i = m.idx.astype(np.uint32).ravel(); o = np.zeros_like(i); nr = outward(m)[2].astype(F); n = simplify_attr(o, i, m.pos, nr, [.12, .12, .12], int(t) * 3, .5); return tidy(Mesh(m.pos, o[:n].reshape(-1, 3).astype(np.int64), nr))
def kinds(fine=True):
    TR = TRIS[fine]; T = shapes('J'); o = {}; cut_ = down
    for n in ('ampa', 'nmda'): m = giver('mols', n)[0]; m = Mesh(m.pos * [1, -1, -1], m.idx[:, ::-1] if False else m.idx, m.nrm * [1, -1, -1]); o[n] = outward(cut_(m, TR[n])); o[n + '2'] = outward(cut_(m, TR[n + '2']))
    for n, (m, far, mean) in T.items():
        if n in o or n in ('kv', 'pump', 'nmda', 'ampa'): continue
        t = TR.get(n) or int(TR[n[0]] * np.clip(mean / (1.4 if n[0] == 's' else 2.9), .85, 1.7)); o[n] = outward(cut_(m, t))
        if not fine:   # (deep between the others only a piece of each is seen: coarser there, the small ones pebbles)
            if n[0] in 'su' : b = ball(0); g = rng(int(n[1]) + 7 if n[1].isdigit() else 3); b = Mesh(np.asarray(b.pos) * np.sqrt((m.pos ** 2).mean(0) * 3) * 1.2 * (1 + .14 * g.normal(size=(len(b.pos), 1))), b.idx); o[n + '3'] = outward(b)
            else: o[n + '3'] = outward(cut_(m, max(36, int(t * .5))))
    return o
def within(P, far=1.): y = P[:, 1] - C0[1]; return ((P[:, 0] - C0[0]) / (RX * far)) ** 2 + (y / (np.where(y < 0, LOW, RY) * far)) ** 2
def near():
    """the bodies: name, place, turn, colour; the threads; the bags: all that is no longer in plate J"""
    r = rng(71); L = folk(); T = shapes('I'); o = []; mean = {n: v[2] for n, v in T.items()}
    for n, v in L.items():
        if n in ('lines', 'rec'): continue
        P = v[:, :3]; s, h = SH(P); w = within(P); k = w < 1 - .30 * r.random(len(P)); skin = n in ('ampa', 'nmda'); mid_ = np.abs(h) < H0 - .5; k &= P[:, 2] > (-80. if skin else np.where(mid_, GAP, DEEP - (.35 * mean[n] if mean[n] > 4 else 0))); far_ = (P[:, 1] - C0[1] < -78) & (P[:, 2] < -13); k &= skin | ~far_
        # (under the first receptor a hollow: there one sees what it lets through)
        if not skin: k &= ~((np.abs(s - 3) < 4.6) & (P[:, 2] > -13) & (h > -31) & (h < -14))
        nm = np.where(P[:, 2] < -20, n + '2', n) if skin else np.full(len(P), n); v = v.copy(); t_ = 1 - .82 * S_(-7, -46, P[:, 2]); v[:, 7:10] *= np.where(mid_ & (not skin) & (P[:, 2] < -16), np.minimum(1.5 / t_, 4.6), 1)[:, None]; o += [(a, *q) for a, q in zip(nm[k], v[k])]   # (the thin stuff in the gap is pale all the way back)
    B = bags(); s, h = SH(B); B = B[(within(B, 1.) < 1.0) & (B[:, 2] > -46)]; X = [q for q in L['lines'] if within(q[0][:1])[0] < .95 and q[0][:, 2].max() > DEEP - 3]
    # on the bag that opens: its pump, thin ones round it, and what holds it at the skin
    b = np.r_[P_(*POCKET, 0)[:2], 0.]; d = norm(np.array([[-.66, .74, -.12]])); own = [('turbine', *(b + d[0] * 20), *to_way(d, r)[0], *lin('#8fc4c6'))]
    for a, z in ((.18, -3.), (.62, -5.5), (1.02, -2.5), (1.42, -8.), (2.75, -4.), (3.12, -2.), (-.22, -6.5), (3.45, -8.5)): q = np.sqrt(21.6 ** 2 - z * z); own.append((('l3', 'l1', 's2', 'l4')[len(own) % 4], b[0] + q * np.cos(a), b[1] + q * np.sin(a), z, *turn(r, 1)[0], *(lin(('#a7b9e6', '#cda9d8', '#8fb6cf')[len(own) % 3]) * r.uniform(.85, 1.1))))
    q = np.array([[w[1], w[2], w[3]] for w in own]); far = np.array([mean['turbine'] * .9] + [mean[w[0]] for w in own[1:]]); P = np.array([[w[1], w[2], w[3]] for w in o]); g = np.array([mean[w[0].rstrip('2') if w[0].startswith(('ampa', 'nmda')) else w[0]] for w in o]); q[0] += d[0] * 7
    hit = (np.linalg.norm(P[:, None] - q[None], axis=2) < (g[:, None] + far[None]) * .8).any(1) & np.array([not w[0].startswith(('ampa', 'nmda')) for w in o]); o = [w for w, k in zip(o, hit) if not k] + own
    for a in (.12, 3.02, 3.75, 4.5, 5.45):
        t = np.linspace(0, 1, 14)[:, None]; e = 12.8 + 9.5 * t[:, 0]; u = P_(np.cos(a) * e, H0 + FAT + 1.5 + .5 * t[:, 0], -np.abs(np.sin(a)) * e - 1.4)
        for f, c in ((0, '#e8a4b0'), (2.1, '#a6c4ee'), (4.2, '#a6c4ee')): X = X + [(u + .72 * np.stack([np.sin(t[:, 0] * 8 + f) * abs(np.sin(a)), np.cos(t[:, 0] * 8 + f), np.sin(t[:, 0] * 8 + f) * abs(np.cos(a))], 1), .62, lin(c))]
    return o, X, B
def rods_(X, sides=5):
    """the threads as round rods"""
    V, N, C, I, n = [], [], [], [], 0
    for P, rad, c in X:
        P = np.asarray(P, float); m = len(P); t = norm(np.gradient(P, axis=0)); a = norm(np.cross(t, [.31, .2, .93])); b = np.cross(t, a); w = np.arange(sides) * 2 * np.pi / sides; e = np.cos(w)[None, :, None] * a[:, None] + np.sin(w)[None, :, None] * b[:, None]; q = np.full(m, rad); q[-1] *= .55; V.append((P[:, None] + e * q[:, None, None]).reshape(-1, 3)); N.append(e.reshape(-1, 3)); C.append(np.tile(c, (m * sides, 1)))
        i, j = [x.ravel() for x in np.meshgrid(np.arange(m - 1), np.arange(sides), indexing='ij')]; k = (j + 1) % sides; A, B_, D, E_ = i * sides + j, i * sides + k, (i + 1) * sides + j, (i + 1) * sides + k; I.append(np.concatenate([np.stack([A, B_, D], 1), np.stack([B_, E_, D], 1)]) + n); n += m * sides
    return np.concatenate(V), np.concatenate(N), np.concatenate(C), np.concatenate(I)
def turned(P, q): x, y, z = axes(np.asarray(q, float)[None]); return P @ np.concatenate([x, y, z])
class Scene:
    """all of it as one set of triangles, each with the number of the thing it is of"""
    def __init__(s): s.V, s.I, s.N, s.C, s.O, s.n, s.at = [], [], [], [], [], 0, []
    def add(s, V, I, N, C, who): s.at.append((s.n, len(V))); s.V.append(V); s.N.append(N); s.C.append(np.broadcast_to(C, V.shape)); s.I.append(I + s.n); s.O.append(np.full(len(I), who)); s.n += len(V)
    def done(s): s.V, s.N, s.C = [np.concatenate(a).astype(F) for a in (s.V, s.N, s.C)]; s.I = np.concatenate(s.I); s.O = np.concatenate(s.O); s.e = rtcs.EmbreeScene(); TriangleMesh(s.e, s.V, s.I.astype(np.int32)); s.e.run(np.zeros((1, 3), F), np.array([[0, 0, 1]], F)); return s
SK = ((H0 + FAT, 1, -62.), (-H0, 1, -96.), (H0, -1, -62.), (-H0 - FAT, -1, -40.))   # (the skins' four faces: how high, which way they look, how deep they go)
def sheet(h, up, deep, ds=6., dz=5.):
    a = np.arange(C0[0] + 40 - RX - 8, C0[0] + 40 + RX + 8.1, ds); b = -np.linspace(0, 1, int(-deep / dz) + 1) ** 1.25 * -deep; A, B_ = np.meshgrid(a, b); x, y, nx, ny = M(A.ravel(), np.full(A.size, h)); n = len(a); i = (np.arange((len(b) - 1) * n).reshape(len(b) - 1, n)[:, :-1]).ravel(); I = np.concatenate([np.stack([i, i + 1, i + n], 1), np.stack([i + 1, i + n + 1, i + n], 1)]); return np.stack([x, y, B_.ravel()], 1), I if up < 0 else I[:, ::-1], np.stack([nx, ny, 0 * nx], 1) * up, (len(a), len(b))
def scene(o, X, B, K, back=True):
    S = Scene(); 
    for i, w in enumerate(o): P, I, N = K[w[0]]; S.add(turned(P, w[4:8]) + w[1:4], I, turned(N, w[4:8]), np.array(w[8:11]), i)
    V, N, C, I = rods_(X); S.add(V, I, N, C, -2); S.rod = S.at[-1]
    for h, up, deep in SK: V, I, N, _ = sheet(h, up, deep); S.add(V, I, N, lin('#cdd7ef') if h > 0 else lin('#f3dfc1'), -3)
    S.skin = S.at[-4:]; S.bag = []; b3 = ball(3)
    for b in np.concatenate([B, np.r_[P_(*POCKET, 0)[:2], 0.][None]]): V = b3.pos * 20.7 + b; k = (V[b3.idx][:, :, 2] < .5).all(1); S.add(V, b3.idx[k], np.asarray(b3.pos, float), lin('#dde5f7'), -4); S.bag.append(S.at[-1])
    rec = folk()['rec'].reshape(-1, 8)
    for q in rec: P, I, N = K['nmda' if q[3] == 1 else 'ampa']; S.add(turned(P, q[4:]) + q[:3], I, turned(N, q[4:]), lin('#d6869c') if q[3] else lin('#f0b096'), -5)
    if back:   # (what stands behind keeps light off as well)
        L = folk(); T = shapes('H'); have = {tuple(np.round(w[1:4], 3)) for w in o}
        for n, v in L.items():
            if n in ('lines', 'rec', 'ampa', 'nmda'): continue
            k = (within(v[:, :3], 1.1) < 1) & (v[:, 2] > -46) & (v[:, 2] < DEEP + 6); P, I, N = outward(T[n][0])
            for w in v[k]:
                if tuple(np.round(w[:3], 3)) not in have: S.add(turned(P, w[3:7]) + w[:3], I, turned(N, w[3:7]), w[7:10], -6)
    return S.done()
def seen(S, n, wide=1.15, px=760):
    """how many lines of sight end on each thing, from all the eyes"""
    c = np.zeros(n, np.int64); u = (np.arange(px) + .5) / px * 2 - 1; X, Y = np.meshgrid(u * wide * 1.15, u * wide); a = np.radians(19); f = np.array([0, -np.sin(a), -np.cos(a)]); up = np.array([0, np.cos(a), -np.sin(a)]); D = norm(f + X.ravel()[:, None] * [1, 0, 0] + Y.ravel()[:, None] * up).astype(F)
    for e in EYES: h = S.e.run(np.broadcast_to(np.array(e, F), D.shape).copy(), D); w = h[h >= 0]; q = S.O[w]; q = q[q >= 0]; c += np.bincount(q, minlength=n)
    return c
def light(S, ao=56, keys=14, reach=11.):
    """at every corner: the open light and the key's, 0 to 1"""
    n = len(S.V); A = S.V + S.N * .22; T, B = onb(S.N); r = rng(9); HM = hemi(ao * 8, 3); KH = hemi(keys * 8, 1); kt, kb = onb(KEY[None].astype(F)); pick = r.integers(0, 8, n); a = np.zeros(n, F); k_ = np.zeros(n, F)
    for k in range(ao): h_ = HM[k * 8 + pick]; G = T * h_[:, :1] + B * h_[:, 1:2] + S.N * h_[:, 2:]; dd = S.e.run(A.astype(F), G.astype(F), query='DISTANCE'); a += np.clip(np.where(dd > 1e30, 1, dd / reach), 0, 1) ** .7
    for k in range(keys): h_ = KH[k * 8 + pick]; G = norm(KEY + (kt[0] * h_[:, :1] + kb[0] * h_[:, 1:2]) * .3); k_ += S.e.run(A.astype(F), G.astype(F), query='DISTANCE') > 150
    return a / ao, k_ / keys
def make_near(fine=True):
    K = kinds(fine); o, X, B = near(); o.sort(key=lambda w: -w[3]); o = o if fine else [(w[0] + '3', *w[1:]) if (w[3] < -12.5 or w[2] < C0[1] - 78) and w[0] + '3' in K else w for w in o]; S = scene(o, X, B, K); c = seen(S, len(o)); small = np.array([len(K[w[0]][1]) < 100 for w in o]); keep_ = c > np.where(small, *((9, 9) if fine else (110, 50)))
    o = [w for w, k in zip(o, keep_) if k]; S = scene(o, X, B, K); a, k = light(S); say('bodies', len(keep_), 'seen', len(o), 'triangles', sum(len(K[w[0]][1]) for w in o), 'corners', sum(len(K[w[0]][0]) for w in o), 'threads', len(X)); return K, o, X, B, S, a, k
def pack_light(a, k): return (np.clip(np.round(np.sqrt(a) * 15), 0, 15).astype(np.uint8) << 4 | np.clip(np.round(k * 15), 0, 15).astype(np.uint8))
def bytes_(c): return np.clip(np.round(np.sqrt(np.clip(c, 0, 1)) * 255), 0, 255).astype(np.uint8)
def write(fine):
    K, o, X, B, S, a, k = make_near(fine); L = pack_light(a, k); names = sorted({w[0] for w in o} | {'ampa', 'nmda'}); Vv, Nn, Ii, head = [], [], [], []; v0 = i0 = 0
    for n in names: P, I, N = K[n]; q = float(np.abs(P).max()); head.append([v0, len(P), i0, I.size, q]); Vv.append(np.round(P / q * 32767).astype(np.int16)); Nn.append(np.round(N * 127).astype(np.int8)); Ii.append(I.astype(np.uint16).ravel()); v0 += len(P); i0 += I.size
    P = np.array([w[1:4] for w in o]); q = np.array([w[4:8] for w in o]); q /= np.linalg.norm(q, axis=1)[:, None]; c = np.array([w[8:11] for w in o]); n = S.at[len(o)][0]; arr = {'sv': np.concatenate(Vv), 'sn': np.concatenate(Nn), 'si': np.concatenate(Ii), 'ip': np.round(P * 100).astype(np.int16), 'iq': np.round(q * 32767).astype(np.int16), 'ic': bytes_(c), 'ik': np.array([names.index(w[0]) for w in o], np.uint8), 'il': L[:n]}
    V, N, C, I = rods_(X); r0, rn = S.rod; arr.update(rv=np.round(V * 100).astype(np.int16), rn=np.round(N * 127).astype(np.int8), rc=bytes_(C), ri=I.astype(np.uint16), rl=L[r0:r0 + rn])
    arr['kl'] = np.concatenate([L[a_:a_ + m] for a_, m in S.skin]); arr['bg'] = np.concatenate([B, np.r_[P_(*POCKET, 0)[:2], 0.][None]]).astype(np.float32); arr['bl'] = np.concatenate([L[a_:a_ + m] for a_, m in S.bag]); b = ball(3); arr['bv'] = np.round(np.asarray(b.pos) * 32767).astype(np.int16); arr['bi'] = b.idx.astype(np.uint16); assert len(V) < 65536
    f = sheet(SK[0][0], 1, SK[0][2])[3]; arr = {k_: v.ravel() for k_, v in arr.items()}
    film(os.path.join(HERE, '..', '..', 'data', 'br_near.bin' if fine else 'br_near_s.bin'), arrays=arr, meta={'shapes': head, 'faces': [[h, up, deep, *sheet(h, up, deep)[3]] for h, up, deep in SK], 's0': float(C0[0] + 40 - RX - 8), 'ds': 6., 'names': names}); return S, a, k
def behind(L):
    """what is left for plate J: the crowd without the bodies above (none of them twice), no receptors and no bags at the cut"""
    o, _, B = near(); have = {tuple(np.round(w[1:4], 3)) for w in o}; out = {'rec': L['rec']}
    for n, v in L.items():
        if n in ('lines', 'rec'): continue
        if n in ('ampa', 'nmda'): out[n] = v[(within(v[:, :3]) > 1)]; continue
        g = within(v[:, :3]) < 1; P = np.round(v[:, :3], 3); k = np.ones(len(v), bool); i = np.where(g & (v[:, 2] > DEEP - 12))[0]; k[i] = [tuple(P[j]) not in have and v[j, 2] < DEEP + 9 for j in i]; h_ = np.abs(SH(v[:, :3])[1]) < H0 - .5; k &= ~(g & h_); out[n] = v[k]
    out['lines'] = [q for q in L['lines'] if (within(q[0][:1])[0] > 1 or q[0][:, 2].max() < DEEP) and np.abs(SH(q[0])[1]).min() > H0]; b = bags(); return out, b[(within(b) > 1) | (b[:, 2] < -46)]
if __name__ == '__main__':
    for fine in (True, False) if len(sys.argv) < 2 else (sys.argv[1] == 'page',): S, a, k = write(fine); os.environ.get('BR_LOOK') and np.savez(os.path.join(WORK, 'near.npz' if fine else 'near_s.npz'), V=S.V, N=S.N, C=S.C, I=S.I, O=S.O, a=a, k=k)
