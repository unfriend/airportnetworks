# The hair of both as one sees it from outside, laid anew on the finished data file (the forms under it stay as shell_hair.py made them, and the skull's opening runs over them).
# Three things. `hair`, one picture for both: a tile of short hair painted hair by hair (tile(): each has its root, its tuft, its tone, its slant, and a rank: how full of hair a place must be before this one stands there), which the
# shader lays along the hair's ways (sets/shell.js, HAIR). Hence an edge of single hairs, and no line, in both. Then, for each, the blue of `<k>_cloth`: up to .56 how full of hair, from there on how dark, the darker the higher.
# His (his()): a barber's short cut. It grows from a whorl behind the crown (WHORL), forwards on top, down at the sides; on top its locks lie over one another, at the sides they are a few millimetres long and no more than a breath of
# tone. It ends close round the ear, in a square sideburn, and thins out over a finger's nail: LINES, edge(), full(). Hers (hers()): combing and form stay; her line's corners are rounded, the temple's point most, and it thins out likewise.
# tufts(): where the cards of the fringe stand; lit(): the key light's edge, softer on hair.
# Until the second of January 2027 his edge was blurred as with an airbrush a finger's breadth off the ear, and hers a straight cut with a point. Our own numbers.
# shell.py pack ends with this step; by itself: node tools/forms/python.mjs packages/inside/src/models/shell_crop.py (once: `meta.crop` is 2); --from <file>: another file's figures
import io, gzip, json, os, struct, sys, numpy as np; from PIL import Image; from scipy.ndimage import gaussian_filter as G, distance_transform_edt as edt; from scipy.spatial import cKDTree
FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../data/shell.bin')
nz = lambda a: a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-12)
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
WHORL = dict(S=[-.14, .86, -.49], K=[.20, -.80, .57])   # (every way is a circle through these two places of the skull: from the whorl, S, to K under the chin; the same two in SETS.shell.faces.m, from and to)


