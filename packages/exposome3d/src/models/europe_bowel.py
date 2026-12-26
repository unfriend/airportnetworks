"""A short cut piece of bowel (colon), for the web's drop that stands for bowel cancer: about one unit in radius, its axis along z, the cut towards +z.

What makes a colon a colon: three flat bands of muscle run along it, and as they are shorter than the tube it is gathered into pouches between them; where two pouches meet a fold stands into the inside. Cut across, its wall
shows the lining with its pits, pale tissue under it, muscle outside. On the lining, near the cut, sits one small raised, uneven growth. Drawn after anatomy books, not after a patient.

at: kind: x which part (0 outside, 85 the cut, 170 the lining, 255 fat), y how deep into the wall at the cut or how high on the growth, z on a band of muscle, w how far round
"""
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../tools/forms'))   # (the shared kit: tools/forms/README.md)
from kit import *

LEN = 2.5; TH = np.deg2rad([80, 200, 320]); CREASE = .60
def bowel():
    nz = Noise(5); nu, nv = 84, 52
    def rad(t, s):   # the outside: pouches, creases, bands
        d = np.min(np.abs((t[..., None] - TH + np.pi) % (2 * np.pi) - np.pi), -1); k = np.argmin(np.abs((t[..., None] - (TH + np.pi / 3) + np.pi) % (2 * np.pi) - np.pi), -1)
        X = np.stack([np.cos(t), np.sin(t), s], -1).astype(F); q = s / CREASE + np.array([0., .37, .70])[k] + .10 * nz(X, 1.3); f = np.abs(np.sin(np.pi * q)); pouch = smoothstep(.10, .62, d); band = smoothstep(.17, .11, d)
        return .80 + .24 * pouch * f ** .55 + .03 * band + .03 * nz(X, 3.), band, pouch * smoothstep(.34, .0, f), X
    def put(r, t, s):   # (its axis bends a little, away from us)
        return np.stack([r * np.cos(t) - .16 * s * s * .5, r * np.sin(t) + .05 * s * s, -s], -1)
    u = np.arange(nu) / nu * 2 * np.pi; v = np.linspace(0, 1, nv) ** 1.0 * LEN; T, S = np.meshgrid(u, v); q = rng(3)
    R, band, cr, X = rad(T, S); end = smoothstep(LEN, LEN - .5, S); R = R * (.55 + .45 * np.sqrt(np.clip(end, 0, 1))) if False else R
    out = Mesh(put(R, T, S).reshape(-1, 3), grid(nv, nu)); out.set(kind=np.stack([0 * T, 0 * T, band * 255, T / (2 * np.pi) * 255], -1).reshape(-1, 4))
    # the inside: the wall's thickness in, its folds where the pouches meet, and the growth
    WALL = .15; g = np.exp(-(((T - np.deg2rad(212) + np.pi) % (2 * np.pi) - np.pi) / .33) ** 2 - ((S - .34) / .22) ** 2); g = smoothstep(.12, .75, g); lump = g * (.24 + .10 * nz(X, 6.) + .05 * nz(X, 13.))
    Rm = R.copy()
    for _ in range(3): Rm = .5 * Rm + .25 * (np.roll(Rm, 1, 1) + np.roll(Rm, -1, 1))
    Ri = Rm - WALL - .15 * cr - .012 * nz(X, 9.) - lump; inn = Mesh(put(Ri, T, S).reshape(-1, 3), grid(nv, nu)[:, ::-1]); inn.set(kind=np.stack([0 * T + 170, g * 255, 0 * T, T / (2 * np.pi) * 255], -1).reshape(-1, 4))
    def ring(j, flip):   # the cut wall, four strips deep
        w = np.linspace(0, 1, 6)[:, None]; bulge = .012 * np.sin(np.pi * w); r = Ri[j] * (1 - w) + R[j] * w; P = put(r, np.broadcast_to(u, r.shape), np.broadcast_to(S[j, 0] - bulge * (1 if not flip else -1), r.shape)); m = Mesh(P.reshape(-1, 3), grid(6, nu) if not flip else grid(6, nu)[:, ::-1]); m.set(kind=np.stack([0 * r + 85, w * 255 * np.ones_like(r), 0 * r, np.broadcast_to(u / (2 * np.pi) * 255, r.shape)], -1).reshape(-1, 4)); return m
    # little tags of fat along two of the bands, as every colon has them
    fat = []
    for k, a in enumerate(TH[:2]):
        for i in range(6):
            s0 = .22 + i * .40 + q.uniform(-.06, .06); a0 = a + q.choice([-1, 1]) * q.uniform(.15, .24); r0 = float(rad(np.array([a0]), np.array([s0]))[0][0]); b = ball(2); z = q.uniform(.85, 1.25); p = b.pos * (1 + .22 * nz(b.pos + 3 * i + 20 * k, 1.6))[:, None] * np.array([.085, .060, .115]) * z; ca, sa = np.cos(a0), np.sin(a0); p = p @ np.array([[ca, sa, 0], [-sa, ca, 0], [0, 0, 1]]); c = put(np.array(r0 + .035 * z), np.array(a0), np.array(s0)); m = Mesh((p + c).astype(F), b.idx); m.set(kind=np.tile([255., 0, 0, 40. * i], (len(p), 1))); fat.append(m)
    ms = [out, inn, ring(0, False), ring(nv - 1, True), *fat]
    for m in ms:
        m.normals()
    # (every sheet's face outwards of the flesh)
    for m, sgn in ((out, 1), (inn, -1)):
        c = put(np.zeros_like(S), T, S).reshape(-1, 3)
        if ((m.nrm * (m.pos - c)).sum(1) * sgn).mean() < 0: m.idx = m.idx[:, ::-1]; m.normals()
    for m, z in ((ms[2], 1), (ms[3], -1)):
        if m.nrm[:, 2].mean() * z < 0: m.idx = m.idx[:, ::-1]; m.normals()
    m = join(ms); sc = Scene([m]); bake(m, sc, norm(np.array([.5, .6, .6])), rays=128, reach=1.1, soft=.2, thick=.12, eps=4e-3); even(m, 'ao'); even(m, 'key'); say('bowel', m.tris); return m
def grid(nv, nu): i = np.arange(nv - 1)[:, None]; j = np.arange(nu)[None]; k = (j + 1) % nu; return np.stack([i * nu + j, i * nu + k, i * nu + nu + j, i * nu + k, i * nu + nu + k, i * nu + nu + j], -1).reshape(-1, 3)