class Bin:   # the data file, opened: numbers and pictures by name, and back again
    def __init__(s, path):
        d = s.d = bytearray(gzip.decompress(open(path, 'rb').read())); n = struct.unpack('<I', d[4:8])[0]; s.H = json.loads(bytes(d[8:8 + n])); s.base = (8 + n + 3) // 4 * 4
    def mesh(s, k):
        m = s.H['meshes'][k][0]; A = m['arrays']; T = dict(u16=np.uint16, s16=np.int16, u8=np.uint8, u32=np.uint32); get = lambda q: np.frombuffer(bytes(s.d[s.base + A[q][0]:s.base + A[q][0] + A[q][1] * np.dtype(T[A[q][2]]).itemsize]), T[A[q][2]])
        P = get('position').reshape(-1, 3) / 65535. * np.array(m['box'][1]) + np.array(m['box'][0]); e = get('aN').reshape(-1, 2) / 32767.; N = np.c_[e, 1 - abs(e).sum(1)]; t = np.clip(-N[:, 2], 0, 1); N[:, 0] -= np.sign(N[:, 0]) * t; N[:, 1] -= np.sign(N[:, 1]) * t; return P, nz(N), get('aUv').reshape(-1, 2) / 65535., get('index').reshape(-1, 3).astype(int)
    def pic(s, k): o = s.H['images'][k]; return np.asarray(Image.open(io.BytesIO(bytes(s.d[s.base + o[0]:s.base + o[0] + o[1]]))))
    def put(s, k, a, **o):
        b = io.BytesIO(); Image.fromarray(a).save(b, 'WEBP', method=6, **o); b = b.getvalue(); q = s.H['images'].setdefault(k, [0, 0, 'image/webp']); was = q[1]; s.d[s.base + q[0]:s.base + q[0] + q[1]] = bytes(q[1]); s.d += bytes(-(len(s.d) - s.base) % 4); q[0] = len(s.d) - s.base; q[1] = len(b); s.d += b; print(k, was // 1024, 'kB, now', len(b) // 1024)
    def add(s, k, a): s.d += bytes(-(len(s.d) - s.base) % 4); s.H['arrays'][k] = [len(s.d) - s.base, a.size, {'uint16': 'u16'}[a.dtype.name]]; s.d += a.tobytes()
    def save(s, path): j = json.dumps(s.H, separators=(',', ':'), ensure_ascii=False).encode(); j += b' ' * (-(8 + len(j)) % 4); z = gzip.compress(b'FUT1' + struct.pack('<I', len(j)) + j + bytes(s.d[s.base:]), 9, mtime=0); open(path, 'wb').write(z); print('shell.bin', len(z) // 1024, 'kB')


def drawn(S, A, T, shape, Z=None):   # triangles drawn into a picture (S: their corners in it), their corners' numbers evened between; with Z the nearest wins
    O = np.zeros((*shape, A.shape[1]), np.float32); D = np.full(shape, -1e9); h, w = shape
    for a, b, c in T:
        (x0, y0), (x1, y1), (x2, y2) = S[a], S[b], S[c]; d = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
        if abs(d) < 1e-9: continue
        u0, u1, v0, v1 = max(0, int(min(x0, x1, x2))), min(w, int(max(x0, x1, x2)) + 2), max(0, int(min(y0, y1, y2))), min(h, int(max(y0, y1, y2)) + 2)
        if u1 <= u0 or v1 <= v0: continue
        X, Y = np.meshgrid(np.arange(u0, u1) + .5, np.arange(v0, v1) + .5); v = ((X - x0) * (y2 - y0) - (x2 - x0) * (Y - y0)) / d; u = ((x1 - x0) * (Y - y0) - (X - x0) * (y1 - y0)) / d; on = (v > -.02) & (u > -.02) & (u + v < 1.02)
        if Z is not None: z = (1 - u - v) * Z[a] + v * Z[b] + u * Z[c]; on &= z > D[v0:v1, u0:u1]
        else: z = np.zeros_like(X)
        if on.any(): D[v0:v1, u0:u1][on] = z[on]; O[v0:v1, u0:u1][on] = ((1 - u - v)[..., None] * A[a] + v[..., None] * A[b] + u[..., None] * A[c])[on]
    return O, D > -1e8


def way(p):   # which way the hair lies at each place (mm from the ball's middle)
    d = nz(p); S, K = nz(np.array(WHORL['S'])), nz(np.array(WHORL['K'])); a, b = d - K, d - S; return nz(-a / (a * a).sum(1)[:, None] + b / (b * b).sum(1)[:, None])


# ---- the tile
def tile(n=1024, out=512, seed=3, mm=44.):
    rg = np.random.default_rng(seed); s = n/mm; tone = np.full((n, n), .30); rank = np.ones((n, n)); slant = np.full((n, n), .5)
    def stroke(x, y, a, l, w, c, fn):   # fn(u, x_, cover, ix, iy)
        ca, sa = np.cos(a), np.sin(a); r = l*.5+abs(c)+w*2+2; mx, my = x+sa*l*.5, y+ca*l*.5; rx = abs(sa)*l*.5+abs(c)+w*2+2; ry = abs(ca)*l*.5+w*2+2
        X, Y = np.meshgrid(np.arange(int(mx-rx), int(mx+rx)+1), np.arange(int(my-ry), int(my+ry)+1)); dx, dy = X+.5-x, Y+.5-y; u = (dx*sa+dy*ca)/l; v = dx*ca-dy*sa-c*u*u
        half = w*np.sqrt(np.clip(1-np.clip((u-.35)/.65, 0, 1)**1.6, 0, 1))*np.clip(u/.06, 0, 1); cov = np.clip(half-abs(v)+.5, 0, 1)*np.clip(half/.5, 0, 1)*(u > 0)*(u < 1); k = cov > .003
        if k.any(): fn(u[k], (v/np.maximum(half, .5))[k], cov[k], X[k] % n, Y[k] % n)
    # from the full coat below to the few single ones on top. A tuft: a dozen hairs or so that lean together at their tips, one tone
    order = []; tufts = 1250
    for i in range(tufts): order.append(1-(i+rg.uniform(0, 1))/tufts)
    for R in order:
        x, y = rg.uniform(0, n, 2); a = rg.normal(0, .15); L = rg.uniform(7.5, 12.5)*s; wd = rg.uniform(.35, 1.1)*s; own = rg.normal(0, 1); m = int(4+10*rg.uniform(0, 1)*(wd/s)+4*R) if R > .52 else rg.integers(1, 4); wd = wd if R > .52 else rg.uniform(.8, 2.4)*s; bend = rg.normal(0, .9)*s; tl = rg.normal(0, .25)
        if R > .12:   # (what lies under a tuft lies in its shade)
            def sh(u, x_, c, i, j): f = 1-.34*c*np.clip(1-abs(x_), 0, 1)**.7*np.clip(u*4, 0, 1); tone[j, i] *= f
            stroke(x+.25*s, y-.1*s, a, L*1.02, wd*1.5, bend, sh)
        for _ in range(m):
            o = rg.uniform(-1, 1); q = rg.normal(0, 1); x0 = x+o*wd; l = L*rg.uniform(.62, 1.08); aa = a-o*wd*.55/L+rg.normal(0, .035); w = rg.uniform(.055, .095)*s; tn = np.clip(.52+.13*own+.12*q, .08, .95); rk = np.clip(R+rg.normal(0, .07), 0.01, .99); sl = .5+.30*o+tl*.5+rg.normal(0, .12)
            def hair(u, x_, c, i, j):
                t = tn*(.52+.62*np.clip(u/.75, 0, 1)**.8)*(1-.18*x_*x_); tone[j, i] = tone[j, i]*(1-c)+t*c; slant[j, i] = slant[j, i]*(1-c)+np.clip(sl+.10*x_, 0, 1)*c; r = np.clip(rk+.22*np.clip((u-.45)/.55, 0, 1)**2, 0, 1); rank[j, i] = np.minimum(rank[j, i], rank[j, i]*(1-c)+r*c)
            stroke(x0, y+rg.uniform(-.1, .15)*L, aa, l, w, bend*rg.uniform(.6, 1.3)*(l/L)**2, hair)
    d = lambda a: a.reshape(out, n//out, out, n//out).mean((1, 3)); tone, rank, slant = d(tone), d(rank), d(slant)
    e = (np.argsort(np.argsort(rank.ravel()))+.5)/rank.size; rank = e.reshape(rank.shape)   # (the rank evened out: at a fullness of a third a third of the skin is hidden)
    tone = np.clip((tone-tone.mean())/tone.std()*.17+.5, 0, 1); return np.round(np.stack([tone, rank, np.clip(slant, 0, 1)], 2)*255).astype(np.uint8)


# ---- the two heads
MIDS=dict(w=8.6,m=-6.2)   # (as SETS.shell.faces.<k>.mid: a face's middle, mm beside the middle of the head's ball)
# his hairline: degrees round from the front (about an upright line through the head's middle), millimetres over the brows' middle. Forehead, temple, sideburn, over the ear, behind it, the nape
LINE=[(0,30),(12,30.5),(22,32.5),(30,32.5),(35.5,28),(39.5,20),(43.5,10.5),(48.5,2.5),(53.5,-5),(57,-14),(60,-25),(61,-40),(61.5,-58),(63.5,-62.5),(75,-62),(77.5,-56),(79.5,-44),(82,-35.5),(88,-30.5),(94,-32.5),(98,-39),(100.5,-49),(101.8,-62),(103,-78),(106,-93),(114,-105),(130,-113),(150,-118),(180,-120)]
def wave(p,rg,mm,n=7):   # an even unrest, one wave in about so many millimetres
    return sum(np.sin(p@(nz(rg.normal(0,1,3))*2*np.pi/(mm*rg.uniform(.75,1.35)))+rg.uniform(0,6.28)) for _ in range(n))/(n/2)**.5
def brows(k,f):   # where the brows' own hair is: this file leaves it alone
    x=abs(f[:,0]); return (f[:,2]>42)&(f[:,1]<0)&(x<62) if k=='m' else (x<57)&(f[:,2]>30)&(f[:,1]<np.interp(x,[0,40,57],[-8,-8,-17]))
def ears(f,lo=-100,hi=-28):   # his ears' own dots: they stand off the head beside them
    from scipy.ndimage import percentile_filter; az=np.degrees(np.arctan2(abs(f[:,0]),f[:,2]+5)); r=np.hypot(f[:,0],f[:,2]+5); m=np.zeros(len(f),bool); y=f[:,1]; b=(az>64)&(az<114)&(y>lo-8)&(y<hi+8)
    for s in (-1,1):
        i=np.where(b&(np.sign(f[:,0])==s))[0]; g=np.floor(np.c_[az[i]*1.35,y[i]]/2).astype(int); g-=g.min(0); M=np.full(g.max(0)+1,999.); np.minimum.at(M,(g[:,0],g[:,1]),r[i]); M=np.where(M>900,np.median(M[M<900]),M); m[i]=r[i]>G(percentile_filter(M,25,(13,13)),2.)[g[:,0],g[:,1]]+2.6
    return m&(az>np.interp(y,[-60,-48],[79.5,77]))&(az<106)&(y>lo)&(y<hi)
def head(B,k):
    P,N,uv,I=B.mesh(k); X=B.H['meta'][k]; c=np.array(X['balls']['head'][0][:3]); R=np.array(X['axes']).reshape(3,3); q=(P-c)@R.T*1000; f=q-[MIDS[k],0,0]; T=I[(np.linalg.norm(q,axis=1)<165)[I].all(1)]; T=T[f[T][:,:,1].mean(1)>-155]; W=2048
    use=np.unique(T); t=cKDTree(q[use]); w_,j=t.query(q[use],k=160); w_=np.exp(-.5*(w_/9.)**2); base=np.zeros_like(N); base[use]=nz((w_[...,None]*N[use][j]).sum(1)); w_,j=t.query(q[use],k=700); w_=np.exp(-.5*(w_/19.)**2); wide=base.copy(); wide[use]=nz((w_[...,None]*N[use][j]).sum(1)); O,on=drawn(uv*W,np.c_[f,N,base,wide].astype(np.float32),T,(W,W)); ys,xs=np.where(on); o=O[ys,xs].astype(float)
    return dict(R=R,T=T,uv=uv,N=N,on=on,ys=ys,xs=xs,f=o[:,:3],n0=nz(o[:,3:6]),n1=nz(o[:,6:9]),n2=nz(o[:,9:12]))
def edge(k,h,old,rg):   # how far behind the hairline each dot lies, mm over the skin; and the ears
    f=h['f']; az=np.degrees(np.arctan2(abs(f[:,0]),f[:,2]+5)); y=f[:,1]
    if k=='m':
        L=np.array(LINE,float); from scipy.interpolate import PchipInterpolator as PI; s=np.r_[0,np.cumsum(np.hypot(np.diff(L[:,0])*1.2,np.diff(L[:,1])))]; z=np.linspace(0,s[-1],700); l=np.c_[PI(s,L[:,0])(z),PI(s,L[:,1])(z)]; l=np.r_[l,[[180.1,l[-1,1]],[180.1,300],[-.1,300],[-.1,L[0,1]]]]; up=np.zeros(len(f),bool); ear=ears(f)
        for (x0,y0),(x1,y1) in zip(l,np.roll(l,-1,0)):
            if y0!=y1: up^=((y0>y)!=(y1>y))&(az<(x1-x0)*(y-y0)/(y1-y0)+x0)
    else:
        brow=brows(k,f); ear=(old<.30)&(az>83)&(az<107)&(y>-99)&(y<-40); up=(old>.30)&~brow
    t=cKDTree(f[ear]); e=np.full(len(f),99.); b=(az>60)&(az<118)&(y>-115)&(y<-15); e[b]=t.query(f[b],distance_upper_bound=20)[0].clip(0,20); free=~ear
    if k=='m': up&=e>3.0
    else:   # (every corner of her line rounded, the temple's point most)
        i=np.where(free)[0]; w_=6+8*np.exp(-((az-50)/14)**2-((y+22)/14)**2); g=rg.permutation(i)[:60000]; t=cKDTree(f[g]); fa=cKDTree(f[free&~up]).query(f,distance_upper_bound=26)[0]; fb=cKDTree(f[free&up]).query(f,distance_upper_bound=26)[0]; on=np.where(free&(np.maximum(fa,fb)<24))[0]; D,j=t.query(f[on],k=900); W_=np.exp(-.5*(D/w_[on,None])**2); v=(W_*up[g][j]).sum(1)/W_.sum(1); keep=(az[on]>108)|(e[on]<7); up[on]=np.where(keep,up[on],v>.5)
    up&=free
    a=cKDTree(f[up]); b=cKDTree(f[free&~up]); far=np.where(up,b.query(f,distance_upper_bound=40)[0].clip(0,40),-a.query(f,distance_upper_bound=40)[0].clip(0,40)); far[ear]=-40; return far,ear,e
def full(far,f,rg,inn,out,uneven=1.):   # how full of hair: single hairs before the line, the whole coat a finger's nail behind it
    d=far+uneven*(1.1*wave(f,rg,17)+.8*wave(f,rg,5.)); return np.clip((d+out)/(inn+out),0,1)**1.5*(far>-out-3)
def his(B,seed=5,top=.48):
    k='m'; rg=np.random.default_rng(seed); h=head(B,k); f,n0,n1,R=h['f'],h['n0'],h['n1'],h['R']; ys,xs=h['ys'],h['xs']; W=2048; cl=B.pic(k+'_cloth').copy(); pic=B.pic(k).copy(); old=cl[np.clip(ys//2,0,1023),np.clip(xs//2,0,1023),2]/255.
    far,ear,e=edge(k,h,old,rg); y,z=f[:,1],f[:,2]; az=np.degrees(np.arctan2(abs(f[:,0]),z+5)); lip=(sm(20,28,y)*sm(56,44,y)*sm(60,72,z))[:,None]; top_=(sm(18,45,y)*sm(-2,8,far))[:,None]; nf=nz(n1*(1-top_)+h['n2']*top_)@R.T; nf=nz(nf*(1-.62*lip)+.62*lip*nz((f+[MIDS[k],0,0])*[1,.55,1]))
    short=sm(46,6,y)*sm(70,40,z); nape=sm(-34,-88,y)*sm(20,-25,z); front=sm(46,32,az)*(y>10); burn=sm(-22,-34,y)*sm(84,78,az)
    by=sm(15,6,e)*(1-nape); dens=full(far,f,rg,8+22*nape-3*burn-2.5*by,6+1.0*front+2*nape-3*burn-2.5*by,.8+.7*nape-.35*burn-.3*by)*(1-.10*nape)
    # the locks: on top they lie over one another, at the sides they are only a breath of tone
    got=[]; grid={}; cand=rg.permutation(np.where(far>1)[0]); room=3.6-1.2*short[cand]; p=f
    for i,g in zip(cand,room):
        c=tuple((p[i]//4).astype(int)); ok=True
        for dx in (-1,0,1):
            for dy in (-1,0,1):
                for dz in (-1,0,1):
                    for j in grid.get((c[0]+dx,c[1]+dy,c[2]+dz),()):
                        d=p[i]-p[j]
                        if d@d<g*g: ok=False; break
                    if not ok: break
                if not ok: break
            if not ok: break
        if ok: grid.setdefault(c,[]).append(i); got.append(i)
    F=way(p); tp=cKDTree(p); eps=.3; t1=nz(F-nf*(F*nf).sum(1)[:,None]); t2=np.cross(nf,t1); H=np.zeros((3,len(p))); tone=np.zeros(len(p)); big=wave(p,rg,60,4)
    for i in got:
        S=short[i]; n=nf[i]; turn=rg.normal(0,.26-.12*S)+.16*big[i]; a=t1[i]*np.cos(turn)+t2[i]*np.sin(turn); b=np.cross(n,a); l=(19-8*S)*rg.uniform(.7,1.35); w=(2.9-1.0*S)*rg.uniform(.65,1.4); near=sm(0,16,far[i]); hh=(1.15-.75*S)*top*rg.uniform(.7,1.3)*(.25+.75*near); sit=rg.uniform(0,.5)*hh; bend=rg.normal(0,.25); own=rg.uniform(0,1); tilt=rg.uniform(-.35,.35)
        J=np.array(tp.query_ball_point(p[i]+a*l*.4,l*.75+w)); r=p[J]-p[i]; J=J[abs(r@n)<9]
        if not len(J): continue
        for m,o in enumerate((None,t1,t2)):
            r=p[J]-p[i]+(0 if o is None else eps*o[J]); u=(r@a)/l; v=r@b-bend*l*.25*np.clip(u,0,2)**2; qq=(u+.2)/1.2; half=w*np.sqrt(np.clip(1-np.clip((qq-.40)/.60,0,1)**1.5,0,1))*np.clip(qq/.2,0,1); k_=(qq>0)&(qq<1)&(abs(v)<half)
            if not k_.any(): continue
            x=v[k_]/half[k_]; g=qq[k_]; bump=1-abs(x)**2; y_=sit+hh*bump*(.30+.70*g)*(1+tilt*x)*sm(1.,.72,g); i_=J[k_]; win=y_>H[m,i_]; H[m,i_[win]]=y_[win]
            if m==0: tone[i_[win]]=((.25+.75*own)*(.55+.45*g**.8))[win]
    none=H[0]<=0; tone[none]=.45; H*=sm(0,.5,dens); nw=nz(nf-((H[1]-H[0])/eps)[:,None]*t1-((H[2]-H[0])/eps)[:,None]*t2)
    pad=np.zeros((W,W)); wt=np.zeros((W,W)); pad[ys,xs]=H[0]; wt[ys,xs]=1; lo=(G(pad,4)/np.maximum(G(wt,4),1e-3))[ys,xs]; ao=np.clip(1+(H[0]-lo)*.5,.66,1.10); pad[ys,xs]=tone; tone=(G(pad,1.2)/np.maximum(G(wt,1.2),1e-3))[ys,xs]
    tone=np.clip(.50+(tone-.45)*(.95-.25*short)+.10*wave(p,rg,15)*(.6+.4*short)+(ao-1)*.5+.14*(1-sm(2,14,far)),.06,1)   # (near the edge paler: there one sees the roots of few)
    pad[ys,xs]=H[0]; return into(pic,cl,h,far,ear,e,dens,tone,nw@R,ao,old,k,rg)
def into(pic,cl,h,far,ear,e,dens,tone,nw,ao,old,k,rg,mixed=None):
    W=2048; ys,xs,f,n0,on=h['ys'],h['xs'],h['f'],h['n0'],h['on']; brow=brows(k,f); wt=np.zeros((W,W)); wt[ys,xs]=1; was=np.zeros((W,W)); was[ys,xs]=old*~brow; was=(G(was,7)/np.maximum(G(wt,7),1e-3))[ys,xs]
    mix=np.maximum(sm(.01,.12,was),sm(-9,-6,far))*~brow*sm(.4,3,e) if mixed is None else mixed*~brow; D=nw-n0; E=np.sign(D)*np.sqrt(np.clip(abs(D),0,1))*.5+.5; a=pic[ys,xs].astype(float)/255; take=sm(0,.5,dens); sky=np.maximum(a[:,3],.80*np.maximum(take,sm(.05,.3,was)*~ear)); opn=np.clip(sky*(1-take+take*ao),0,1); m_=mix[:,None]; a[:,:3]=a[:,:3]*(1-m_)+E*m_; a[:,3]=a[:,3]*(1-mix)+opn*mix
    # the blue: up to .56 how full, from there on how dark
    solid=sm(.86,1.,dens); blue=(.56*dens)*(1-solid)+(.57+.43*(1-tone))*solid; blue=np.where(brow,old,np.where(ear,0,blue))
    full_=np.zeros((W,W,4),np.float32); full_[:]=pic/255.; full_[ys,xs]=a; bl=np.zeros((W,W),np.float32); bl[ys,xs]=blue; gap,(gi,gj)=edt(~on,return_indices=True); ed=(gap>0)&(gap<5); full_[ed]=full_[gi[ed],gj[ed]]; bl[ed]=bl[gi[ed],gj[ed]]; on2=on|ed
    b2=(bl*on2).reshape(W//2,2,W//2,2).sum((1,3))/np.maximum(on2.reshape(W//2,2,W//2,2).sum((1,3)),1); t2=on2.reshape(W//2,2,W//2,2).any((1,3)); cl[t2,2]=np.round(np.clip(b2[t2],0,1)*255).astype(np.uint8); return np.round(np.clip(full_,0,1)*255).astype(np.uint8),cl
def hers(B,seed=8):   # her form and her combing stay; only the edge is another
    k='w'; rg=np.random.default_rng(seed); h=head(B,k); f,n0,R=h['f'],h['n0'],h['R']; ys,xs=h['ys'],h['xs']; W=2048; cl=B.pic(k+'_cloth').copy(); pic=B.pic(k).copy(); old=cl[np.clip(ys//2,0,1023),np.clip(xs//2,0,1023),2]/255.
    far,ear,e=edge(k,h,old,rg); y,z=f[:,1],f[:,2]; az=np.degrees(np.arctan2(abs(f[:,0]),z+5)); face=sm(100,86,az); nape=sm(104,116,az)*sm(-88,-100,y); dens=full(far,f,rg,8+2*face+5*nape,5.5+1.5*face+2*nape,.9-.35*sm(40,25,az))*(1-.38*sm(5,0,e)*face)
    a=pic[ys,xs].astype(float)/255; e_=a[:,:3]*2-1; nn=nz(n0+e_*abs(e_)); near=sm(7,1,far)*sm(-9,-5,far)*sm(4,9,e)*face; nw=nz(nn*(1-near[:,None])+h['n1']*near[:,None]); dk=np.clip((old-.57)/.43,0,1); pale=.65*np.maximum(sm(16,2,far),sm(9,1,e)); tone=np.where(old>.6,1-dk,.55)*(1-pale)+.60*pale; pic[ys,xs,3]=np.maximum(pic[ys,xs,3],255*.84*np.maximum(sm(12,4,abs(far))*sm(1,4,e),.9*sm(7,1,e)*(far>0))*~ear)
    neck=sm(-55,-45,z)*sm(-8,-18,z)*sm(-112,-118,y)*sm(-156,-148,y)*(abs(f[:,0])>25)*sm(-3,-7,far); nw=nz(nw*(1-neck[:,None])+h['n1']*neck[:,None])   # (a crease under the hair at the side of her neck, sharp as a scratch)
    return into(pic,cl,h,far,ear,e,dens,tone,nw,np.ones(len(far)),old,k,rg,np.maximum(neck,np.where(ear,0,np.maximum(near,sm(.05,.2,old)*(far<12)*(e>3)))))

def tufts(B,k,cl,room,seed=11):   # on which corners of the skin the fringe's cards stand (sets/shell.js, TUFTS): evenly strewn where there is hair
    P,N,uv,I=B.mesh(k); X=B.H['meta'][k]; c=np.array(X['balls']['head'][0][:3]); R=np.array(X['axes']).reshape(3,3); f=(P-c)@R.T*1000-[MIDS[k],0,0]; n=len(cl); b=cl[np.clip((uv[:,1]*n).astype(int),0,n-1),np.clip((uv[:,0]*n).astype(int),0,n-1)]/255.; az=np.degrees(np.arctan2(abs(f[:,0]),f[:,2]+5)); by=(f[:,1]>-108)&(f[:,1]<-22)&(az<112)&(az>(55 if k=='w' else 70)); on=np.where((np.linalg.norm(f,axis=1)<160)&(b[:,2]>.55)&(b[:,0]<.3)&~brows(k,f)&(f[:,1]>-125)&~by)[0]   # (none by the ears: they would lie across them)
    if k=='w': on=on[np.linalg.norm(f[on]-[0,-75,-95],axis=1)>46]   # (not on the knot: it has locks of its own)
    on=np.random.default_rng(seed).permutation(on); got=[]; q=np.zeros((len(on),3))
    for i in on:
        if not got or ((q[:len(got)]-f[i])**2).sum(1).min()>room*room: q[len(got)]=f[i]; got.append(i)
    print(k,'cards of the fringe',len(got)); return np.array(got,np.uint16)


def lit(B,k,cl,wide=13.):   # what the corners see of the key light, evened over the hair: its edge lay over the locks as sharp as over stone, a dark clump behind his forehead; hair lets light through
    P,N,uv,I=B.mesh(k); X=B.H['meta'][k]; A=B.H['meshes'][k][0]['arrays']; c=np.array(X['balls']['head'][0][:3]); R=np.array(X['axes']).reshape(3,3); f=(P-c)@R.T*1000-[MIDS[k],0,0]; n=len(cl); b=cl[np.clip((uv[:,1]*n).astype(int),0,n-1),np.clip((uv[:,0]*n).astype(int),0,n-1)]/255.
    w=sm(.10,.50,b[:,2])*(b[:,0]<.3)*~brows(k,f)*(np.linalg.norm(f,axis=1)<165); i=np.where(w>0)[0]; t=cKDTree(f[i]); D,j=t.query(f[i],k=220); G_=np.exp(-.5*(D/wide)**2)*w[i][j]*np.clip((N[i][:,None]*N[i][j]).sum(2),0,1)
    for q in ('aCol','aKind'):
        o,m=B.base+A[q][0],A[q][1]; a=np.frombuffer(bytes(B.d[o:o+m]),np.uint8).reshape(-1,4).astype(float); e=(G_[...,None]*a[i][j]).sum(1)/np.maximum(G_.sum(1),1e-9)[:,None]; a[i]=a[i]*(1-w[i,None])+w[i,None]*(18+.93*e); B.d[o:o+m]=np.round(np.clip(a,0,255)).astype(np.uint8).tobytes()


def put(path=FILE, src=None):
    B = Bin(src or path)
    if B.H['meta'].get('crop') == 2: print('shell_crop: done before'); return
    for k, f in (('m', his), ('w', hers)): pic, cl = f(B); B.put(k, pic, quality=90, exact=True, alpha_quality=86); B.put(k + '_cloth', cl, quality=92); B.add(k + '_tuft', tufts(B, k, cl, dict(m=4.6, w=7.0)[k])); lit(B, k, cl)
    B.put('hair', tile(), quality=84); B.H['meta']['crop'] = 2; B.save(path)
if __name__ == '__main__': put(FILE, sys.argv[sys.argv.index('--from') + 1] if '--from' in sys.argv else None)
