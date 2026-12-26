# The heart's model: from a scan's mesh and a vessel atlas to the numbers that models/heart.mjs packs. What is measured and what is drawn: src/notes/heart.md.
#   node tools/forms/python.mjs --setup --with scikit-fmm,xatlas      (tools/forms/README.md, "Setup"; with pyvista, which is not in it, pictures of the steps between)
#   HEART_WORK=<empty folder outside the repository, 3 GB> HEART_RODERO=<05.vtk> HEART_BODY=<BodyParts3D folder> node tools/forms/python.mjs packages/muscle/src/models/heart.py [from stage] [to stage]
#   HEART_OUT=$HEART_WORK/out node packages/muscle/src/models/heart.mjs                       about 20 minutes on four processors
# HEART_RODERO: mesh 05 of "Virtual cohort of adult healthy four-chamber meshes" (Rodero et al. 2021), zenodo.org/records/4590294, CC BY 4.0.
# HEART_BODY: BodyParts3D 4.0 (DBCLS, CC BY 4.0): isa_parts_list_e.txt, isa_element_parts.txt, partof_element_parts.txt, bp3d-isa/ and bp3d-partof/ (the .obj files).
# The stages are kept in this one file, each under its own line "#======== <name>: <what>"; it writes them to $HEART_WORK/stages and runs them one after another, each in
# a Python of its own (they hand their results on as files in $HEART_WORK). `heart.py --list` names them; a stage's name alone runs from there to the end.
import os, re, subprocess, sys, time
HERE = os.path.abspath(__file__); parts = re.split(r'^#={8} (\w+): (.*)$', open(HERE, encoding='utf8').read(), flags=re.M)[1:]
stages = [(parts[i], parts[i + 1], parts[i + 2].lstrip('\n')) for i in range(0, len(parts), 3)]; LIB = ('lib1', 'noise', 'view', 'bp', 'sculpt', 'sculpt_caps', 'net', 's13', 'light', 'paint')
if __name__ == '__main__':
    run = [s for s in stages if s[0] not in LIB]
    if '--list' in sys.argv: print('\n'.join(f'{n:12}{w}' for n, w, _ in stages)); sys.exit()
    names = [s[0] for s in run]; a = names.index(sys.argv[1]) if len(sys.argv) > 1 else 0; b = names.index(sys.argv[2]) + 1 if len(sys.argv) > 2 else len(run)
    work = os.path.abspath(os.environ['HEART_WORK']); there = work + '/stages'; os.makedirs(there + '/pics', exist_ok=True)
    for n, _, text in stages: open(f'{there}/{n}.py', 'w', encoding='utf8').write(text)
    env = dict(os.environ, HEART_WORK=work, HEART_RODERO=os.path.abspath(os.environ.get('HEART_RODERO', '')), HEART_BODY=os.path.abspath(os.environ.get('HEART_BODY', '')))
    for n, w, _ in run[a:b]:
        t = time.time(); print(f'== {n}: {w}', flush=True)
        if subprocess.run([sys.executable, f'{n}.py'] + (['save'] if n == 's11' else []), cwd=there, env=env).returncode: sys.exit(f'{n} failed')
        print(f'   {time.time() - t:.0f} s', flush=True)
    sys.exit()
#======== lib1: the heart's own frame; tetrahedra to a grid of half a millimetre
import numpy as np, numba as nb, os
from scipy import ndimage as nd
W=os.environ['HEART_WORK']+'/'
h=.5; LO=np.array([-60.,-54.,-14.]); DIM=np.array([302,340,346])   # voxel centres LO+i*h
apex=np.array([100.22562719,10.55220922,12.06273487]); 
def frame():
    d=np.load(W+'m05.npz');P=d['P'].astype(float);T=d['T'];lab=d['lab']
    cen=P[T].mean(1); mv=cen[lab==7].mean(0); lv=np.unique(T[lab==1]); q=P[lv]-mv; far=np.argsort(np.linalg.norm(q,axis=1))[-300:]; apex=P[lv][far].mean(0)
    ez=mv-apex; L=np.linalg.norm(ez); ez/=L; tv=cen[lab==8].mean(0); ex=tv-mv; ex-=ez*(ex@ez); ex/=np.linalg.norm(ex); ey=np.cross(ez,ex); B=np.stack([ex,ey,ez])
    return d,(P-apex)@B.T,T,lab,B,apex,L
@nb.njit(cache=True)
def raster(Q,T,lab,LO,h,nx,ny,nz):
    g=np.zeros((nx,ny,nz),np.uint8); tid=np.full((nx,ny,nz),-1,np.int32)
    for t in range(T.shape[0]):
        a=Q[T[t,0]];b=Q[T[t,1]];c=Q[T[t,2]];d=Q[T[t,3]]
        lo=[0,0,0];hi=[0,0,0]
        for k in range(3):
            lo[k]=int(np.ceil((min(a[k],b[k],c[k],d[k])-LO[k])/h-1e-6)); hi[k]=int(np.floor((max(a[k],b[k],c[k],d[k])-LO[k])/h+1e-6))
        m=np.empty((3,3))
        for k in range(3): m[k,0]=b[k]-a[k]; m[k,1]=c[k]-a[k]; m[k,2]=d[k]-a[k]
        det=m[0,0]*(m[1,1]*m[2,2]-m[1,2]*m[2,1])-m[0,1]*(m[1,0]*m[2,2]-m[1,2]*m[2,0])+m[0,2]*(m[1,0]*m[2,1]-m[1,1]*m[2,0])
        if abs(det)<1e-12: continue
        for i in range(max(lo[0],0),min(hi[0],nx-1)+1):
            for j in range(max(lo[1],0),min(hi[1],ny-1)+1):
                for k in range(max(lo[2],0),min(hi[2],nz-1)+1):
                    px=LO[0]+i*h-a[0];py=LO[1]+j*h-a[1];pz=LO[2]+k*h-a[2]
                    u=(px*(m[1,1]*m[2,2]-m[1,2]*m[2,1])-m[0,1]*(py*m[2,2]-m[1,2]*pz)+m[0,2]*(py*m[2,1]-m[1,1]*pz))/det
                    v=(m[0,0]*(py*m[2,2]-m[1,2]*pz)-px*(m[1,0]*m[2,2]-m[1,2]*m[2,0])+m[0,2]*(m[1,0]*pz-py*m[2,0]))/det
                    w=(m[0,0]*(m[1,1]*pz-py*m[2,1])-m[0,1]*(m[1,0]*pz-py*m[2,0])+px*(m[1,0]*m[2,1]-m[1,1]*m[2,0]))/det
                    if u>=-1e-4 and v>=-1e-4 and w>=-1e-4 and u+v+w<=1.0001: g[i,j,k]=lab[t]; tid[i,j,k]=t
    return g,tid
#======== noise: noises
# value noise and cells, over many points at once (numba), always the same for the same seed
import numpy as np, numba as nb
@nb.njit(cache=True,fastmath=True)
def _h(i,j,k,s):
    n=np.uint32(i*73856093)^np.uint32(j*19349663)^np.uint32(k*83492791)^np.uint32(s*2654435761); n^=n>>np.uint32(13); n=np.uint32(n*np.uint32(1274126177)); n^=n>>np.uint32(16); n=np.uint32(n*np.uint32(2246822519)); n^=n>>np.uint32(13); return n
@nb.njit(parallel=True,cache=True,fastmath=True)
def grad(P,s=0):
    n=P.shape[0]; o=np.empty(n,np.float32)
    for q in nb.prange(n):
        x,y,z=P[q,0],P[q,1],P[q,2]; i,j,k=int(np.floor(x)),int(np.floor(y)),int(np.floor(z)); u,v,w=x-i,y-j,z-k; a=0.
        fu=u*u*u*(u*(u*6-15)+10); fv=v*v*v*(v*(v*6-15)+10); fw=w*w*w*(w*(w*6-15)+10)
        for c in range(8):
            di,dj,dk=c&1,(c>>1)&1,(c>>2)&1; h=_h(i+di,j+dj,k+dk,s); e=h&np.uint32(15); X,Y,Z=u-di,v-dj,w-dk
            p=X if e<8 else Y; r=Y if e<4 else (X if e==12 or e==14 else Z); g=(p if (e&1)==0 else -p)+(r if (e&2)==0 else -r)
            a+=g*(fu if di else 1-fu)*(fv if dj else 1-fv)*(fw if dk else 1-fw)
        o[q]=a
    return o            # about -1 to 1
@nb.njit(parallel=True,cache=True,fastmath=True)
def cells(P,s=0,jit=.85):
    n=P.shape[0]; o=np.empty((n,3),np.float32)      # nearest, second, the nearest one's own chance
    for q in nb.prange(n):
        x,y,z=P[q,0],P[q,1],P[q,2]; i,j,k=int(np.floor(x)),int(np.floor(y)),int(np.floor(z)); a=9.;b=9.;m=0.
        for di in range(-1,2):
            for dj in range(-1,2):
                for dk in range(-1,2):
                    h=_h(i+di,j+dj,k+dk,s); X=i+di+.5+jit*((h&np.uint32(1023))/1023.-.5)-x; Y=j+dj+.5+jit*(((h>>np.uint32(10))&np.uint32(1023))/1023.-.5)-y; Z=k+dk+.5+jit*(((h>>np.uint32(20))&np.uint32(1023))/1023.-.5)-z
                    d=X*X+Y*Y+Z*Z
                    if d<a: b=a;a=d;m=((h>>np.uint32(5))&np.uint32(1023))/1023.
                    elif d<b: b=d
        o[q,0]=np.sqrt(a);o[q,1]=np.sqrt(b);o[q,2]=m
    return o
def fbm(P,s=0,oct=4,gain=.5): 
    o=0;a=1;t=0
    for i in range(oct): o=o+a*grad(P*2.03**i+i*17.3,s+i); t+=a; a*=gain
    return o/t
#======== view: pictures of the steps between
# (pictures of the steps between: taken when pyvista is there, left out when it is not)
import numpy as np
try: import pyvista as pv
except ImportError: pv=None
from PIL import Image
if pv: pv.OFF_SCREEN=True
if pv: import vtk; vtk.vtkObject.GlobalWarningDisplayOff()
# to body frame: x left (viewer's right), y up, z to the front (viewer)
def body(P,B): 
    q=P@B; return np.stack([q[:,0],q[:,2],-q[:,1]],1)
def pm(P,F): return None if pv is None else pv.PolyData(P,np.c_[np.full(len(F),3),F].astype(np.int64))
def shot(meshes,views,out,size=(480,480),cols=4,zoom=1.0,bg='#101418',center=None,par=95):
    if pv is None: return
    ims=[]
    for v in views:
        p=pv.Plotter(off_screen=True,window_size=size); p.set_background(bg)
        for m,kw in meshes: p.add_mesh(m,**kw)
        az,el=np.radians(v[0]),np.radians(v[1]); d=np.array([np.sin(az)*np.cos(el),np.sin(el),np.cos(az)*np.cos(el)])
        c=np.array(center if center is not None else p.center)
        if len(v)>2: c=np.array(v[2:5]); z=v[5]
        else: z=par
        p.camera.position=tuple(c+d*500); p.camera.focal_point=tuple(c); p.camera.up=(0,1,0); p.camera.parallel_projection=True; p.camera.parallel_scale=z; p.reset_camera_clipping_range()
        ims.append(p.screenshot(return_img=True)); p.close()
    r=(len(ims)+cols-1)//cols; W=size[0]*min(cols,len(ims)); S=np.zeros((r*size[1],W,3),np.uint8)
    for i,im in enumerate(ims): y,x=divmod(i,cols); S[y*size[1]:(y+1)*size[1],x*size[0]:(x+1)*size[0]]=im
    Image.fromarray(S).save(out,quality=88)
#======== bp: BodyParts3D, read
import glob,re,os,numpy as np
from view import *
D=os.environ['HEART_BODY']+'/'
names={}
for l in open(D+'isa_parts_list_e.txt',encoding='utf8'):
    a=l.rstrip('\n').split('\t'); names[a[0]]=a[1:] 
els={}
for f in ('isa_element_parts.txt','partof_element_parts.txt'):
    for l in open(D+f,encoding='utf8'):
        a=l.rstrip('\n').split('\t')
        if len(a)>=3: els.setdefault(a[1].strip().lower(),set()).add(a[2].strip())
files={}
for d in ('bp3d-isa','bp3d-partof'):
    for f in glob.glob(D+d+'/**/*.obj',recursive=True): files[f.split('/')[-1][:-4]]=f
def load(name):
    out=[]
    for e in sorted(els.get(name,())):
        if e in files:
            V=[];F=[]
            for l in open(files[e]):
                if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
                elif l.startswith('f '): 
                    q=[int(x.split('/')[0])-1 for x in l.split()[1:]]; F+= [[q[0],q[i],q[i+1]] for i in range(1,len(q)-1)]
            out.append((e,np.array(V),np.array(F)))
    return out
if __name__=='__main__':
    print(len(files)); M=[]
    for n,c in (('left coronary artery','#d03020'),('right coronary artery','#ff7040'),('coronary sinus tree','#4060c0'),('middle cardiac vein','#4060c0'),('great cardiac vein','#4060c0'),('small cardiac vein','#40a0f0'),('anterior cardiac venous tree','#40a0f0'),('right ventricle','#7a4040'),('left ventricle','#9a5040'),('wall of left atrium','#a08060'),('wall of right atrium','#8080a0'),('ascending aorta','#d0b090'),('arch of aorta','#d0b090'),('pulmonary trunk','#90b0d0'),('superior vena cava','#8090c0'),('cavity of right atrium','#8080a0')):
        L=load(n); print(n,len(L),[len(x[2]) for x in L][:6])
        for e,V,F in L:
            P=np.stack([V[:,0],V[:,2],-V[:,1]],1); M.append((pm(P,F),dict(color=c,smooth_shading=True)))
    shot(M,[(0,0),(35,5),(90,0),(180,0),(270,0),(0,60),(0,-60),(-40,10)],'pics/bp.jpg',par=75)
#======== sculpt: distances, soft joins, brushes
from lib1 import *; from noise import *; from scipy.spatial import cKDTree; import time, skfmm, sys
t0=time.time(); say=lambda *a: print(f'{time.time()-t0:6.1f}s',*a,flush=True)
Z=np.load(W+'lab.npz'); g=Z['g']; B=Z['B']; L=float(Z['L']); DIM=np.array(g.shape)
toH=lambda b: np.stack([np.atleast_2d(b)[:,0],-np.atleast_2d(b)[:,2],np.atleast_2d(b)[:,1]],1)@B.T    # chest frame (x to its left, y up, z forward) -> heart frame
def sdf(mask,s=2.,band=14):     # a smooth distance (mm, inside below 0) from a filled block of voxels
    f=nd.gaussian_filter(mask.astype(np.float32),s); f=.5-f; return np.asarray(skfmm.distance(np.ma.MaskedArray(f,False) if False else f,dx=h,narrow=band).filled(99.) if band else skfmm.distance(f,dx=h),np.float32)
def fixfar(d,mask): d=np.where(d>98,np.where(mask,-14.,14.),d).astype(np.float32); return d
def smin(a,b,k): q=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-q)+a*q-k*q*(1-q)
def box(lo,hi): lo=np.clip(np.floor((np.asarray(lo)-LO)/h).astype(int),0,DIM); hi=np.clip(np.ceil((np.asarray(hi)-LO)/h).astype(int)+1,0,DIM); return tuple(slice(a,b) for a,b in zip(lo,hi))
def pts(sl): return np.stack(np.meshgrid(*[LO[i]+h*np.arange(s.start,s.stop) for i,s in enumerate(sl)],indexing='ij'),-1).astype(np.float32)
@nb.njit(parallel=True,cache=True)
def capsules(P,A,R):            # distance to a chain of round cones (points A, radii R)
    n=P.shape[0]; o=np.empty(n,np.float32)
    for q in nb.prange(n):
        m=1e9
        for i in range(A.shape[0]-1):
            ax,ay,az=A[i]; bx,by,bz=A[i+1]-A[i]; px,py,pz=P[q,0]-ax,P[q,1]-ay,P[q,2]-az; l=bx*bx+by*by+bz*bz+1e-9; t=min(1.,max(0.,(px*bx+py*by+pz*bz)/l)); dx,dy,dz=px-t*bx,py-t*by,pz-t*bz
            d=np.sqrt(dx*dx+dy*dy+dz*dz)-(R[i]+(R[i+1]-R[i])*t)
            if d<m: m=d
        o[q]=m
    return o
def stroke(D,A,R,k,pad=6,sub=False):   # a chain joined into D (or taken out of it) with a fillet k
    A=np.asarray(A,np.float64);R=np.broadcast_to(np.asarray(R,np.float64),(len(A),)).copy(); sl=box(A.min(0)-R.max()-pad,A.max(0)+R.max()+pad); p=pts(sl); d=capsules(p.reshape(-1,3),A,R).reshape(p.shape[:3]); D[sl]=smin(D[sl],d,k) if not sub else -smin(-D[sl],d,k)
def spline(c,n=60): 
    from scipy.interpolate import splprep,splev; tck,u=splprep(np.asarray(c,float).T,s=0,k=min(3,len(c)-1)); return np.array(splev(np.linspace(0,1,n),tck)).T
#======== sculpt_caps: small round things
import numba as nb, numpy as np
@nb.njit(parallel=True,cache=True)
def capsules(P,A,R):
    n=P.shape[0]; o=np.empty(n,np.float32)
    for q in nb.prange(n):
        m=1e9
        for i in range(A.shape[0]-1):
            ax,ay,az=A[i]; bx,by,bz=A[i+1]-A[i]; px,py,pz=P[q,0]-ax,P[q,1]-ay,P[q,2]-az; l=bx*bx+by*by+bz*bz+1e-9; t=min(1.,max(0.,(px*bx+py*by+pz*bz)/l)); dx,dy,dz=px-t*bx,py-t*by,pz-t*bz; d=np.sqrt(dx*dx+dy*dy+dz*dz)-(R[i]+(R[i+1]-R[i])*t)
            if d<m: m=d
        o[q]=m
    return o
#======== net: the net of the cells of the wall, as numbers
# the net of the wall's cells, as numbers (lengths in thousandths of a millimetre): rows of chains, each a row of short cells. Every now and then two neighbours of a row run together and are one: there a cell's trunk
# meets the next one's, end to end at one disc, and to both sides it forks into two arms, each of which ends at the disc of another cell. So all are branched, and all hang together, as in the wall. Fine vessels wind over them.
# The same net for the piece one can see round (s20) and for the picture of the wall it lies in (s18)
from noise import *; import numpy as np, os
from scipy.linalg import solveh_banded
W=os.environ['HEART_WORK']+'/'
PITCH,DROP=29.,21.; X,Y,Zz=330.,214.,66.; RX,RY=2100.,1500.; ST=4.; xs=np.arange(-RX,RX+1,ST); M=len(xs); JN=int(RY/PITCH)+2; NJ=2*JN+1; ROWS=3; m0=M//2; i0=JN
def ss(x,a,b): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def fb(q,s): return fbm(np.asarray(q,float),int(s),2)
J_=np.arange(-JN,JN+1); rg=np.random.default_rng(21)
def many(row,seed,amp,per,of=7.31): q=np.stack(np.broadcast_arrays(xs[None]/per,(J_[:,None]+500*row)*of+seed,np.float64(0)),-1).reshape(-1,3); return fb(q,seed).reshape(NJ,M)*amp
# where two run together: (row, j: with j+1, where their trunks meet, half as long as they are one to the left and to the right, how far apart they lie there, how soon they part)
EV=[(0,i0,-40.,40.,56.,0.,40.),(0,i0-1,172.,44.,40.,4.,50.),(0,i0+1,158.,34.,46.,3.,44.),(0,i0-1,-214.,46.,52.,2.,52.),(0,i0+1,-176.,44.,40.,5.,46.)]
for r in range(ROWS):
    had=[[e[2] for e in EV if e[0]==r and e[1]==j] for j in range(NJ)]
    for j in range(NJ-1):
        for x in np.arange(-RX+rg.uniform(0,60),RX-40,17.):       # (never three at a time: well away from where one of the two runs together with its other neighbour)
            own_,near_=had[j],(had[j-1] if j else [])+had[j+1]
            if all(abs(x-o)>265 for o in own_) and all(abs(x-o)>158 for o in near_) and rg.random()<.5 and not (r==0 and abs(j+.5-i0)<2 and abs(x)<230): had[j].append(x); EV.append((r,j,x,rg.uniform(26,50),rg.uniform(26,50),max(rg.uniform(-3,8),0),rg.uniform(34,50)))
# how far apart two neighbours want to be, and where they come to lie: near their own places, and as far from one another as that says
cy=np.zeros((ROWS,NJ,M)); cz=cy.copy(); END=np.full((ROWS,NJ,96),1e6); NUC=np.full((ROWS,NJ,96),1e6); TWO=np.zeros((ROWS,NJ,96)); WY=np.zeros((ROWS,NJ,96)); WZ=WY.copy(); TONE=WY.copy(); NC=96
sway=16*np.sin(xs/260+.35)-16*np.sin(.35)+7*np.sin(xs/97+1.)-7*np.sin(1.)
for r in range(ROWS):
    want=np.full((NJ-1,M),PITCH)*(1+.10*many(r,31,1.,90)[:NJ-1])+rg.uniform(-1.5,2.5,(NJ-1,1)); need=[[] for _ in range(NJ)]
    for (r_,j,xm,a,b,d,p) in EV:
        if r_!=r: continue
        g=ss(xs,xm-a-p,xm-a)*(1-ss(xs,xm+b,xm+b+p)); want[j]=want[j]*(1-g)+d*g; need[j].append((xm,a,b)); need[j+1].append((xm,a,b))
    y0=(J_+.5*(r%2))*PITCH; lam=.035
    ab=np.zeros((2,NJ)); ab[1]=lam+2; ab[1,0]=ab[1,-1]=lam+1; ab[0,1:]=-1
    if r==0: ab[1,i0]+=0
    rhs=lam*y0[:,None]+np.zeros((NJ,M)); rhs[1:]+=want; rhs[:-1]-=want
    c=solveh_banded(ab,rhs); 
    for _ in range(3): c[:,1:-1]=.25*c[:,:-2]+.5*c[:,1:-1]+.25*c[:,2:]
    if r==0: c=c-(c[i0]*np.exp(-(xs/240)**2))[None]*np.exp(-((J_)/7.)**2)[:,None]
    cy[r]=c+sway[None]+many(r,12,2.6,70)*(1-np.exp(-(xs/60)**2)*(abs(J_)<2)[:,None])
    h=np.stack([many(r,13,10.,150)[j] for j in range(NJ)]); 
    h=nd_=np.apply_along_axis(lambda v: np.convolve(np.pad(v,1,mode='edge'),[.25,.5,.25],'valid'),0,h)
    for (r_,j,xm,a,b,d,p) in EV:      # (where they are one they lie equally high)
        if r_==r: g=ss(xs,xm-a-p,xm-a)*(1-ss(xs,xm+b,xm+b+p)); m_=.5*(h[j]+h[j+1]); h[j]=h[j]*(1-g)+m_*g; h[j+1]=h[j+1]*(1-g)+m_*g
    z0=-DROP*r+rg.uniform(-2.,2.,NJ)*0; cz[r]=z0[:,None]+h*(1-(np.exp(-(xs/130)**2)*np.exp(-(J_[:,None]/1.2)**2) if r==0 else 0))
    for j in range(NJ):
        fix=sorted(need[j]); e=[f[0] for f in fix]; at={f[0]:f for f in fix}; out=[]
        if not e: e=[-RX+rg.uniform(0,60)]
        if r==0 and j in (i0,i0+1): e=sorted(e+[72. if j==i0 else 79.])          # (our own cell's two arms)
        while e[0]>-RX-30: e.insert(0,e[0]-rg.uniform(72,98))
        while e[-1]<RX+30: e.append(e[-1]+rg.uniform(72,98))
        for p,q in zip(e[:-1],e[1:]):
            out.append(p); k=max(1,int(round((q-p)/88.)))
            if k>1: 
                w=rg.uniform(.86,1.14,k); w=np.cumsum(w)/w.sum(); out+=[p+(q-p)*t for t in w[:-1]]
        out.append(e[-1]); out=np.array(out)[:NC]; n=len(out); END[r,j,:n]=out; TONE[r,j]=rg.uniform(0,1,NC); WY[r,j]=rg.uniform(10.,12.8,NC); WZ[r,j]=rg.uniform(9.4,11.8,NC)
        for k in range(n-1):          # its nucleus: in the middle, or where the trunk forks; one cell in four has two
            a_,b_=out[k],out[k+1]; L=b_-a_; NUC[r,j,k]=(a_+at[a_][2]*.80 if a_ in at else b_-at[b_][1]*.80 if b_ in at else .5*(a_+b_)+rg.uniform(-6,6)); TWO[r,j,k]=9.5 if rg.random()<.25 and not (a_ in at or b_ in at) else 0
# the two that run together are one cell: the same tone, nucleus, thickness on either side of the disc where the trunks meet
for (r,j,xm,a,b,d,p) in EV:
    k=[int(np.argmin(np.abs(END[r,j+q]-xm))) for q in (0,1)]
    for o in (0,-1):
        A,B=(r,j,k[0]+o),(r,j+1,k[1]+o)
        if min(A[2],B[2])<0: continue
        for T_ in (TONE,NUC,TWO,WY,WZ): T_[B]=T_[A]
def hitj(x): return int(np.searchsorted(END[0,i0],x)-1)
# our own cell (the chapter before ends in it): tone .66 and nothing else has that; as thick as its band of stripes was
TONE=np.where(np.abs(TONE-.66)<.012,.70,TONE); k0=hitj(0.); k1=int(np.searchsorted(END[0,i0+1],0.)-1); TONE[0,i0,k0]=TONE[0,i0+1,k1]=.66; WY[0,i0,k0]=WY[0,i0+1,k1]=10.6; WZ[0,i0,k0]=WZ[0,i0+1,k1]=9.9; NUC[0,i0,k0]=NUC[0,i0+1,k1]=2.; TWO[0,i0,k0]=TWO[0,i0+1,k1]=0
OWN=dict(ends=[[float(END[0,i0,k0]),0.],[float(END[0,i0,k0+1]),0.],[float(END[0,i0+1,k1+1]),1.]])     # (its three discs: x, and on which of its two chains)
def chain(r,j,x): return np.interp(x,xs,cy[r,j]),np.interp(x,xs,cz[r,j])
for e in OWN['ends']: e[1:]=[float(v) for v in chain(0,i0+int(e[1]),e[0])]
def one(sep): return ss(sep,21.,14.5)          # (how much two chains are one, by how far apart they lie)
# fine vessels: they follow the clefts, and climb over the cells where these are one; a few cross over
CAPS=[]
def cap(j,x0,x1,ph,rc=3.1): 
    k=.5+.10*np.sin(xs/41+ph); sep=np.hypot(cy[0,j+1]-cy[0,j],cz[0,j+1]-cz[0,j]); top=np.maximum(cz[0,j],cz[0,j+1]); lift=np.convolve(np.pad(one(sep-8.),6,mode='edge'),np.ones(13)/13,'valid'); q=np.stack([xs,cy[0,j]*(1-k)+cy[0,j+1]*k,top+6.2+6.6*lift+1.6*np.sin(xs/63+ph*2)],1); e=np.minimum(xs-x0,x1-xs); q[:,2]-=26*(1-ss(e,0,120)); CAPS.append((q[e>0],rc))
for d,x0,x1,ph in ((2,-520,640,.3),(-3,-760,520,1.9),(6,-420,900,2.6),(-7,-880,560,.9)): cap(i0+d,x0,x1,ph)
def cross(a,b,x0,w): 
    c,d=CAPS[a][0],CAPS[b][0]; P0=c[np.argmin(abs(c[:,0]-x0))]; P1=d[np.argmin(abs(d[:,0]-x0-w))]; t=np.linspace(0,1,40)[:,None]; q=P0+(P1-P0)*(t*t*(3-2*t))+np.c_[0*t,0*t,9.*np.sin(np.pi*t)]; q[:,0]=P0[0]+(P1[0]-P0[0])*t[:,0]; CAPS.append((q,2.8))
cross(0,2,150,64)
#======== s13: shared by the pictures
# the fibres' directions as a field, and the outside's pictures: colour and relief
from sculpt import *; import xatlas
from PIL import Image
def ntrp(G,p,LO_=LO,h_=h,o=1): return nd.map_coordinates(G,((p-LO_)/h_).T,order=o,mode='nearest')
def fibres():
    f=W+'fib.npy'
    if os.path.exists(f): return np.load(f)
    d,Q,Tt,lab,B_,_,_=frame(); fb=d['fib']@B_.T; tid=Z['tid'][::2,::2,::2]; has=(tid>=0)&np.isin(lab[np.maximum(tid,0)],[1,2,3,4]); v=np.zeros(tid.shape+(3,),np.float32); v[has]=fb[tid[has]]
    w=nd.gaussian_filter(has.astype(np.float32),.7); M=np.zeros(tid.shape+(6,),np.float32); ij=[(0,0),(1,1),(2,2),(0,1),(0,2),(1,2)]
    for k,(i,j) in enumerate(ij): M[...,k]=nd.gaussian_filter(v[...,i]*v[...,j],.7)
    ok=w>.15; A=np.zeros((ok.sum(),3,3),np.float32); mm=M[ok]
    for k,(i,j) in enumerate(ij): A[:,i,j]=mm[:,k];A[:,j,i]=mm[:,k]
    e=np.linalg.eigh(A)[1][:,:,2]; o=np.zeros_like(v); o[ok]=e; ix=nd.distance_transform_edt(~ok,return_distances=False,return_indices=True); o=o[tuple(ix)]; np.save(f,o.astype(np.float16)); return o
FB=fibres().astype(np.float32); say('fibres')
def fib(p): i=np.clip(np.round((p-LO)/(2*h)).astype(int),0,np.array(FB.shape[:3])-1); return FB[i[:,0],i[:,1],i[:,2]]
QT=np.linalg.qr(np.random.default_rng(5).normal(size=(3,3)))[0].astype(np.float32)
def lic(p,n,freq,l,steps,seed,squash=None):      # a grain drawn out along the fibres: noise summed along each point's own fibre, both ways
    f0=fib(p); 
    if n is not None: f0=f0-n*(f0*n).sum(1)[:,None]
    a0=np.linalg.norm(f0,axis=1); f0/=a0[:,None]+1e-6; s=grad((p@QT)*freq,seed)*1.; w=1.
    for sg in (1,-1):
        q=p.copy(); f=f0*sg
        for i in range(steps):
            q=q+f*(l/steps); g_=fib(q); 
            if n is not None: g_=g_-n*(g_*n).sum(1)[:,None]
            g_/=np.linalg.norm(g_,axis=1)[:,None]+1e-6; g_*=np.sign((g_*f).sum(1))[:,None]; f=f*.5+g_*.5; f/=np.linalg.norm(f,axis=1)[:,None]+1e-6; k=1-(i+1)/(steps+1); s+=k*grad((q@QT)*freq,seed); w+=k
    return s/w,a0
@nb.njit(cache=True)
def raster(uv,F,res):
    tri=np.full((res[1],res[0]),-1,np.int32); bc=np.zeros((res[1],res[0],2),np.float32)
    for t in range(F.shape[0]):
        a,b,c=uv[F[t,0]],uv[F[t,1]],uv[F[t,2]]; x0=int(max(0,np.floor(min(a[0],b[0],c[0])-.5)));x1=int(min(res[0]-1,np.ceil(max(a[0],b[0],c[0])+.5)));y0=int(max(0,np.floor(min(a[1],b[1],c[1])-.5)));y1=int(min(res[1]-1,np.ceil(max(a[1],b[1],c[1])+.5)))
        d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
        if abs(d)<1e-9: continue
        for y in range(y0,y1+1):
            for x in range(x0,x1+1):
                px=x+.5-a[0];py=y+.5-a[1]; u=(px*(c[1]-a[1])-(c[0]-a[0])*py)/d; v=((b[0]-a[0])*py-px*(b[1]-a[1]))/d
                e=.02
                if u>=-e and v>=-e and u+v<=1+e and (tri[y,x]<0 or (u>=0 and v>=0 and u+v<=1)): tri[y,x]=t; bc[y,x,0]=u; bc[y,x,1]=v
    return tri,bc
def unwrap(V,N,F,res,pad=5,cost=2.):
    a=xatlas.Atlas(); a.add_mesh(V.astype(np.float32),F.astype(np.uint32),N.astype(np.float32)); co=xatlas.ChartOptions(); co.max_cost=cost; co.normal_deviation_weight=1.2; co.roundness_weight=.02; co.straightness_weight=2.; co.normal_seam_weight=0.; po=xatlas.PackOptions(); po.resolution=res; po.padding=pad; po.bilinear=True; po.rotate_charts=True; po.create_image=False; po.bruteForce=False
    a.generate(co,po); vm,ix,uv=a[0]; print('charts',a.chart_count,'atlases',a.atlas_count,'size',a.width,a.height,'used',round(float(a.utilization[0]) if hasattr(a.utilization,'__len__') else a.utilization,2)); return vm.astype(int),ix.astype(int),uv*0+uv,(a.width,a.height)
rgb=lambda h_: np.array([int(h_[i:i+2],16)/255 for i in (1,3,5)],np.float32); 
def mix(a,b,t): return a+(b-a)*t[:,None]
def lin(c): return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
ss=lambda x,a=0.,b=1.: (lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def dense(P_,R_,K_,m=4):        # the grown vessels as close points, bent softly at their joints (from the middle of one piece to the middle of the next)
    a,b=K_[:,0],K_[:,1]; up=np.full(len(P_),-1); up[b]=a; rb=np.minimum(R_[a],R_[b]*1.6); mid=lambda x,y: (P_[x]+P_[y])/2; o=[];r=[]; ends=np.setdiff1d(b,a); t=np.linspace(0,1,2*m)[:,None]; k=up[a]>=0; g,p,c=up[a][k],a[k],b[k]     # (each piece p to c with the one before it, g to p)
    M0,M1=mid(g,p),mid(p,c)
    for x in t: o.append(M0*(1-x)**2+P_[p]*2*x*(1-x)+M1*x*x); r.append(R_[p]*(1-x)+np.minimum(R_[p],1.6*R_[c])*x)
    for x in t[::2]:      # the first halves, where a tree begins, and the last ones
        o.append(P_[a[~k]]+(mid(a[~k],b[~k])-P_[a[~k]])*x); r.append(rb[~k]); q=up[ends]; o.append(mid(q,ends)+(P_[ends]-mid(q,ends))*x); r.append(R_[ends])
    return np.concatenate(o),np.concatenate(r)
def fill(img,ok): ix=nd.distance_transform_edt(~ok,return_distances=False,return_indices=True); return img[tuple(ix)]
#======== light: the story's light, for the picture that is lit beforehand
# the story's light (sets/look.js, FX), for the one picture that is lit beforehand: the wall close by, seen straight on
import numpy as np
from scipy.special import erf
_n=lambda a: np.asarray(a,float)/np.linalg.norm(a)
KEYD=_n([-.62,.66,.58]); KEYC=np.array([1.02,.93,.80])
_B=[(KEYD,[.3,1,0],.46,.62,[3.1,2.72,2.28],.05,.55),(_n([.86,.22,-.52]),[0,1,0],.085,1.25,[4.6,6.,8.2],.025,.15),(_n([-.93,.12,-.36]),[0,1,.1],.05,.95,[2.1,2.3,2.7],.03,.1),(_n([.12,1,-.16]),[1,0,0],.42,.95,[.62,.70,.84],.12,.3),(_n([.62,.1,.78]),[0,1,0],.30,.62,[.26,.25,.27],.22,0.)]
def studio(d,rough,key=True):          # the light from a direction, as a surface this rough sees it
    a=rough*rough; wide=.04+.9*a; y=d[...,1]; e=.5+.5*np.clip(y/(.12+a),-1,1); hz=np.exp(-y*y/(.05+a*.5)); o=np.stack([.050-.020*e+.030*hz,.046-.006*e+.032*hz,.052+.010*e+.040*hz],-1)
    for at,up,w,h,c,soft,hot in _B[0 if key else 1:]:
        V=_n(np.asarray(up,float)-np.dot(up,at)*at); U=np.cross(V,at); n=d@at; m=np.maximum(n,.12); p=(d@U)/m; q=(d@V)/m; s=soft+wide; bx=lambda x,h_: .5*(erf((x+h_)/s)-erf((x-h_)/s))
        k=bx(p,w)*bx(q,h)*np.clip((n-(.02-.3*a))/.2,0,1)*(n>=.02-.3*a); k*=1-hot+2*hot*np.exp(-(p*p/(w*w)+q*q/(h*h))*.9/(1+3*a)); o=o+k[...,None]*np.array(c)
    return o
def _sh():
    N=1500; i=np.arange(N); y=1-(2*i+1)/N; r=np.sqrt(1-y*y); a=i*2.399963; d=np.stack([r*np.cos(a),y,r*np.sin(a)],-1); c=studio(d,.25,False); return np.concatenate([1.44*np.einsum('nk,nj->kj',c,d)/N,.72*c.sum(0)[:,None]/N],1)
SHc=_sh()
_g=np.linspace(-1,1,129); _x,_y=np.meshgrid(_g,_g,indexing='ij'); _r=np.sqrt(np.maximum(_x*_x+_y*_y,1e-9)); _s=np.minimum(1,.995/_r); _N=np.stack([_x*_s,_y*_s,np.sqrt(np.maximum(1-(_r*_s)**2,0))],-1); _R=2*_N[...,2:]*_N-np.array([0,0,1.])
SPEC=np.where(_N[...,2:]>0,studio(_R,.26),0).astype(np.float32)          # what a face turned this way mirrors, seen straight on
def lit(col,N,op,su,shine=1.,wrap=.22):   # the cheap light of the cells (sets/heart.js, CELL), seen from straight before them
    from scipy import ndimage as nd
    nz=np.clip(N[...,2],0,1); W=wrap*np.array([1,.45,.3]); k=np.clip(((N@KEYD)[...,None]+W)/(1+W),0,1); al=np.maximum(N@SHc[:,:3].T+SHc[:,3],0); ow=op[...,None]/(1-.85*(1-op[...,None])*np.minimum(col,.9)); c=col*(KEYC*k*(su*1.12)[...,None]+al*ow)
    s=np.stack([nd.map_coordinates(SPEC[...,j],[(N[...,0]+1)*64,(N[...,1]+1)*64],order=1,mode='nearest') for j in range(3)],-1); e=1-nz; seen=np.clip(op*1.25+(nz-1)*(1-op),0,1)*(.45*su+.55); return c+s*((.05+.55*e**5)*seen*.72*shine)[...,None]
#======== paint: what the outside is painted with, at any place of it
# what the outside looks like at given places of the skin: colour and fine relief (stage s13e: its picture; stage s18: the wall close by)
from s13 import *
S=nd.gaussian_filter(np.load(W+'S.npy'),.6); hrt=np.load(W+'hrt.npy'); T=np.load(W+'T.npy'); pa=np.load(W+'parts.npz'); ears=np.minimum(pa['le'],pa['re']); vess=pa['vess']; Vd=np.load(W+'Vd.npy'); far=np.where(S>13,14,S)
def slope(p): g_=np.stack([ntrp(S,p+.5*np.eye(3,dtype=np.float32)[k])-ntrp(S,p-.5*np.eye(3,dtype=np.float32)[k]) for k in range(3)],1); return g_/(np.linalg.norm(g_,axis=1)[:,None]+1e-6)
def paint(hp,gn,d,edge=1.):          # places on the skin, its slope there, how far they lie over the mesh; edge: how soft a small vessel's rim is
    p=hp
    # ---- how open a place lies: the solid round it, near and far
    ao=np.zeros(len(p),np.float32); 
    for r_,wt in ((1.2,.34),(3.,.32),(7.,.22),(12.,.12)): ao+=wt*np.clip(ntrp(far,hp+gn*r_)/r_,0,1)
    near_=np.clip(ntrp(far,hp+gn*.8)/.8,0,1)
    # ---- what lies there
    g=Z['g']; idx=nd.distance_transform_edt(~np.isin(g,[1,2,3,4,5,6,18,19,20,21,22,23,24]),return_distances=False,return_indices=True).astype(np.int16); vi=np.clip(np.round((hp-LO)/h).astype(int),0,DIM-1); j=idx[:,vi[:,0],vi[:,1],vi[:,2]].astype(int); lb=g[j[0],j[1],j[2]]; del idx
    hh=ntrp(hrt,hp); tt=ntrp(T,hp); er=ntrp(ears,hp); vs=ntrp(vess,hp); kv=ntrp(Vd,hp)
    isvess=ss(-vs,-1.2,.2); isear=ss(-er,-1.6,.3)*(1-isvess); atr=np.isin(lb,[3,4]+list(range(18,25))).astype(np.float32)
    fat=ss(tt,.25,1.7)*(1-isear)*(1-isvess); say('kinds')
    c1=cells(hp/5.2+fbm(hp/9.,40,2)[:,None]*.35,41); c2=cells(hp/2.6+7,42); c3=cells(hp/1.15+3,43)
    n1=fbm(hp/11.,101,3); n2=fbm(hp/3.1,102,3); n3=fbm(hp/.9,103,2)
    strand,a0=lic(hp@ROT,gn@ROT,1.9,6.5,12,111,FR) if False else lic(hp,gn,1.9,6.5,13,111); strand2,_=lic(hp+3.,gn,.8,10.,10,112); say('grain')
    strand=np.clip(strand/.17,-1.6,1.6); strand2=np.clip(strand2/.17,-1.6,1.6)
    # ---- vessels: the large ones in the sculpture, the small ones on the surface
    pl=np.load(W+'placed.npy',allow_pickle=True)
    def near(code):
        fine_=lambda a,m=8 if edge>.9 else 40: np.concatenate([np.interp(np.linspace(0,len(a)-1,m*len(a)),np.arange(len(a)),a[:,j])[:,None] for j in range(a.shape[1])],1); P_=np.concatenate([fine_(np.asarray(x[0],float)) for x in pl if x[2]==code]); R_=np.concatenate([fine_(np.asarray(x[1],float)[:,None])[:,0] for x in pl if x[2]==code]); dd,i=cKDTree(P_).query(hp,k=3,distance_upper_bound=9); i=np.minimum(i,len(P_)-1); e=(dd-R_[i]); k=np.argmin(e,1); return np.take_along_axis(e,k[:,None],1)[:,0],R_[np.take_along_axis(i,k[:,None],1)[:,0]]
    da,ra=near(0); dv,rv=near(1); fz=np.load(W+'fine.npz'); 
    hn=np.stack([ntrp(hrt,hp+.8*np.eye(3,dtype=np.float32)[k])-ntrp(hrt,hp-.8*np.eye(3,dtype=np.float32)[k]) for k in range(3)],1); hn/=np.linalg.norm(hn,axis=1)[:,None]+1e-6; sq=hp-hn*np.clip(hh,-3,9)[:,None]
    def small(i): P_,R_=dense(fz['P'+i],fz['R'+i],fz['K'+i],4 if edge>.9 else 24); dd,k=cKDTree(P_).query(sq,distance_upper_bound=2.); k=np.minimum(k,len(P_)-1); return dd-R_[k],R_[k]
    fa,fra=small('0'); fv,frv=small('1'); say('vessels')
    cover=np.clip(tt/2.2,0,1)                       # fat over a small vessel hides it, more or less by places
    def soft(e,w): return np.clip(.5-e/w,0,1)
    va=soft(da,.35)*ss(ra,.3,.6); vv=soft(dv,.4)*ss(rv,.3,.6); sa=soft(fa,.22*edge)*(1-.8*cover*ss(n1+.25*n2,-.12,.18))*(1-isear)*(1-isvess)*(1-atr*.7); sv_=soft(fv,.26*edge)*(1-.8*cover*ss(n1-.2*n2,-.15,.15))*(1-isear)*(1-isvess)*(1-atr*.7)
    # ================================================================ colour (as it shows, then to linear)
    deep,mid,lite=rgb('#4a1613'),rgb('#76291f'),rgb('#9a4433')
    k=np.clip(.46+.20*strand+.13*strand2+.35*n1+.10*n2,0,1); C=mix(mix(np.broadcast_to(deep,(len(p),3)),np.broadcast_to(mid,(len(p),3)),ss(k,0,.55)),np.broadcast_to(lite,(len(p),3)),ss(k,.55,1.05))
    RVm=((lb==2)*1.).astype(np.float32); C=mix(C,C*np.array([1.05,.93,.92],np.float32)+np.array([.012,.004,.012],np.float32),RVm)
    film=ss(n1*.9+.4*n2+.18*strand2,-.05,.55); C=mix(C,np.broadcast_to(rgb('#b9786a'),C.shape),film*.20)               # the skin over the muscle, milky by places
    at=mix(np.broadcast_to(rgb('#682a24'),C.shape),np.broadcast_to(rgb('#a8634f'),C.shape),np.clip(.42+.55*n1+.22*n2+.16*strand,0,1)); C=mix(C,at,atr)
    ec=mix(np.broadcast_to(rgb('#4d1a17'),C.shape),np.broadcast_to(rgb('#91493c'),C.shape),np.clip(.45+.5*n1+.35*n2+.2*n3,0,1)); C=mix(C,ec,isear)
    # fat: waxy, deeper in the creases, reddish where it thins
    fc=mix(np.broadcast_to(rgb('#b9743a'),C.shape),np.broadcast_to(rgb('#e4bd80'),C.shape),np.clip(.58-(c1[:,0]-.5)*.75-(c2[:,0]-.5)*.45+.4*n2+.25*(c1[:,2]-.5),0,1)); fc=mix(fc,np.broadcast_to(rgb('#a85a30'),C.shape),(1-ss(tt,.6,2.6))*.62); seams=np.exp(-((c1[:,1]-c1[:,0])/.07)**2)*.5+np.exp(-((c2[:,1]-c2[:,0])/.08)**2)*.25; fc=mix(fc,np.broadcast_to(rgb('#9a4c28'),C.shape),seams*.55)
    C=mix(C,fc,fat*(1-.25*(1-ss(tt,.4,2.2))))
    # small vessels, then the large ones: arteries pale and pink, veins dark and bluish, both paler where fat still films them
    C=mix(C,np.broadcast_to(rgb('#8c1d18'),C.shape),sa*.72); C=mix(C,np.broadcast_to(rgb('#3d1420'),C.shape),sv_*.62)
    vc=mix(np.broadcast_to(rgb('#3a1624'),C.shape),np.broadcast_to(rgb('#6a3040'),C.shape),np.clip(.4+.8*n2,0,1)); C=mix(C,vc,vv*(.96-.35*ss(n1+.3*n2,.05,.4)))
    ac=mix(np.broadcast_to(rgb('#93382b'),C.shape),np.broadcast_to(rgb('#c9826a'),C.shape),np.clip(.42+.7*n2+.4*n1,0,1)); C=mix(C,ac,va*(.96-.35*ss(n1-.3*n2,.05,.4)))
    # the great vessels
    ln=np.load(W+'lines.npz')
    def line(k,step=1.): A_=ln[k]; dd=np.full(len(hp),99.,np.float32); m=vs<3; dd[m]=cKDTree(np.concatenate([A_[:-1]+(A_[1:]-A_[:-1])*x for x in (0,.25,.5,.75)])).query(hp[m])[0]; return dd
    D_={k:line(k) for k in ('AO','PA','LPA','RPA','SVC','IVC','BR0','BR1','BR2','PV0','PV1','PV2','PV3')}; rr=dict(AO=13.6,PA=13.3,LPA=10.3,RPA=10,SVC=9.2,IVC=10.2,BR0=6.8,BR1=4.5,BR2=5.2,PV0=6.3,PV1=6,PV2=6,PV3=7); who=np.argmin(np.stack([D_[k]-rr[k] for k in D_],1),1); ks=list(D_)
    pale={**{k:'#dcbca2' for k in ('AO','BR0','BR1','BR2')},**{k:'#c9988c' for k in ('PA','LPA','RPA')},**{k:'#8a5a62' for k in ('SVC','IVC')},**{k:'#a86a66' for k in ('PV0','PV1','PV2','PV3')}}
    base=np.stack([rgb(pale[k]) for k in ks])[who]; gv=base*(1+.16*n1[:,None]+.10*n2[:,None]); q=hp/7.+fbm(hp/8.,120,2)[:,None]*1.2; vasa=np.exp(-((cells(q,121)[:,1]-cells(q,121)[:,0])/.055)**2)*ss(n1,-.15,.3)*.42; gv=mix(gv,np.broadcast_to(rgb('#a03a2c'),C.shape),vasa); gv=mix(gv,np.broadcast_to(rgb('#c98a4a'),C.shape),ss(n1+.5*n2,.18,.55)*.30)
    C=mix(C,gv,isvess)
    # the cut ends: a pale wall, dark blood within
    E_=np.load(W+'tips.npz')['ends']; endw=np.zeros(len(p),np.float32); plug=np.zeros(len(p),np.float32)
    for e in E_: c_,nn,r_=e[:3],e[3:6],e[6]; s=(hp-c_)@nn; R=np.linalg.norm(hp-c_-s[:,None]*nn,axis=1); m=R<r_+3; face=m&(np.abs(s)<.5)&((gn@nn)>.6); endw[face]=1; inside=m&(s<-.3)&(s>-14)&(np.einsum('ij,ij->i',gn,hp-c_-s[:,None]*nn)<.0)&(R<r_+1); plug=np.maximum(plug,inside*ss(-s,.2,4.5))
    C=mix(C,np.broadcast_to(rgb('#e2c4ac'),C.shape),endw*.75); C=mix(C,np.broadcast_to(rgb('#8a4038'),C.shape),(plug>0)*.6); C=mix(C,np.broadcast_to(rgb('#1c0506'),C.shape),plug*.97)
    C=C*(1-.42*(1-near_))[:,None]; C=np.clip(C,0,1); say('colour')
    # ================================================================ relief finer than the sculpture (mm)
    mus=(1-fat)*(1-isvess)*(1-isear)*(1-.85*np.maximum(sa,sv_)); re_=d+.060*strand*mus*(1-.4*atr)+.06*strand2*mus+.03*n3; re_+=fat*(-(c3[:,0]-.5)*.16-(c2[:,0]-.5)*.12); re_+=isear*(.22*n2+.1*n3); re_+=.16*np.clip(1-np.maximum(fa+fra,0)/np.maximum(fra,.2),0,1)**.6*(1-.7*cover)*(1-isear)*(1-isvess)*(1-atr*.7)+.16*np.clip(1-np.maximum(fv+frv,0)/np.maximum(frv,.2),0,1)**.6*(1-.7*cover)*(1-isear)*(1-isvess)*(1-atr*.7); re_+=isvess*(.05*n2)
    return dict(C=C,re=re_,ao=ao,fat=fat,isvess=isvess,isear=isear,va=va,vv=vv,sa=sa,sv=sv_,atr=atr,cover=cover)
#======== mesh05: the scan's mesh, read
import numpy as np,os
f=open(os.environ['HEART_RODERO'],'rb').read().split(b'\n')
def find(k): return next(i for i,l in enumerate(f) if l.startswith(k))
def block(start,n,ncol,dtype=np.float32):
    return np.array(b' '.join(f[start:start+n]).split(),dtype=np.float64).reshape(n,ncol).astype(dtype)
ip=find(b'POINTS');N=int(f[ip].split()[1]);P=block(ip+1,N,3)
ic=find(b'CELLS ');M=int(f[ic].split()[1]);T=block(ic+1,M,5,np.int32)[:,1:]
i=find(b'SCALARS ID');lab=block(i+2,M,1,np.int8)[:,0]
i=find(b'VECTORS fibres');fib=block(i+1,M,3)
sc={}
for n in ('RHO','PHI','Z','V'):
    i=find(b'SCALARS '+n.encode());sc[n]=block(i+2,N,1)[:,0]
np.savez(os.environ['HEART_WORK']+'/m05.npz',P=P,T=T,lab=lab,fib=fib,**sc)
print(N,M,np.bincount(lab));print(P.min(0),P.max(0))
a,b,c,d=(P[T[:,k]].astype(np.float64) for k in range(4))
vol=np.abs(np.einsum('ij,ij->i',b-a,np.cross(c-a,d-a)))/6
for l in np.unique(lab): print('label',l,'ml',round(vol[lab==l].sum()/1000,1))
#======== s1: the chambers' grid
from lib1 import *
import time
d,Q,T,lab,B,ap,L=frame(); t=time.time()
g,tid=raster(Q,T,lab,LO,h,*DIM); print(time.time()-t,(g>0).sum()*h**3/1000,'ml')
# holes
fill=nd.binary_closing(g>0,iterations=1); print('closing adds',(fill&(g==0)).sum())
np.savez(W+'lab.npz',g=g,tid=tid,B=B,ap=ap,L=L)
# cavities: components of empty
out,n=nd.label(g==0); sz=np.bincount(out.ravel()); o=np.argsort(sz)[::-1][:8]
for i in o: 
    if i==0: continue
    c=np.array(nd.center_of_mass(out==i))*h+LO; print(i,sz[i]*h**3/1000,'ml',c.round(1))
# open ends of aorta, PA
c=(Q[T]).mean(1)
for l in (5,6):
    q=c[lab==l]; v=np.unique(T[lab==l]); print(l,'top',q[np.argsort(q@(B@np.array([0,0,1.])))[-400:]].mean(0))
print('up in H',B@np.array([0,0,1.]),'front in H',B@np.array([0,-1.,0]),'left',B@np.array([1.,0,0]))
#======== s3: the skin of the muscle
from lib1 import *; from view import *; from skimage import measure
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import dijkstra
from scipy.spatial import cKDTree
z=np.load(W+'lab.npz');g=z['g'];B=z['B'];L=float(z['L'])
# the heart filled: tissue, valve planes, chambers and the lumens of the two great vessels
sol=g>0; cl=nd.binary_closing(np.pad(sol,24),iterations=20)[24:-24,24:-24,24:-24]; fill=nd.binary_fill_holes(sol|cl&False)
# plug aorta and PA: convex hull of the open rings is not needed, only an outer skin for paths
f=nd.gaussian_filter(fill.astype(np.float32),2.0); V,F,N,_=measure.marching_cubes(f,.5,step_size=2); 
idx=nd.distance_transform_edt(g==0,return_distances=False,return_indices=True); near=g[tuple(idx)]
gl=near[tuple(np.clip(np.round(V).astype(int),0,np.array(g.shape)-1).T)]
grp=np.array([0,1,2,3,4,5,6,3,4,5,6]+[3]*5+[4,4]+[3]*3+[3,3]+[4,4])[gl]   # 1 LV 2 RV 3 LA 4 RA 5 Ao 6 PA
P=V*h+LO; np.savez(W+'skin.npz',P=P,F=F,grp=grp,N=N)
E=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]); E=np.unique(np.sort(E,1),axis=0)
def bnd(a,b): 
    m=((grp[E[:,0]]==a)&(grp[E[:,1]]==b))|((grp[E[:,0]]==b)&(grp[E[:,1]]==a)); return P[E[m]].mean(1)
for a,b in ((1,2),(1,3),(2,4),(1,4),(2,3),(2,5),(1,5),(3,4),(3,5),(4,5),(1,6),(2,6)):
    q=bnd(a,b)
    if len(q): print(a,b,len(q),q.min(0).round(0),q.max(0).round(0))
q=bnd(1,2); th=np.degrees(np.arctan2(q[:,1],q[:,0]))
for s in range(0,100,8):
    k=(q[:,2]>=s-4)&(q[:,2]<s+4); 
    if k.any(): 
        for sg in (1,-1):
            m=k&(np.sign(q[:,1])==sg); 
            if m.any(): print('z',s,'side',sg,m.sum(),q[m].mean(0).round(1),'th',th[m].mean().round(0))
for l in (16,17,12,13,14,15,11,7,8,9,10):
    d,Q,T,lab,_,ap,_=(globals().get('FR') or globals().setdefault('FR',frame())); c=Q[np.unique(T[lab==l])]; print('lab',l,'H',c.mean(0).round(1),'body',body(c.mean(0)[None],B)[0].round(1))
#======== s4: the vessels of BodyParts3D, their middle lines
from bp import *
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import dijkstra, connected_components
import json, os
def weld(V,F):
    k,ix,inv=np.unique(np.round(V,3),axis=0,return_index=True,return_inverse=True); F=inv.ravel()[F]; F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])]; return V[ix],F
def lines(V,F,step=2.0,start=None):
    V,F=weld(V,F); E=np.unique(np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1),axis=0); n=len(V)
    w=np.linalg.norm(V[E[:,0]]-V[E[:,1]],axis=1); G=coo_matrix((np.r_[w,w],(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(n,n)).tocsr(); nc,cc=connected_components(G); out=[]
    for c in range(nc):
        ids=np.where(cc==c)[0]
        if len(ids)<8: continue
        s=ids[0]
        for _ in range(2): d=dijkstra(G,indices=s)[ids]; s=ids[np.argmax(d)]
        # start at the thicker end when asked for by a point
        if start is not None: s=ids[np.argmin(np.linalg.norm(V[ids]-start,axis=1))]
        d=dijkstra(G,indices=s); b=np.full(n,-1); b[ids]=(d[ids]/step).astype(int); nodes=[];owner=np.full(n,-1)
        for k in range(b[ids].max()+1):
            q=np.where(b==k)[0]; 
            if not len(q): continue
            H=G[q][:,q]; m,l=connected_components(H)
            for j in range(m):
                r=q[l==j]; 
                if len(r)<3: continue
                ce=V[r].mean(0); owner[r]=len(nodes); nodes.append((k,ce,r))
        links=set()
        for a,b2 in E:
            u,v=owner[a],owner[b2]
            if u>=0 and v>=0 and u!=v: links.add((min(u,v),max(u,v)))
        P=np.array([x[1] for x in nodes]); 
        # radius: distance of a ring's points to the local axis
        nb={i:[] for i in range(len(nodes))}; 
        for u,v in links: nb[u].append(v); nb[v].append(u)
        R=[]
        for i,x in enumerate(nodes):
            if nb[i]: t=P[nb[i]]-P[i]; t=t[np.argmax(np.linalg.norm(t,axis=1))]; t/=np.linalg.norm(t)+1e-9
            else: t=np.array([0,0,1.])
            q=V[x[2]]-P[i]; q=q-np.outer(q@t,t); R.append(np.median(np.linalg.norm(q,axis=1)))
        out.append((P,np.array(R),sorted(links),[x[0] for x in nodes]))
    return out
if __name__=='__main__':
    sets=dict(art=['left coronary artery','right coronary artery'],vein=['coronary sinus tree','great cardiac vein','small cardiac vein','anterior cardiac venous tree'])
    res={}
    for kind,ns in sets.items():
        P=[];R=[];Lk=[];nm=[];seen=set()
        for n in ns:
            for e,V,F in load(n):
                if e in seen: continue
                seen.add(e); V=np.stack([V[:,0],V[:,2],-V[:,1]],1)
                for p,r,l,k in lines(V,F):
                    o=sum(map(len,P)); P.append(p);R.append(r);Lk+=[(a+o,b+o) for a,b in l]; nm+=[e]*len(p)
        P=np.concatenate(P);R=np.concatenate(R); res[kind+'P']=P;res[kind+'R']=R;res[kind+'L']=np.array(Lk);res[kind+'E']=np.array(nm); print(kind,len(P),len(Lk),R.min(),np.percentile(R,[10,50,90]),R.max())
    np.savez(os.environ['HEART_WORK']+'/bpvessel.npz',**res)
    M=[]
    for k,c in (('art','#e04030'),('vein','#4070d0')):
        for a,b in res[k+'L']: M.append((pv.Tube(res[k+'P'][a],res[k+'P'][b],radius=float(min(res[k+'R'][a],3)),n_sides=8),dict(color=c)))
    print(len(M)); m=pv.MultiBlock([x[0] for x in M])
    ca=pv.merge([x[0] for x,y in zip(M,range(len(M))) if x[1]['color']=='#e04030']); cv=pv.merge([x[0] for x in M if x[1]['color']!='#e04030'])
    shot([(ca,dict(color='#e04030')),(cv,dict(color='#4070d0'))],[(0,0),(35,5),(90,0),(180,0)],'pics/s4.jpg',par=60)
#======== s5: those lines bent onto this heart (landmarks, then the surface)
from bp import *; from lib1 import *
from scipy.spatial import cKDTree; from scipy.interpolate import RBFInterpolator
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import dijkstra, minimum_spanning_tree
Z=np.load(W+'lab.npz');B=Z['B'];L=float(Z['L']); sk=np.load(W+'skin.npz'); P=sk['P'];F=sk['F'];grp=sk['grp']
bv=np.load(W+'bpvessel.npz')
def bfr(V): return np.stack([V[:,0],V[:,2],-V[:,1]],1)
def allv(n): return bfr(np.concatenate([x[1] for x in load(n)]))
def frame3(mv,tv,ap): 
    ez=mv-ap; l=np.linalg.norm(ez); ez=ez/l; ex=tv-mv; ex=ex-ez*(ex@ez); ex/=np.linalg.norm(ex); return np.stack([ex,np.cross(ez,ex),ez]),l
H2b=lambda q: body(np.atleast_2d(q),B)
b2H=lambda p: np.stack([p[:,0],-p[:,2],p[:,1]],1)@B.T
# --- BodyParts3D's own heart frame
mvB=allv('fibrous ring of mitral valve').mean(0); tvB=allv('tricuspid valve'); tvB=(tvB.min(0)+tvB.max(0))/2; lvc=allv('cavity of left ventricle'); q=np.linalg.norm(lvc-mvB,axis=1); apB=lvc[np.argsort(q)[-60:]].mean(0)
BB,LB=frame3(mvB,tvB,apB); toB=lambda p:(p-apB)@BB.T; print('BP3D long axis',LB,'mv',mvB,'tv',tvB,'ap',apB)
# --- grooves of Rodero's heart (heart frame)
E=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]); E=np.unique(np.sort(E,1),axis=0)
def bnd(a,b): m=((grp[E[:,0]]==a)&(grp[E[:,1]]==b))|((grp[E[:,0]]==b)&(grp[E[:,1]]==a)); return P[E[m]].mean(1)
def byang(q,c,deg): 
    a=np.degrees(np.arctan2(q[:,1]-c[1],q[:,0]-c[0])); out={}
    for d in deg: 
        m=np.abs((a-d+180)%360-180)<6
        if m.sum()>2: out[d]=np.median(q[m],axis=0)
    return out
TV=np.array([42.5,0,68.2])
av2=byang(bnd(2,4),TV,range(-180,180,15)); av1=byang(bnd(1,3),[0,0,80],range(-180,180,15)); print('R right groove',list(av2)); print('R left groove',list(av1))
el={}; 
def nodes(name,kind): 
    ids=[x[0] for x in load(name)]; m=np.isin(bv[kind+'E'],ids); return toB(bv[kind+'P'][m])
rca=nodes('trunk of right coronary artery','art'); lad=nodes('trunk of anterior interventricular branch of left coronary artery','art'); pda=nodes('posterior interventricular branch of right coronary artery','art'); cx=nodes('circumflex branch of left coronary artery','art'); gcv=np.concatenate([nodes('great cardiac vein','vein'),nodes('coronary sinus','vein')])
for n,q in (('rca',rca),('lad',lad),('pda',pda),('cx',cx),('gcv',gcv)): print(n,len(q),q.min(0).round(0),q.max(0).round(0))
tb=toB(tvB[None])[0]; b2=byang(rca,tb,range(-180,180,15)); b1=byang(gcv,[0,0,LB],range(-180,180,15)); print('B right',list(b2)); print('B left',list(b1))
src=[];dst=[];nm=[]
def add(n,s,d): src.append(s);dst.append(d);nm.append(n)
for d in av2:
    if d in b2: add('avR%d'%d,b2[d],av2[d])
for d in av1:
    if d in b1: add('avL%d'%d,b1[d],av1[d])
iv=bnd(1,2)
def byz(q,l,f): 
    m=np.abs(q[:,2]/l-f)<.05; return np.median(q[m],axis=0) if m.sum()>1 else None
for f in np.arange(.05,1.0,.1):
    a=byz(iv[iv[:,1]>0],L,f); b=byz(lad,LB,f)
    if a is not None and b is not None and f<.85: add('lad%.2f'%f,b,a)
    a=byz(iv[iv[:,1]<0],L,f); b=byz(pda,LB,f)
    if a is not None and b is not None: add('pda%.2f'%f,b,a)
R=lambda n:b2H(np.array(n,float)[None])[0]
b=lambda n:toB(allv(n))
ends={'mv':([0,0,LB],[0,0,L]),'tv':(tb,TV),'ap':([0,0,0],[0,0,0]),'aov':(b('aortic valve').mean(0),[19.2,24.2,84.6]),'pv':(b('pulmonary valve').mean(0),[8.4,46.7,76.6])}
for k,(s,d) in ends.items(): add(k,np.array(s,float),np.array(d,float))
sv=allv('superior vena cava'); add('svc',toB(sv[sv[:,1]<sv[:,1].min()+3].mean(0)[None])[0],np.array([42.3,21.8,106.1]))
iv_=allv('inferior vena cava'); add('ivc',toB(iv_[iv_[:,1]>iv_[:,1].max()-3].mean(0)[None])[0],np.array([44.3,-25.7,81.4]))
aa=allv('ascending aorta'); add('aoTop',toB(aa[aa[:,1]>aa[:,1].max()-2].mean(0)[None])[0],np.array([26.4,60,111]))
pt=allv('pulmonary trunk'); print('PA trunk low',pt[pt[:,1]<pt[:,1].min()+3].mean(0),'high',pt[pt[:,2]<pt[:,2].min()+3].mean(0))
S=np.array(src);D=np.array(dst); s=np.linalg.norm(D-D.mean(0))/np.linalg.norm(S-S.mean(0)); print('scale',s)
for n,a,c in zip(nm,S,D): print(n,a.round(0),c.round(0),np.linalg.norm(a-c).round(0))
np.savez(W+'tps.npz',S=S,D=D,BB=BB,apB=apB)
#======== s6: the upper chambers, thickened
from bp import *; from lib1 import *; from scipy.interpolate import RBFInterpolator
t=np.load(W+'tps.npz'); Z=np.load(W+'lab.npz');B=Z['B']; sk=np.load(W+'skin.npz')
f=RBFInterpolator(t['S'],t['D'],kernel='thin_plate_spline',smoothing=20.)
def bfr(V): return np.stack([V[:,0],V[:,2],-V[:,1]],1)
warp=lambda p: f((bfr(p)-t['apB'])@t['BB'].T)
if __name__=='__main__':
    M=[(pm(body(sk['P'],B),sk['F']),dict(color='#7a3a30',smooth_shading=True))]
    out={}
    for n,c in (('left coronary artery','#ff5030'),('right coronary artery','#ff9040'),('coronary sinus tree','#4060c0'),('great cardiac vein','#4060c0'),('small cardiac vein','#40a0f0'),('anterior cardiac venous tree','#40a0f0'),('wall of left atrium','#c0a060'),('wall of right atrium','#8090c0')):
        for e,V,F in load(n):
            Q=warp(V); out[e]=(Q,F); M.append((pm(body(Q,B),F),dict(color=c,smooth_shading=True)))
    np.savez(W+'atria.npz',**{k+x:out[load(n)[0][0]][i] for n,k in (('wall of left atrium','la'),('wall of right atrium','ra')) for i,x in ((0,'V'),(1,'F'))})
    shot(M,[(0,0),(35,5),(90,0),(180,0),(270,0),(0,60),(0,-60),(-40,10)],'pics/s6.jpg',par=75)
    shot(M[:-2],[(0,0),(35,5),(90,0),(180,0)],'pics/s6b.jpg',par=75)
#======== s7: the coronary tree: front branches as BodyParts3D has them, the rest drawn along the grooves
from bp import *; from lib1 import *; from scipy.interpolate import RBFInterpolator, splprep, splev
from scipy.spatial import cKDTree; from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import dijkstra, minimum_spanning_tree, connected_components
t=np.load(W+'tps.npz'); Z=np.load(W+'lab.npz');B=Z['B'];L=float(Z['L']); sk=np.load(W+'skin.npz'); SP,SF,SN,grp=sk['P'],sk['F'],sk['N'],sk['grp']
fn=np.zeros_like(SP); c=np.cross(SP[SF[:,1]]-SP[SF[:,0]],SP[SF[:,2]]-SP[SF[:,0]]); [np.add.at(fn,SF[:,k],c) for k in range(3)]; fn/=np.linalg.norm(fn,axis=1)[:,None]+1e-9
if ((SP-SP.mean(0))*fn).sum(1).mean()<0: fn=-fn
f=RBFInterpolator(t['S'],t['D'],kernel='thin_plate_spline',smoothing=20.); toB=lambda p:(p-t['apB'])@t['BB'].T
bv=np.load(W+'bpvessel.npz'); skin=cKDTree(SP); rng=np.random.default_rng(5)
def snap(p): d,i=skin.query(p,k=4); w=1/(d+.2); w/=w.sum(1)[:,None]; return (SP[i]*w[:,:,None]).sum(1),(fn[i]*w[:,:,None]).sum(1),d[:,0]
def tree(kind,ids_root,r0,prune):
    P=bv[kind+'P'];E=bv[kind+'E']; Q=f(toB(P)); S,_,d=snap(Q); Q=np.where((d<14)[:,None],S,Q)
    T=cKDTree(P); pr=T.query_pairs(5.0,output_type='ndarray'); w=np.linalg.norm(P[pr[:,0]]-P[pr[:,1]],axis=1)**1.6+1e-3; n=len(P)
    G=coo_matrix((w,(pr[:,0],pr[:,1])),(n,n)).tocsr(); M=minimum_spanning_tree(G); M=M+M.T; nc,cc=connected_components(M); print(kind,'parts',nc,np.bincount(cc)[:12]); return P,Q,E,M,cc
def branches(Q,M,root,minlen):
    # longest-path decomposition of the tree below root; branches shorter than minlen are dropped
    n=len(Q); d,pre=dijkstra(M,indices=root,return_predecessors=True); ok=np.isfinite(d); ln=np.zeros(n)
    order=np.argsort(np.where(ok,d,-1))[::-1]; order=order[ok[order]]; best=np.zeros(n); ch=np.full(n,-1); kids={}
    for v in order:
        p=pre[v]
        if p>=0: 
            l=best[v]+np.linalg.norm(Q[v]-Q[p]); kids.setdefault(p,[]).append((l,v))
            if l>best[p]: best[p]=l; ch[p]=v
    out=[]; st=[(root,-1)]
    while st:
        s,par=st.pop(); path=[] if par<0 else [par]; v=s
        while v>=0:
            path.append(v)
            for l,k in kids.get(v,[]):
                if k!=ch[v] and l>minlen: st.append((k,v))
            v=ch[v]
        out.append(path)
    return out,best
def smooth(p,step=1.0,s=.35,wig=0,seed=0):
    k=np.r_[True,np.linalg.norm(np.diff(p,axis=0),axis=1)>.3]; p=p[k]
    if len(p)<4: 
        l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]; q=np.linspace(0,l[-1],max(2,int(l[-1]/step)+1)); return np.stack([np.interp(q,l,p[:,i]) for i in range(3)],1)
    tck,u=splprep(p.T,s=len(p)*s,k=3); l=np.linalg.norm(np.diff(np.array(splev(np.linspace(0,1,400),tck)),axis=1),axis=0).sum(); q=np.array(splev(np.linspace(0,1,max(4,int(l/step)+1)),tck)).T
    return q
def noise1(n,wl,seed):
    r=np.random.default_rng(seed); k=max(4,int(n/wl)+4); a=r.normal(size=k); return np.interp(np.linspace(0,k-1,n),np.arange(k),a) if n<4 else splev(np.linspace(0,k-1,n),(__import__('scipy.interpolate',fromlist=['x']).splrep(np.arange(k),a)))
def wiggle(q,amp,wl,seed,par0=True):
    s,nm,_=snap(q); t=np.gradient(q,axis=0); t/=np.linalg.norm(t,axis=1)[:,None]+1e-9; b=np.cross(nm,t); b/=np.linalg.norm(b,axis=1)[:,None]+1e-9
    e=np.minimum(1,np.arange(len(q))/6.); return snap(q+b*(noise1(len(q),wl,seed)*amp*e)[:,None])[0]
segs=[]   # (points, radii, kind, order)
def add(kind,rootpt,rroot,minlen,code):
    P,Q,E,M,cc=tree(kind,None,None,None); roots=[]
    for rp,rr in zip(rootpt,rroot):
        r=np.argmin(np.linalg.norm(Q-np.array(rp),axis=1)); br,best=branches(Q,M,r,minlen); tot=0
        ln=[np.linalg.norm(np.diff(Q[b],axis=0),axis=1).sum() for b in br]; print(kind,'root',Q[r].round(0),'branches',len(br),[round(x) for x in ln][:14])
        done=np.zeros((0,3)); radat={}
        for bi,(b,l) in enumerate(sorted(zip(br,ln),key=lambda x:-x[1])):
            q=smooth(Q[b]); 
            if bi:   # not on top of a longer one
                dd=cKDTree(done).query(q)[0]; far=dd>3.2; far[:5]=True; cut=np.where(~far)[0]; 
                if len(cut): q=q[:cut[0]]
                if len(q)<minlen: continue
                r1=min(radat.get(b[0],rr*.6)*.72, rr*(l/ln[0])**.38*.9)
            else: r1=rr
            q=wiggle(q,.55+.25*(bi>0),9,int(l*100)%9999); s,nm,d0=snap(q); q=s
            r=r1*(1-.72*np.linspace(0,1,len(q))**1.25); done=np.concatenate([done,q])
            k=cKDTree(q).query(Q[b])[1]; 
            for a,j in zip(b,k): radat[a]=min(r[j],radat.get(a,9))
            segs.append((q,np.maximum(r,.45),code,bi))

E_=np.unique(np.sort(np.concatenate([SF[:,[0,1]],SF[:,[1,2]],SF[:,[2,0]]]),1),axis=0)
def bnd(a,b): m=((grp[E_[:,0]]==a)&(grp[E_[:,1]]==b))|((grp[E_[:,0]]==b)&(grp[E_[:,1]]==a)); return SP[E_[m]].mean(1)
def along(q,key,lo,hi,n,w):   # a groove as a line: medians of the boundary's points by a key
    k=key(q); out=[]
    for c in np.linspace(lo,hi,n):
        m=np.abs(k-c)<w
        if m.sum()>1: out.append(np.median(q[m],axis=0))
    return np.array(out)
def orbit(c): return lambda q: np.degrees(np.arctan2(q[:,1]-c[1],q[:,0]-c[0]))
wrap=lambda f,cut: (lambda q: (f(q)-cut)%360+cut)
iv=bnd(1,2); ant=along(iv[iv[:,1]>0],lambda q:q[:,2],80,8,26,2.2); post=along(iv[iv[:,1]<0],lambda q:q[:,2],76,8,26,2.2)
rg=along(bnd(2,4),wrap(orbit([42.5,0]),-180),108,-150,34,6); lg=along(bnd(1,3),wrap(orbit([0,0]),0),62,316,34,6)
axis=lambda th,z: snap(np.array([[70*np.cos(np.radians(th)),70*np.sin(np.radians(th)),z]]))[0][0]
def onheart(tz):   # a course on the ventricles by angle round the long axis and height
    tz=np.array(tz,float); u=np.r_[0,np.cumsum(np.linalg.norm(np.diff(tz*[.5,1],axis=0),axis=1))]; v=np.linspace(0,u[-1],max(6,int(u[-1]/3))); out=[]
    T=np.degrees(np.arctan2(SP[:,1],SP[:,0])); R=np.hypot(SP[:,0],SP[:,1])
    for a,z in zip(np.interp(v,u,tz[:,0]),np.interp(v,u,tz[:,1])):
        m=(np.abs((T-a+180)%360-180)<4)&(np.abs(SP[:,2]-z)<2.5)&(grp<3); out.append(SP[m][np.argsort(R[m])[-5:]].mean(0))
    return np.array(out)
def put(q,r0,r1,code,o,amp=.6,wl=9,seed=1,s=.5,pw=1.2):
    q=smooth(np.asarray(q),s=s); q=wiggle(q,amp,wl,seed) if amp else snap(q)[0]; r=r0+(r1-r0)*np.linspace(0,1,len(q))**pw; segs.append((q,r,code,o)); return q,r
near=lambda q,p: int(np.argmin(np.linalg.norm(q-np.asarray(p),axis=1)))
# ---- arteries (0). Trunks along this heart's own grooves
lm=np.array([[11,33,92],[4,34,90],[-2.5,33,86.5]]); LAD,rl=put(np.r_[lm,ant[:-1],snap(np.array([[9.,4.,0.],[9.8,-4.,1.]]))[0],post[-2:-7:-1]],2.25,.6,0,0,.5,11,3)
CX,rc=put(np.r_[lm[-1:],lg[(np.arange(len(lg))>1)][:22]],1.9,.8,0,0,.6,10,4)
RCA,rr=put(np.r_[[[36,38,86]],[[39,31,83]],rg],2.1,1.25,0,0,.6,11,5)
PDA,rp=put(np.r_[RCA[-1:],post[1:20]],1.25,.5,0,0,.5,9,6)
# branches after BodyParts3D: the parts of its tree that leave these trunks on the front
def bpb(names,rootpt,minlen,scale):
    P=bv['artP'];Ee=bv['artE']; ids=[e[0] for n in names for e in load(n)]; m=np.isin(Ee,ids); Q=f(toB(P[m])); S,_,d=snap(Q); Q=np.where((d<14)[:,None],S,Q); p0=P[m]
    pr=cKDTree(p0).query_pairs(6.0,output_type='ndarray'); w=np.linalg.norm(p0[pr[:,0]]-p0[pr[:,1]],axis=1)**1.6+1e-3; G=coo_matrix((w,(pr[:,0],pr[:,1])),(len(Q),)*2).tocsr(); M=minimum_spanning_tree(G); M=M+M.T
    main=np.concatenate([x[0] for x in segs if x[3]==0 and x[2]==0]); D,_=cKDTree(main).query(Q); nc,cc=connected_components(M); n0=len(segs)
    for c in range(nc):
        k=np.where(cc==c)[0]
        if len(k)<5: continue
        r=k[np.argmin(D[k])]; br,_=branches(Q,M,r,minlen); ln=[np.linalg.norm(np.diff(Q[b],axis=0),axis=1).sum() for b in br]
        for bi,(b,l) in enumerate(sorted(zip(br,ln),key=lambda x:-x[1])):
            if l<minlen: continue
            q=Q[b]
            if bi==0: j=np.argmin(np.linalg.norm(main-q[0],axis=1)); q=np.r_[main[j][None],q]
            old=np.concatenate([x[0] for x in segs if x[2]==0]); dd=cKDTree(old).query(q)[0]; far=dd>3.; far[:4]=True; cut=np.where(~far)[0]; q=q[:cut[0]] if len(cut) else q
            if len(q)<4: continue
            q=q[q[:,2]>9] if (q[:,2]<9).any() else q
            if len(q)<4 or np.linalg.norm(np.diff(q,axis=0),axis=1).sum()<minlen: continue
            r0=scale*min(1.15,.55+.012*l)*(1 if bi==0 else .75); put(q,r0,.42,0,1,.5,8,int(l*7)%997)
    print(names[0],'->',len(segs)-n0)
bpb(['diagonal branch of anterior descending branch of left coronary artery'],None,10,1.15)
bpb(['conus branch of anterior interventricular branch of left coronary artery','first right anterior branch of anterior interventricular branch of left coronary artery','second right anterior branch of anterior interventricular branch of left coronary artery','third right anterior branch of anterior interventricular branch of left coronary artery'],None,9,.9)
bpb(['first anterior ventricular branch of right coronary artery'],None,10,1.)
bpb(['marginal branch of right coronary artery'],None,10,1.05)
# the sides BodyParts3D leaves bare: drawn along the usual courses
def off(trunk,r,p,tz,r0,seed,o=1): i=near(trunk,p); put(np.r_[trunk[i][None],onheart(tz)],min(r0,r[i]*.85),.42,0,o,.8,10,seed)
off(CX,rc,axis(168,86),[(172,80),(186,58),(196,34),(199,20)],1.3,11); off(CX,rc,axis(205,86),[(207,78),(222,58),(232,36)],1.15,12); off(CX,rc,axis(250,84),[(251,74),(262,54),(268,38)],.95,13)
off(RCA,rr,axis(-48,72),[(-58,68),(-78,52),(-96,34)],1.1,14); off(RCA,rr,axis(-25,70),[(-22,60),(-30,42),(-38,26)],.95,15); off(PDA,rp,axis(-52,40),[(-58,36),(-78,24),(-100,16)],.7,16); off(PDA,rp,axis(-50,34),[(-40,30),(-20,20)],.6,17)
off(LAD,rl,axis(98,34),[(112,28),(140,16),(160,10)],.85,18)
# ---- veins (1): beside the arteries, a little wider, darker
def beside(q,d,keep=slice(None)): 
    q=q[keep]; s,nm,_=snap(q); t=np.gradient(q,axis=0); t/=np.linalg.norm(t,axis=1)[:,None]+1e-9; b=np.cross(nm,t); return snap(q+b*d)[0]
i0=near(LAD,ant[1]); i1=near(LAD,ant[-3]); gv=beside(LAD,-4.2,slice(i1,i0,-1)) if True else None
cxs=beside(CX,3.6,slice(8,len(CX))); CS,rs=put(np.r_[gv,cxs[2:],lg[-9:]],1.0,3.4,1,0,.5,12,21,pw=1.6)
MV_,_=put(beside(PDA,3.6,slice(len(PDA)-6,1,-1)),.8,2.0,1,0,.5,10,22)
put(np.r_[beside(RCA,-3.4,slice(int(len(RCA)*.45),len(RCA)-2))],.7,1.6,1,0,.6,10,23)
def voff(p,tz,r0,seed): i=near(CS,p); put(np.r_[CS[i][None],onheart(tz)][::-1],.45,r0,1,1,.8,10,seed,pw=.8)
voff(axis(190,88),[(190,80),(203,56),(212,30)],1.35,24); voff(axis(236,86),[(238,76),(247,52),(252,30)],1.45,25); voff(axis(128,60),[(128,58),(140,40),(156,24)],1.0,26)
for sd,(p,tz) in enumerate([(rg[8],[(52,62),(60,46),(66,34)]),(rg[14],[(28,58),(34,40),(44,26)]),(rg[19],[(6,58),(8,42),(10,28)])]): q=onheart(tz); put(np.r_[np.array(p)[None],q],1.1,.45,1,1,.8,10,30+sd)

# ---- the small ones: grown over the ventricles towards places still bare (after Runions 2005)
def grow(code,seed,space,kill,reach,step=.8,down=.35,rtip=.2,cap=.62,jit=.25):
    rg_=np.random.default_rng(seed); ven=(grp<3)&(SP[:,2]>-20)&(SP[:,2]<86); C=SP[ven]; C=C[rg_.permutation(len(C))]; A=[]; 
    # (thinned by a grid, quicker than one by one)
    key=np.floor(C/space).astype(int); _,ix=np.unique(key,axis=0,return_index=True); A=C[ix]+rg_.normal(size=(len(ix),3))*space*.25; A=snap(A)[0]
    base=[(q,r) for q,r,c,o in segs if c==code]; N=[p for q,r in base for p in q]; par=[-1]*len(N); lim=[x for q,r in base for x in r]; n0=len(N)
    alive=cKDTree(np.array(N)).query(A)[0]>kill
    A=A[alive]; heavy=[0]*n0
    for it in range(90):
        if not len(A): break
        T=cKDTree(np.array(N)); d,i=T.query(A); m=d<reach
        if not m.any(): break
        acc={}
        for a,k,dd in zip(A[m],i[m],d[m]): v=a-N[k]; acc.setdefault(k,[]).append(v/np.linalg.norm(v))
        new=[]
        for k,vs in acc.items():
            v=np.mean(vs,axis=0); v/=np.linalg.norm(v)+1e-9; ax=np.array([-.25*N[k][0]/30,-.25*N[k][1]/30,-1.]); v=v+down*ax+rg_.normal(size=3)*jit
            if par[k]>=0: w=N[k]-N[par[k]]; v=v+.9*w/(np.linalg.norm(w)+1e-9)
            v/=np.linalg.norm(v)
            if heavy[k]>=2 and k>=n0: continue
            new.append((k,N[k]+v*step)); heavy[k]+=1
        if not new: break
        S,_,_=snap(np.array([p for _,p in new]))
        for (k,_),p in zip(new,S): N.append(p); par.append(k); heavy.append(0)
        d,_=cKDTree(S).query(A); A=A[d>kill]
    n=len(N); cnt=np.zeros(n)
    kids=np.zeros(n,int)
    for k in range(n0,n): kids[par[k]]+=1
    for k in range(n-1,n0-1,-1):
        if kids[k]==0: cnt[k]=1
        if par[k]>=n0: cnt[par[k]]+=cnt[k]
    r=np.minimum(rtip*np.maximum(cnt,1)**(1/2.6),cap); K=np.array([[par[k],k] for k in range(n0,n)])
    print('grown',code,n-n0,'nodes, widest',r[n0:].max()); return np.array(N),r,K
fine=[grow(0,3,2.6,1.5,9),grow(1,8,3.4,2.0,10,rtip=.22,cap=.7)]
np.savez(W+'fine.npz',**{f'{a}{i}':v for i,x in enumerate(fine) for a,v in zip('PRK',x)})
print('lines',len(segs))
np.save(W+'segs.npy',np.array([(q,r,c,o) for q,r,c,o in segs],dtype=object),allow_pickle=True)
M=[(pm(body(SP,B),SF),dict(color='#7a3a30',smooth_shading=True))]
for q,r,c,o in segs:
    l=pv.lines_from_points(body(q,B)); l['r']=r; M.append((l.tube(radius=.5,scalars='r',absolute=True,n_sides=10),dict(color='#ff5030' if c==0 else '#4060e0')))

for (n_,r_,k_),c_ in zip(fine,('#ff8060','#6080f0')):
    l=pv.PolyData(body(n_,B)*1.0,lines=np.c_[np.full(len(k_),2),k_].ravel()); M.append((l,dict(color=c_,line_width=1)))
shot(M,[(0,0),(35,5),(90,0),(135,0),(180,0),(270,0),(0,-60),(35,-40)],'pics/s7.jpg',par=70)
#======== s8: the whole outside: muscle, ears, great vessels, their bores
from sculpt import *
# ------------------------------------------------ the parts of the scan
sol=np.isin(g,[1,2,3,4,5,6]+list(range(18,25))); lab,n=nd.label(g==0); sz=np.bincount(lab.ravel()); big=[i for i in np.argsort(sz)[::-1][:6] if i and sz[i]*h**3>8000]
mid=lambda i: np.array(nd.center_of_mass(lab==i))*h+LO; ch={}
for i in big[1:]: c=mid(i); ch['LV' if abs(c[0])<8 and c[2]<70 else 'RV' if c[2]<65 else 'LA' if c[0]<25 else 'RA']=lab==i
say({k:round(v.sum()*h**3/1000,1) for k,v in ch.items()})
hollow=ch['LV']|ch['RV']|ch['LA']|ch['RA']|np.isin(g,range(7,18))
whole=nd.binary_closing(sol|hollow,iterations=2)|sol|hollow
# ------------------------------------------------ the great vessels, drawn on from their cut ends (chest frame)
AO=spline([(-51,66,-46),(-58,82,-46),(-61.5,97,-46.5),(-60,112,-48),(-53,126,-55),(-41,133,-66),(-29,132,-80),(-22,124.5,-91)]); AOr=np.interp(np.linspace(0,1,60),[0,.12,.3,.55,.8,1],[13.8,14.6,14.2,13.4,12.4,11.6])
PA=spline([(-35.5,72,-31),(-34,82,-36),(-31.5,93,-44),(-29.5,101,-55),(-28,105.5,-66)]); PAr=np.interp(np.linspace(0,1,60),[0,.3,1],[13.2,13.6,12.6])
LPA=spline([(-28,104,-64),(-20,106.5,-74),(-12,105.5,-81),(-5.5,103,-85.5)],30); RPA=spline([(-29,104,-65),(-42,105,-74),(-58,103,-78),(-76,100,-77),(-92,96,-76)],40)
SVC=spline([(-77,60,-56),(-80.5,76,-56.5),(-84.5,95,-57),(-85.5,115,-57)],40); IVC=spline([(-75,18,-57),(-75,8,-60),(-74.5,-2,-62)],30)
BR=[(spline([(-53,124,-55),(-58,142,-54),(-66,156,-52)],20),np.linspace(7.2,6.4,20)),(spline([(-41,130,-66),(-40,145,-66),(-41,157,-65)],20),np.linspace(4.9,4.1,20)),(spline([(-29,130,-78),(-25,145,-81),(-22,155,-82)],20),np.linspace(5.6,4.9,20))]
veins=[]
d,Q,T,tl,_,_,_=frame()
for l in (12,13,14,15):
    q=Q[np.unique(T[tl==l])]; c=q.mean(0); u,s_,vt=np.linalg.svd(q-c); nrm=vt[2]; la=np.array([11.8,4.9,102.7]); nrm=nrm*np.sign(nrm@(c-la)); r=np.sqrt(4*s_[0]*s_[1]/len(q)); r=float(np.clip(r,5.2,7.4))
    if l==13: nrm=np.array([-.42,-.84,.34])
    veins.append((np.array([c-nrm*6,c,c+nrm*5,c+nrm*11+np.array([0,-1.5,0])]),r)); print('vein',l,c.round(1),nrm.round(2),round(r,1))
H=lambda q: toH(q)
D=fixfar(sdf(whole),whole); say('heart')
hrt=D.copy()                    # the heart alone: what fat and vessels lie on
np.save(W+'hrt.npy',hrt)
body0=np.full(D.shape,14.,np.float32)
for c,r in ((H(AO),AOr),(H(PA),PAr),(H(LPA),np.linspace(11,9.6,30)),(H(RPA),np.linspace(10.6,9.4,40)),(H(SVC),np.linspace(9.6,9.,40)),(H(IVC),np.linspace(9.8,10.6,30))): stroke(body0,c,r,2.2)
for c,r in BR: stroke(body0,H(c),r,3.0)
for c,r in veins: stroke(body0,c,r+.9,2.)
say('great vessels')
# ------------------------------------------------ the two ears
A=np.load(W+'atria.npz'); import trimesh
def inside(V,F):                # a closed skin as voxels
    lo=V.min(0);hi=V.max(0); sl=box(lo-2,hi+2); p=pts(sl); m=trimesh.Trimesh(V,F,process=True)
    v=m.voxelized(h).fill(); ix=np.round((v.points-LO)/h).astype(int); o=np.zeros(D.shape,bool); ok=((ix>=0)&(ix<DIM)).all(1); ix=ix[ok]; o[ix[:,0],ix[:,1],ix[:,2]]=True; return o
la=inside(A['laV'],A['laF'])
pp=lambda b: H(np.array(b,float))
# the left ear: the front part of BodyParts3D's left atrium, kept in front of the veins and off the great vessel
X=pts(box(LO,LO+DIM*h)); bx=X@B; # chest frame: x left, z up, y back -> columns 0, 2, -1
cx,cy,cz=bx[...,0],bx[...,2],-bx[...,1]; del bx
ear=la&(cz>-66)&(cx>-34); print('left ear ml',ear.sum()*h**3/1000)
le=np.full(D.shape,14.,np.float32)
e0=fixfar(sdf(ear,2.4),ear); le=np.minimum(le,e0+.8)
stroke(le,pp([(-31,72,-70),(-24,71,-62),(-18,69,-54)]),[7.5,7.,6.5],4.)
# the right ear: a broad flap from the front of the right atrium over the root of the aorta
re=np.full(D.shape,14.,np.float32)
for q,r in (([(-88,72,-42),(-79,81,-33),(-69,86,-27),(-59,86,-24.5)],[10,10,8.6,6.2]),([(-90,60,-36),(-80,70,-27),(-69,77,-22.5),(-59,79,-20.5)],[9,8.8,7.2,4.8]),([(-86,52,-30),(-77,62,-23),(-69,69,-19.5)],[7.5,6.4,4.4])): stroke(re,pp(q),r,5.)
say('ears')
np.savez(W+'chest.npz',cx=cx.astype(np.float16),cy=cy.astype(np.float16),cz=cz.astype(np.float16)) if False else None
def crinkle(E,seed,amp):        # an ear's lobes and creases: worked in where it lies free
    m=np.abs(E)<6; p=X[m]; w=np.stack([fbm(p/11.+5*i,seed+5+i,2) for i in range(3)],1)*5; c=cells((p+w)/np.array([11.,14.,10.])+3.1,seed); v=fbm(p/6.,seed+2,3); lob=(c[:,0]-.5)*amp*2.6+v*amp*1.1; crease=np.exp(-((c[:,1]-c[:,0])/.10)**2)*amp*.9; E[m]+=lob+crease; return E
le=crinkle(le,11,.55); re=crinkle(re,21,.5)
vess=body0
np.savez(W+'parts.npz',le=le,re=re,vess=vess)
D=smin(D,smin(le,re,1.),1.6); D=smin(D,vess,1.4); say('one body')
np.save(W+'D0.npy',D)
# thin lumens for the drawn vessels
lum=np.full(D.shape,14.,np.float32); k=1.7
for c,r in ((H(AO),AOr-2.1),(H(PA),PAr-1.8),(H(LPA),np.linspace(11,9.6,30)-1.5),(H(RPA),np.linspace(10.6,9.4,40)-1.5),(H(SVC),np.linspace(9.6,9.,40)-1.3),(H(IVC),np.linspace(9.8,10.6,30)-1.4)): stroke(lum,c,r,2.)
for c,r in BR: stroke(lum,H(c),r-1.3,2.)
for c,r in veins: stroke(lum,c,r-.5,1.)
np.save(W+'lum.npy',lum); say('lumens')
np.savez(W+'lines.npz',AO=H(AO),AOr=AOr,PA=H(PA),PAr=PAr,LPA=H(LPA),RPA=H(RPA),SVC=H(SVC),IVC=H(IVC),**{f'BR{i}':H(b[0]) for i,b in enumerate(BR)},**{f'PV{i}':v[0] for i,v in enumerate(veins)},PVr=np.array([v[1] for v in veins]))
for k_ in ch: np.save(W+'ch'+k_+'.npy',ch[k_])
#======== s9: fat in the grooves, the vessels half sunk in it
from sculpt import *
hrt=np.load(W+'hrt.npy');D0=np.load(W+'D0.npy');lum=np.load(W+'lum.npy');segs=np.load(W+'segs.npy',allow_pickle=True);ln=np.load(W+'lines.npz'); pa=np.load(W+'parts.npz'); vess=pa['vess']; ears=np.minimum(pa['le'],pa['re'])
sk=np.load(W+'skin.npz');SP,SF,grp=sk['P'],sk['F'],sk['grp']; skin=cKDTree(SP)
E_=np.unique(np.sort(np.concatenate([SF[:,[0,1]],SF[:,[1,2]],SF[:,[2,0]]]),1),axis=0)
def bnd(a,b): m=((grp[E_[:,0]]==a)&(grp[E_[:,1]]==b))|((grp[E_[:,0]]==b)&(grp[E_[:,1]]==a)); return SP[E_[m]].mean(1)
# ------------------------------------------------ fat: how thick it lies, a function of the place alone
ring=np.concatenate([bnd(2,4),bnd(1,3),bnd(1,4),bnd(2,3),bnd(2,5),bnd(1,5),bnd(4,5),bnd(3,5)]); iv=bnd(1,2); T1=cKDTree(ring); T2=cKDTree(iv)
main=np.concatenate([q[r>.75] for q,r,c,o in segs]); T3=cKDTree(main); mr=np.concatenate([r[r>.75] for q,r,c,o in segs])
sp=lambda c,n=60: spline(c,n)
th=np.degrees(np.arctan2(SP[:,1],SP[:,0])); Rr=np.hypot(SP[:,0],SP[:,1])
def on(t,z): m=(np.abs((th-t+180)%360-180)<5)&(np.abs(SP[:,2]-z)<3)&(grp<3); return SP[m][np.argsort(Rr[m])[-5:]].mean(0)
edge=np.array([on(a,z) for a,z in zip(np.linspace(-14,14,14),np.linspace(68,14,14))]); T4=cKDTree(spline(edge,80))
rootA=cKDTree(ln['AO'][:16]); rootP=cKDTree(ln['PA'][:22])
def fat(p):                     # millimetres of fat over the muscle at p (points n x 3)
    z=p[:,2]/80; q=p/13.; n1=fbm(q,31,3); n2=fbm(p/5.,37,2); w=1+.55*n1*2
    d1=T1.query(p)[0]; d2=T2.query(p)[0]; d3,i3=T3.query(p); d4=T4.query(p)[0]; tip=np.clip((z-.02)/.55,0,1)**.8
    t=6.0*np.exp(-(d1/8.5)**2)+4.6*(.28+.72*tip)*np.exp(-(d2/7.)**2)+(1.5+1.3*tip)*np.minimum(mr[i3]/1.4,1.2)*np.exp(-(d3/4.)**2)+3.4*(.35+.65*tip)*np.exp(-(d4/9.)**2)
    rv=np.clip((p[:,0]*.5+p[:,1]*.3)/25,0,1); t+=1.3*rv*tip*np.clip(n1*2.2+.25,0,1)                # thin sheets on the right ventricle
    t+=3.2*np.exp(-(np.minimum(rootA.query(p)[0]-14,rootP.query(p)[0]-13)/6.)**2)*np.clip((p[:,2]-60)/20,0,1)
    return np.minimum(np.maximum(t*(w+.35*n2)-.85,0),7.5)
band=(np.abs(hrt)<12)&(D0>-9)&(D0<9); P=np.stack(np.nonzero(band),1)*h+LO; say('band',len(P))
t=fat(P.astype(np.float64)); T=np.zeros(hrt.shape,np.float32); T[band]=t; say('fat',t.max())
# none on the ears, the veins and up the great vessels
free=np.clip((np.minimum(ears,vess)-hrt)/2.5+.9,0,1); up=np.clip((vess+1.5)/3,0,1); T*=np.clip((ears+2.)/3.,0,1)*np.clip((vess+7.)/6.5,0,1)
np.save(W+'T.npy',T)
p=P/1.; c1=cells(p/5.2+fbm(p/9.,40,2)[:,None]*.35,41); c2=cells(p/2.6+7,42); lump=np.zeros(hrt.shape,np.float32); lump[band]=(.62-c1[:,0])*1.15+(.6-c2[:,0])*.42
tk=np.clip(T/2.2,0,1); O=hrt-(T*(1-.12*tk)+lump*tk*np.minimum(T,2.6)*.55); O=np.where(T>0,O,hrt).astype(np.float32); say('lumps')
O=smin(O,smin(np.minimum(pa['le'],90),pa['re'],1.),1.6); O=smin(O,vess,1.4)
# ------------------------------------------------ the larger coronary vessels, half sunk
def ntrp(G,p,o=1): return nd.map_coordinates(G,((p-LO)/h).T,order=o,mode='nearest')
def grad3(G,p,e=.8): n=np.stack([ntrp(G,p+e*np.eye(3)[k])-ntrp(G,p-e*np.eye(3)[k]) for k in range(3)],1); return n/(np.linalg.norm(n,axis=1)[:,None]+1e-9)
Vd=np.full(hrt.shape,14.,np.float32); placed=[]
for i,(q,r,c,o) in enumerate(segs):
    q=q.astype(float); n=nd.gaussian_filter1d(grad3(hrt,q),2.5,axis=0,mode='nearest'); n/=np.linalg.norm(n,axis=1)[:,None]+1e-9; s=np.arange(len(q)); un=fbm(np.c_[s/13.,s*0+i*3.7,s*0],50+i,2); tt=np.maximum(ntrp(T,q),0)
    hgt=np.clip(tt*(.86+.5*un)-.15*r,-.1,5)+r*(.25+.35*un); hgt=nd.gaussian_filter1d(hgt,3,mode='nearest'); q2=q+n*hgt[:,None]; placed.append((q2,r,c,o))
    if r.max()>.7: stroke(Vd,q2,r,.35)
np.save(W+'placed.npy',np.array([tuple(x) for x in placed],dtype=object),allow_pickle=True); np.save(W+'Vd.npy',Vd)
O=smin(O,Vd,.9)
# small deep holes between a vessel and its fat, closed all but on one side: filled, as the fat would fill them
dt=nd.distance_transform_edt(O<1.3)*h; lb,nl=nd.label((dt>1.55)&(O>.25)); ob=nd.find_objects(lb); fill=np.zeros(O.shape,np.float32); nf=0
for i,s_ in enumerate(ob):
    s_=tuple(slice(max(a.start-2,0),a.stop+2) for a in s_); m=lb[s_]==i+1
    if m.sum()<12: continue
    sh=nd.binary_dilation(m)&~m
    if (O[s_][sh]<=.25).mean()>.685: fill[s_][m]=1; nf+=1
wf=np.clip(nd.gaussian_filter(nd.binary_dilation(fill>0,iterations=3).astype(np.float32),1.6)*1.3,0,1); O=(O+(np.minimum(O,1.3-dt.astype(np.float32))-O)*wf).astype(np.float32); print('holes filled',nf,int(fill.sum()))
# the furrow the front artery and its vein lie in: filled with fat almost to their backs (as a ball of 15 mm rolled along it would leave it, .7 mm lower)
from scipy.spatial import cKDTree
la=placed[0][0]; lo_=np.maximum(((la.min(0)-32-LO)/h).astype(int),0); hi_=np.minimum(((la.max(0)+32-LO)/h).astype(int),O.shape); bx=tuple(slice(a,b) for a,b in zip(lo_,hi_)); Ob=O[bx]
cl=15.-nd.distance_transform_edt(nd.distance_transform_edt(Ob>0)*h<15.).astype(np.float32)*h; gx=np.stack(np.meshgrid(*[LO[k]+h*np.arange(lo_[k],hi_[k]) for k in range(3)],indexing='ij'),-1).reshape(-1,3).astype(np.float32); d1=cKDTree(la[3:]).query(gx,distance_upper_bound=20.)[0]
wv=np.clip((19.-np.minimum(d1,24))/4.,0,1).reshape(Ob.shape)*np.clip((vess[bx]-1.)/3.,0,1)*np.clip((ears[bx]+.8)/1.2,0,1); wv=nd.gaussian_filter(wv.astype(np.float32),2.); On=np.minimum(Ob,nd.gaussian_filter(cl,1.5)+.7); new=(Ob+(On-Ob)*wv).astype(np.float32); add=(new<=0)&(Ob>0); T[bx]=np.maximum(T[bx],2.8*np.clip(nd.gaussian_filter(nd.binary_dilation(add,iterations=2).astype(np.float32),1.2)*1.4,0,1)); O[bx]=new; np.save(W+'T.npy',T); print('furrow',round(float(add.sum())*h**3/1000,2),'ml of fat')
say('vessels'); np.save(W+'O.npy',O)
#======== s10: the rooms: ridges, papillary muscles, clean cuts
from sculpt import *
from lib1 import frame
g=Z['g']; O=np.load(W+'O.npy'); lum=np.load(W+'lum.npy'); ln=np.load(W+'lines.npz'); ch={k:np.load(W+'ch'+k+'.npy') for k in ('LV','RV','LA','RA')}
hollow=ch['LV']|ch['RV']|ch['LA']|ch['RA']|np.isin(g,range(7,18)); hollow=nd.binary_opening(hollow,iterations=1)|ch['LV']|ch['RV']
C=fixfar(sdf(hollow,1.7),hollow); say('chambers')
np.save(W+'C0.npy',C)
ntrp=lambda G,p,o=1: nd.map_coordinates(G,((np.atleast_2d(p)-LO)/h).T,order=o,mode='nearest')
which=lambda k: nd.binary_dilation(ch[k],iterations=5)
ss=lambda x: (lambda t: t*t*(3-2*t))(np.clip(x,0,1))
def ridges(mask,cx,cy,Rr,per,lng,amp,seed):
    m=mask&(np.abs(C)<5); p=np.stack(np.nonzero(m),1)*h+LO; th=np.arctan2(p[:,1]-cy,p[:,0]-cx); r=np.hypot(p[:,1]-cy,p[:,0]-cx)
    w=fbm(p/14.,seed,2)*1.4; q=np.stack([np.cos(th)*Rr/per+w,np.sin(th)*Rr/per+w*.6,p[:,2]/lng],1); a=np.abs(grad(q,seed+3)); b=np.abs(grad(q*1.9+5,seed+4)); rd=np.clip(1-a/.42,0,1)**1.3+.42*np.clip(1-b/.4,0,1); C[m]+=(amp(p,th)*(rd-.25)).astype(np.float32)
# the left ventricle: smooth above, a net of ridges towards the tip; the right one coarser
ridges(which('LV'),0,0,24,4.6,19,lambda p,t: 2.7*(1-ss((p[:,2]-26)/38))*(1-.45*np.exp(-((t-.4)/.8)**2)),61)
ridges(which('RV')&~which('LV'),30,12,24,5.2,17,lambda p,t: 3.0*(1-ss((p[:,2]-34)/36)),71)
ridges(which('RA')&~which('RV'),50,8,22,4.4,24,lambda p,t: 1.5*ss((p[:,0]-52)/8),81); say('ridges')
np.save(W+'C1.npy',C)
# ---- papillary muscles, in the chambers' own places
def wall(o,dirn,G=C,far=60): s=np.arange(0,far,.4); o=np.array(o,float); d_=np.array(dirn,float); d_/=np.linalg.norm(d_); v=ntrp(G,o+s[:,None]*d_); i=np.argmax(v>0); return o+d_*s[i]
rad=lambda t: np.array([np.cos(np.radians(t)),np.sin(np.radians(t)),0.])
pap=np.full(C.shape,14.,np.float32); TIPS={}
def muscle(name,base,tip,r0,r1,heads,seed):       # one broad belly rising out of the wall's ridges, parting late into blunt heads
    base=np.array(base,float); tip=np.array(tip,float); ax=tip-base; l=np.linalg.norm(ax); ax/=l; u=np.cross(ax,[0,0,1.]); u/=np.linalg.norm(u)+1e-9; v=np.cross(ax,u); rg=np.random.default_rng(seed); tips=[]
    out=np.array([base[0],base[1],0]); out/=np.linalg.norm(out)+1e-9
    stroke(pap,spline([base-ax*5+out*1.5,base+ax*l*.22,base+ax*l*.5,base+ax*l*.74],18),np.interp(np.linspace(0,1,18),[0,.3,.7,1],[r0*1.35,r0*1.08,r0*.92,r0*.62]),2.)
    for k in range(heads):
        a=k*2*np.pi/heads+seed*1.7; o=u*np.cos(a)+v*np.sin(a); e=tip+o*r1*(1.25 if heads>1 else 0)-ax*rg.uniform(0,l*.16); c=spline([base+ax*l*.3+o*r0*.3,base+ax*l*.62+o*r0*.42,e-ax*r1*.7],14); stroke(pap,c,np.interp(np.linspace(0,1,14),[0,.55,1],[r0*.55,r1*1.1,r1*.72]),3.2); tips.append(e+ax*r1*.02)
    TIPS[name]=np.array(tips)
b=wall([0,0,20],rad(152)); muscle('LA',b-rad(152)*2.,[*(rad(150)[:2]*13.5),49],5.6,3.0,3,1)
b=wall([0,0,20],rad(250)); muscle('LP',b-rad(250)*2.,[*(rad(247)[:2]*13.),47],5.4,2.9,3,2)
b=wall([30,-5,27],[1,-.08,-.25]); print('rv wall',b); muscle('RA',b+np.array([-1.5,0,0]),[41,-4.5,45],3.9,2.2,2,3); anchor=b
b=wall([28,-10,40],[.35,-1,-.3]); muscle('RP',b+np.array([-.4,1.4,0]),[37,-12.5,52],3.0,1.9,2,4)
b=wall([32,-6,53],[-1,0,-.05]); muscle('RS',b+np.array([1.,0,0]),b+np.array([5.5,1.,6.]),2.1,1.4,1,5)
sp0=wall([30,-5,34],[-1,0,.08]); stroke(pap,spline([sp0+np.array([-1,0,1.]),sp0*.6+anchor*.4+np.array([0,1,-1.5]),anchor+np.array([-2,0,2.])],20),np.array([3.4,2.5,2.1,2.0,2.2]+[2.3]*13+[2.8,3.4]),1.2)
f=fbm(np.stack(np.nonzero(np.abs(pap)<4),1)*h/np.array([2.6,2.6,9.]),91,2); pap[np.abs(pap)<4]+=f*1.1
C=-smin(-C,pap,3.6); say('papillary')
C=smin(C,lum,1.5)
EN=(('AO',12),('LPA',10),('RPA',10),('SVC',9.5),('IVC',11),('BR0',7),('BR1',5),('BR2',5.5),('PV0',7.4),('PV1',7.4),('PV2',7.4),('PV3',7.4))
for k,r in EN:                     # each lumen is stopped with dark blood a little way in: so nothing shows through, and the inside needs drawing only when it is open
    q=ln[k]; n=q[-1]-q[-4]; n/=np.linalg.norm(n); c=q[-1]-n*(2.5+max(4.,r*.62)); sl=box(c-r-3,c+r+3); p=pts(sl); s_=(p-c)@n; R=np.linalg.norm((p-c)-s_[...,None]*n,axis=-1); C[sl]=np.maximum(C[sl],-np.maximum(np.abs(s_)-1.1,R-r-1.5))
np.save(W+'C.npy',C)
S=np.maximum(O,-C)
# ---- clean cuts at the vessels' ends
END=[]; RAD=dict(AO=np.interp(np.linspace(0,1,60),[0,.12,.3,.55,.8,1],[13.8,14.6,14.2,13.4,12.4,11.6]),PA=np.interp(np.linspace(0,1,60),[0,.3,1],[13.2,13.6,12.6]),LPA=np.linspace(11,9.6,30),RPA=np.linspace(10.6,9.4,40),SVC=np.linspace(9.6,9.,40),IVC=np.linspace(9.8,10.6,30),BR0=np.linspace(7.2,6.4,20),BR1=np.linspace(4.9,4.1,20),BR2=np.linspace(5.6,4.9,20),**{f'PV{i}':np.full(4,ln['PVr'][i]+.9) for i in range(4)})
hrtS=np.load(W+'hrt.npy')
def cut(k,r,back):              # (only this vessel is cut: what lies beyond its end stays whole)
    line=ln[k]; n=line[-1]-line[-4]; n/=np.linalg.norm(n); c=line[-1]-n*back; END.append((c,n,r)); sl=box(c-r-9,c+r+9); p=pts(sl); s=(p-c)@n; R=np.linalg.norm((p-c)-s[...,None]*n,axis=-1); near=(R<r+3.5)&(s>-2)&(s<r+6)
    q=p.reshape(-1,3); oth=hrtS[sl].ravel().copy()
    for j in RAD:
        if j!=k: oth=np.minimum(oth,capsules(q,ln[j].astype(np.float64),RAD[j].astype(np.float64)))
    oth=oth.reshape(s.shape); near&=oth>.4; S[sl]=np.where(near,np.maximum(S[sl],np.minimum(s,oth-.4)),S[sl])
for k,r in EN: cut(k,r,2.5)
np.save(W+'S.npy',S); np.savez(W+'tips.npz',**TIPS,ends=np.array([np.r_[c,n,r] for c,n,r in END])); say('solid')
#======== s11: the beat: one field, tuned to the volumes
from sculpt import *
C=np.load(W+'C0.npy'); O=np.load(W+'O.npy'); ch={k:np.load(W+'ch'+k+'.npy') for k in ('LV','RV','LA','RA')}; ln=np.load(W+'lines.npz'); pa=np.load(W+'parts.npz')
ntrp=lambda G,p: nd.map_coordinates(G,((p-LO)/h).reshape(-1,3).T,order=1,mode='nearest').reshape(p.shape[:-1])
sm=lambda x:(lambda t:t*t*t*(t*(6*t-15)+10))(np.clip(x,0,1))
TH=np.arange(0,360,5.); ZZ=np.arange(-4,92,2.); RR=np.arange(0,80,.5)
t,z_,r=np.meshgrid(np.radians(TH),ZZ,RR,indexing='ij'); p=np.stack([r*np.cos(t),r*np.sin(t),z_],-1); c=ntrp(C,p); out=ntrp(O,p)
a=np.full(c.shape[:2],np.nan);S=a.copy();F=a.copy();E=a.copy(); rvm=nd.binary_dilation(ch['RV'],iterations=2); isrv=ntrp(rvm.astype(np.float32),p)>.5
for i in range(len(TH)):
    for j in range(len(ZZ)):
        if ZZ[j]<74 and c[i,j,0]<0: k=np.argmax(c[i,j]>0); a[i,j]=RR[k]
        e=np.where(out[i,j]<0)[0]; E[i,j]=RR[e[-1]] if len(e) else np.nan
        q=np.where((c[i,j]<0)&isrv[i,j]&(RR>8))[0]
        if len(q) and ZZ[j]<70: S[i,j]=RR[q[0]]; F[i,j]=RR[q[-1]]
print('a by height',[(int(ZZ[j]),round(float(np.nanmedian(a[:,j])),1)) for j in range(0,len(ZZ),5) if np.isfinite(a[:,j]).any()])
has=np.isfinite(S)&(np.nan_to_num(F-S)>3); print('right ventricle seen at angles',TH[has.any(1)])
def fillnan(M,s=(1.6,1.6)):
    ok=np.isfinite(M); T_=np.concatenate([M,M,M]); K_=np.isfinite(T_); i=nd.distance_transform_edt(~K_,return_distances=False,return_indices=True); T_=T_[tuple(i)]; T_=nd.gaussian_filter(T_,s); n=len(M); return T_[n:2*n]
a_=a.copy(); a_[:,ZZ<=-2]=0; j74=np.where(ZZ>=74)[0]; a_[:,j74]=np.nan; low=~np.isfinite(a_)&(ZZ[None]<12); a_[low]=0; am=fillnan(a_,(1.5,1.2)); Sm=fillnan(np.where(has,S,np.nan),(1.6,1.6)); Fm=fillnan(np.where(has,F,np.nan),(1.6,1.6)); jt=int(np.argmin(np.abs(ZZ-60))); hs=has.copy(); hs[:,jt:]=has[:,jt:jt+1]; S[:,jt+1:]=np.nan; F[:,jt+1:]=np.nan; Sm=fillnan(np.where(has,S,np.nan),(1.6,1.6)); Fm=fillnan(np.where(has,F,np.nan),(1.6,1.6)); w3=np.concatenate([hs]*3).astype(float); wR=nd.gaussian_filter(w3,(1.8,1.8))[len(TH):2*len(TH)]
def tab(M,th,z): return nd.map_coordinates(np.concatenate([M,M[:1]]),[np.degrees(th)%360/5,(z-ZZ[0])/2],order=1,mode='nearest')
H2=2.; N2=np.ceil((DIM-1)*h/H2).astype(int)+1; G=np.stack(np.meshgrid(*[LO[i]+H2*np.arange(N2[i]) for i in range(3)],indexing='ij'),-1)
ends=[ln[k][-1] for k in ('AO','LPA','RPA','SVC','IVC','BR0','BR1','BR2','PV0','PV1','PV2','PV3')]
cen=lambda k: np.array(nd.center_of_mass(ch[k]))*h+LO; cLA,cRA=cen('LA'),cen('RA')
def field(eL=.17,eR=.32,kap=.5,rvL=1.35,atr=.13,soft=1.1,rw=1.5):
    x,y,z=G[...,0],G[...,1],G[...,2]; r=np.hypot(x,y); th=np.arctan2(y,x); A_,S_,F_,w=(tab(M,th,z) for M in (am,Sm,Fm,wR))
    A_=np.maximum(A_,.0); k=1-eR; lz=1-eL; zc=np.maximum(z,-4)
    lv=lambda q: np.where(q<A_,q*k,np.sqrt((A_*k)**2+np.maximum(q*q-A_*A_,0)/lz))
    push=3.0*np.clip(w,0,1)*sm((z-6)/22); r1=lv(r)+push*sm(r/np.maximum(A_,4)-.1); Sp=lv(S_)+push; zv=80-.28*np.clip(x,-10,45); up=sm((z-(zv-26))/30.)          # the outflow keeps more of its width
    ka=kap+(1-kap)*np.maximum(up*.12,1-sm((z+2)/34)); Fp=Sp+ka*(F_-S_)
    rr=np.where(r<S_,r1,np.where(r<F_,Sp+ka*(r-S_),Fp+np.minimum(r-F_,4.5)*rw+np.maximum(r-F_-4.5,0))); beyond=sm((r-(S_-3))/6.)*w
    r2=r1*(1-beyond)+rr*beyond
    far=sm((r-E_o)/14.) if False else 0
    s=r2/np.maximum(r,1e-6); ux,uy=x*(s-1),y*(s-1); uz=-eL*zc*(1+(rvL-1)*beyond)
    Wv=1-sm((z-(zv-7))/14.); over=sm((z-zv)/44.); drop=-eL*zv*(1+(rvL-1)*sm((x-22)/18.))*(1-over)*(z>zv-20)+0
    uz=np.where(z<zv,uz,0)*1.; uzA=np.where(z<zv,-eL*zc*(1+(rvL-1)*np.maximum(beyond,sm((x-22)/18.))),drop); uz=uz*Wv+uzA*(1-Wv)
    Wr=1-sm((z-(zv-8))/(14+22*sm((x-14)/20.))); U=np.stack([ux*Wr,uy*Wr,uz],-1)
    # the ends of the vessels hold still: the heart hangs from them
    fix=np.ones(r.shape)
    for e in ends: fix*=sm((np.linalg.norm(G-e,axis=-1)-7)/26.)
    U*=fix[...,None]
    sg=np.clip(z/80,0,1); K_=(11*(1-sg)-4*sg)*(1-.6*sm((r-(S_-4))/18.)*w)*(1-sm((z-(zv-4))/26.))*fix
    A2=np.zeros_like(U)
    for c0,q in ((cLA,22),(cRA,23)): d=np.linalg.norm(G-c0,axis=-1); f=(1-sm((d-q)/22.))*sm((z-zv+2)/13.); A2-=(G-(c0-np.array([0,0,7])))*(atr*f)[...,None]
    for c0 in (cL_ear,cR_ear): d=np.linalg.norm(G-c0,axis=-1); A2-=(G-c0)*(.16*(1-sm((d-8)/14.))*sm((z-zv+4)/10.))[...,None]
    A2*=fix[...,None]
    g3=lambda M: nd.gaussian_filter(M,soft); U=np.stack([g3(U[...,i]) for i in range(3)],-1); K_=g3(K_); A2=np.stack([g3(A2[...,i]) for i in range(3)],-1); return U.astype(np.float32),K_.astype(np.float32),A2.astype(np.float32)
le,re=pa['le'],pa['re']; mc=lambda E: np.array(nd.center_of_mass(E<0))*h+LO; cL_ear,cR_ear=mc(le),mc(re); print('ears at',cL_ear,cR_ear)
M2={k:ntrp(ch[k].astype(np.float32),G) for k in ch}; g=Z['g']; M2['wallL']=ntrp((g==1).astype(np.float32),G); M2['wallR']=ntrp((g==2).astype(np.float32),G)
def vol(U):
    J=np.zeros(U.shape[:3]+(3,3)); 
    for i in range(3):
        for j,d in enumerate(np.gradient(U[...,i],H2)): J[...,i,j]=d
    J+=np.eye(3); D=np.linalg.det(J); return {k:round(float((m*D).sum()*H2**3/1000),1) for k,m in M2.items()},float(D[(M2['wallL']+M2['wallR'])>.5].min())
if __name__=='__main__' and len(sys.argv)>1:
    U,K_,A2=field(eR=.34,kap=.5,rw=1.9,rvL=1.85,soft=1.3); np.savez(W+'beat.npz',U=U,K=K_,A=A2,H2=H2,LO=LO); v0=vol(np.zeros(G.shape,np.float32))[0]; print('rest',v0); print('systole',vol(U)); print('kick',vol(A2))
elif __name__=='__main__':
    v0=vol(np.zeros(G.shape,np.float32))[0]; print('rest',v0)
    for kap in (.3,.4,.5):
        U,K_,A2=field(kap=kap); v,m=vol(U); print(kap,'end of systole',v,'min det',round(m,2),'LV out',round(v0['LV']-v['LV'],1),'RV out',round(v0['RV']-v['RV'],1))
    va,m=vol(A2); print('atrial kick',va)
#======== s12: surfaces, thinned; the cut
# the solid's skin: made, thinned, cut in two along y = 0 (heart frame), the cut faces filled
from sculpt import *; from skimage import measure; import fast_simplification as fs, trimesh
from scipy.spatial import Delaunay
NEXT=int(sys.argv[1]) if len(sys.argv)>1 else 58000; NINT=int(sys.argv[2]) if len(sys.argv)>2 else 40000
S=np.load(W+'S.npy'); S=nd.gaussian_filter(S,.6)
V,F,N,_=measure.marching_cubes(S,0.); V=V*h+LO; F=F[:,::-1] if True else F; say('skin',len(F))
m=trimesh.Trimesh(V,F,process=False); 
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
def parts(n,F): e=np.concatenate([F[:,[0,1]],F[:,[1,2]]]); return connected_components(coo_matrix((np.ones(len(e),bool),(e[:,0],e[:,1])),(n,n)),directed=False)[1]
c=parts(len(V),F); k=np.bincount(c[F[:,0]]); o=np.argsort(k)[::-1]; print('pieces',[(int(k[i]),V[c==i].mean(0).round(0).tolist()) for i in o[:8]])
def sub(V,F,keep): F=F[keep]; u,i=np.unique(F,return_inverse=True); return V[u],i.reshape(-1,3)
sgn=lambda V,F: np.einsum('ij,ij->i',V[F[:,0]],np.cross(V[F[:,1]],V[F[:,2]])).sum()/6
two=[sub(V,F,c[F[:,0]]==i) for i in o[:2]]; two.sort(key=lambda x:-abs(sgn(*x))); ext,inn=two; print('volumes',sgn(*ext)/1000,sgn(*inn)/1000)
flip=sgn(*ext)<0
def thin(P,n):
    v,f=P[0].astype(np.float32),P[1].astype(np.int32)
    for ag in (4.,6.,7.,8.,8.,8.):
        if len(f)<n*1.03: break
        v,f=fs.simplify(v,f,target_count=n,agg=ag); e=len(np.unique(f)); print('  ',len(f),'euler',e-len(f)//2)
    f=f[:,::-1] if flip else f; return v.astype(float),f
ext=thin(ext,NEXT); inn=thin(inn,NINT); say('thinned',len(ext[1]),len(inn[1]))
def normals(V,F):               # smooth, weighted by angle
    n=np.zeros_like(V); a,b,c=V[F[:,0]],V[F[:,1]],V[F[:,2]]; fn=np.cross(b-a,c-a); fn/=np.linalg.norm(fn,axis=1)[:,None]+1e-12
    for i,(p,q,r) in enumerate(((a,b,c),(b,c,a),(c,a,b))): u=q-p;v=r-p; w=np.arccos(np.clip((u*v).sum(1)/(np.linalg.norm(u,axis=1)*np.linalg.norm(v,axis=1)+1e-12),-1,1)); np.add.at(n,F[:,i],fn*w[:,None])
    return n/(np.linalg.norm(n,axis=1)[:,None]+1e-12)
def cut(V,F,N,eps=1e-6):         # both sides of y = 0, each with its own copy of the points on the cut; edges of the cut as pairs of (positions)
    y=V[:,1].copy(); y[np.abs(y)<1e-4]=1e-4; s=y>0; k=s[F].sum(1); keep={1:[F[k==3]],0:[F[k==0]]}; nv=[];nn=[];memo={};segs=[]
    def mid(a,b):
        key=(min(a,b),max(a,b))
        if key not in memo: t=y[a]/(y[a]-y[b]); p=V[a]+(V[b]-V[a])*t; p[1]=0; q=N[a]+(N[b]-N[a])*t; memo[key]=len(V)+len(nv); nv.append(p); nn.append(q/np.linalg.norm(q))
        return memo[key]
    ext1=[];ext0=[]
    for f in F[(k==1)|(k==2)]:
        up=s[f]; lone=1 if up.sum()==1 else 0; i=int(np.where(up==bool(lone))[0][0]); a,b,c=f[i],f[(i+1)%3],f[(i+2)%3]; p,q=mid(a,b),mid(a,c); L=[[a,p,q]]; R=[[p,b,c],[p,c,q]]
        (ext1 if lone else ext0).extend(L); (ext0 if lone else ext1).extend(R); segs.append((p,q) if lone else (q,p))      # (runs with the front side's rim)
    V2=np.r_[V,np.array(nv)]; N2=np.r_[N,np.array(nn)]
    return V2,N2,np.array(np.concatenate(keep[1]+[np.array(ext1)])),np.array(np.concatenate(keep[0]+[np.array(ext0)])),np.array(segs)
out={}
for name,(V,F) in (('ext',ext),('inn',inn)):
    N=normals(V,F); V2,N2,Ff,Fb,sg=cut(V,F,N); side=np.r_[np.ones(len(Ff),int),np.zeros(len(Fb),int)]; F2=np.r_[Ff,Fb]
    # crumbs of the back that belong to the vessels in front go with the front
    if name=='ext':
        cc=parts(len(V2),Fb); kk=np.bincount(cc[Fb[:,0]]); big=np.argmax(kk); crumb=cc[Fb[:,0]]!=big; print('crumbs',crumb.sum(),[V2[Fb[cc[Fb[:,0]]==i]].reshape(-1,3).mean(0).round(0).tolist() for i in np.where((kk>0)&(np.arange(len(kk))!=big))[0]][:6]); side[len(Ff):][crumb]=1
        crumbv=np.zeros(len(V2),bool); crumbv[Fb[crumb].ravel()]=True; sg=sg[~(crumbv[sg[:,0]]&crumbv[sg[:,1]])]
    out[name]=(V2,N2,F2,side,sg); print(name,len(V2),len(F2),'front',(side==1).sum(),'rim',len(sg))
# ---- the cut face: points of both rims and a net inside them
E=out['ext']; I=out['inn']; pe=E[0][E[4]]; pi=I[0][I[4]]; seg=np.r_[pe,pi][:,:,[0,2]]; pt=seg.reshape(-1,2); key=np.round(pt*2000).astype(np.int64); _,ix,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); P2=pt[ix]; ed=inv.ravel().reshape(-1,2); ed=ed[ed[:,0]!=ed[:,1]]
gx,gz=np.meshgrid(np.arange(-50,75,3.2),np.arange(-6,140,2.8)); q=np.c_[(gx+(np.arange(gx.shape[0])%2)[:,None]*1.6).ravel(),gz.ravel()]; gi=lambda G,q: nd.map_coordinates(G,np.stack([(q[:,0]-LO[0])/h,np.full(len(q),-LO[1]/h),(q[:,1]-LO[2])/h]),order=1)
q=q[gi(S,q)<-1.2]; 
def fill(P2,ed):
    for it in range(6):          # every piece of rim must be an edge of the net: the ones that are not are halved
        T=Delaunay(P2); s=T.simplices; have=set(map(tuple,np.sort(np.concatenate([s[:,[0,1]],s[:,[1,2]],s[:,[2,0]]]),1).tolist())); miss=[i for i,e in enumerate(np.sort(ed,1).tolist()) if tuple(e) not in have]
        if not miss: break
        return T.simplices,len(miss)
    return s,0
T,miss=fill(np.r_[P2,q],ed); PP=np.r_[P2,q]; ce=PP[T].mean(1); a_,b_=P2[ed[:,0]],P2[ed[:,1]]; inside=np.zeros(len(ce),bool)
for i in range(0,len(ce),2000):    # inside the rims: how often a line to the right crosses them
    c_=ce[i:i+2000,None]; up=(a_[None,:,1]>c_[...,1])!=(b_[None,:,1]>c_[...,1]); xs=a_[None,:,0]+(c_[...,1]-a_[None,:,1])*(b_-a_)[None,:,0]/np.where(up,(b_-a_)[None,:,1],1); inside[i:i+2000]=((up&(xs>c_[...,0])).sum(1)%2)==1
T=T[inside]
a=PP[T]; u_,w_=a[:,1]-a[:,0],a[:,2]-a[:,0]; ar=u_[:,0]*w_[:,1]-u_[:,1]*w_[:,0]; T=T[np.abs(ar)>1e-5]; ar=ar[np.abs(ar)>1e-5]; T=np.where((ar>0)[:,None],T,T[:,::-1]); print('cut face',len(T),'rim pieces missing',miss,'of',len(ed))
cap=(np.c_[PP[:,0],np.zeros(len(PP)),PP[:,1]],T)
np.savez(W+'mesh.npz',eV=E[0],eN=E[1],eF=E[2],eS=E[3],iV=I[0],iN=I[1],iF=I[2],iS=I[3],cV=cap[0],cF=cap[1]); say('written')
#======== s13e: the outside's pictures: colour, relief, fibres
from paint import *
RES=int(sys.argv[1]) if len(sys.argv)>1 else 2048
M=np.load(W+'mesh.npz')
V,N,F,side=M['eV'],M['eN'],M['eF'],M['eS']
# front and back each with its own points
u1,f1=np.unique(F[side==1],return_inverse=True); u0,f0=np.unique(F[side==0],return_inverse=True); V=np.r_[V[u1],V[u0]]; N=np.r_[N[u1],N[u0]]; F=np.r_[f1.reshape(-1,3),f0.reshape(-1,3)+len(u1)]; sv=np.r_[np.ones(len(u1),int),np.zeros(len(u0),int)]
vm,ix,uv,(aw,ah)=unwrap(V,N,F,RES,pad=5); uv=uv*np.array([aw,ah])*(1 if uv.max()<=1.01 else 1/np.array([aw,ah])); sc=RES/max(aw,ah); uv=uv*sc
V=V[vm];N=N[vm];sv=sv[vm]; say('unwrapped',len(V))
tri,bc=raster(uv.astype(np.float64),ix,(RES,RES)); ok=tri>=0; print('texels',ok.sum(),round(ok.mean(),2)); t=tri[ok]; b=bc[ok]; w=np.c_[1-b.sum(1),b].astype(np.float32); w=np.clip(w,0,1); w/=w.sum(1)[:,None]
p=np.einsum('ij,ijk->ik',w,V[ix[t]]).astype(np.float32); n=np.einsum('ij,ijk->ik',w,N[ix[t]]); n=(n/(np.linalg.norm(n,axis=1)[:,None]+1e-9)).astype(np.float32)
area=np.linalg.norm(np.cross(V[ix[:,1]]-V[ix[:,0]],V[ix[:,2]]-V[ix[:,0]]),axis=1).sum()/2; print('mm a texel',np.sqrt(area/ok.sum()))
# ---- up or down to the sculpted skin
d=np.zeros(len(p),np.float32)
for _ in range(4): q=p+n*d[:,None]; s=ntrp(S,q); s2=ntrp(S,q+n*.4); g_=np.clip((s2-s)/.4,.35,1.2); d=np.clip(d-s/g_,-2.2,2.2)
hp=p+n*d[:,None]; say('relief',np.percentile(d,[1,50,99]))
gn=np.stack([ntrp(S,hp+.5*np.eye(3,dtype=np.float32)[k])-ntrp(S,hp-.5*np.eye(3,dtype=np.float32)[k]) for k in range(3)],1); gn/=np.linalg.norm(gn,axis=1)[:,None]+1e-6
R_=paint(hp,gn,d); C,re_,ao,fat,isvess,isear,va,vv,sa,sv_,atr=(R_[k] for k in ('C','re','ao','fat','isvess','isear','va','vv','sa','sv','atr'))
np.savez(W+'ext_mesh.npz',V=V,N=N,F=ix,uv=uv/RES,side=sv)
im=np.zeros((RES,RES,3),np.float32); im[ok]=np.sqrt(lin(C)); im=fill(im,ok); hh_=np.zeros((RES,RES),np.float32); HM=.5; hh_[ok]=np.clip(re_/HM*.5+.5,0,1); hh_=fill(hh_,ok); a_=np.zeros((RES,RES),np.float32); a_[ok]=ao; a_=fill(a_,ok)
Image.fromarray((np.clip(im,0,1)*255+.5).astype(np.uint8)).save(W+'ext_col.png'); Image.fromarray((hh_*255+.5).astype(np.uint8)).save(W+'ext_hgt.png'); Image.fromarray((np.clip(a_,0,1)*255).astype(np.uint8)).save(W+'ext_ao.png'); np.save(W+'ext_fat.npy',fat); say('pictures')
# how open each corner lies
q=V.astype(np.float32); d=np.zeros(len(q),np.float32); s=ntrp(S,q); gv_=np.stack([ntrp(S,q+1.*np.eye(3,dtype=np.float32)[k])-ntrp(S,q-1.*np.eye(3,dtype=np.float32)[k]) for k in range(3)],1); gv_/=np.linalg.norm(gv_,axis=1)[:,None]+1e-6; av=np.zeros(len(q),np.float32)
for r_,wt in ((2.,.3),(4.5,.3),(9.,.25),(13.,.15)): av+=wt*np.clip(ntrp(far,q+gv_*r_)/r_,0,1)
np.save(W+'ext_vao.npy',av)
#======== s14: the pictures of the inside and the cut face
# the inside and the cut face: their pictures; and for every corner how open it lies and how much of the key light reaches it (in the pose it is seen in)
from s13 import *
M=np.load(W+'mesh.npz'); S=nd.gaussian_filter(np.load(W+'S.npy'),.6); C_=np.load(W+'C.npy'); hrt=np.load(W+'hrt.npy'); O=np.load(W+'O.npy'); Vd=np.load(W+'Vd.npy'); far=np.minimum(S,14)
V,N,F,side=M['iV'],M['iN'],M['iF'],M['iS']; RES=1024
u1,f1=np.unique(F[side==1],return_inverse=True); u0,f0=np.unique(F[side==0],return_inverse=True); V=np.r_[V[u1],V[u0]]; N=np.r_[N[u1],N[u0]]; F=np.r_[f1.reshape(-1,3),f0.reshape(-1,3)+len(u1)]; sv=np.r_[np.ones(len(u1),int),np.zeros(len(u0),int)]
vm,ix,uv,(aw,ah)=unwrap(V,N,F,RES,pad=4,cost=3.); uv=uv*np.array([aw,ah])*(1 if uv.max()<=1.01 else 1/np.array([aw,ah])); uv=uv*(RES/max(aw,ah)); V=V[vm];N=N[vm];sv=sv[vm]; say('unwrapped',len(V))
tri,bc=raster(uv.astype(np.float64),ix,(RES,RES)); ok=tri>=0; t=tri[ok]; b=bc[ok]; w=np.clip(np.c_[1-b.sum(1),b],0,1).astype(np.float32); w/=w.sum(1)[:,None]
p=np.einsum('ij,ijk->ik',w,V[ix[t]]).astype(np.float32); n=np.einsum('ij,ijk->ik',w,N[ix[t]]); n=(n/(np.linalg.norm(n,axis=1)[:,None]+1e-9)).astype(np.float32)
area=np.linalg.norm(np.cross(V[ix[:,1]]-V[ix[:,0]],V[ix[:,2]]-V[ix[:,0]]),axis=1).sum()/2; print('mm a texel',np.sqrt(area/ok.sum()),'filled',ok.mean())
d=np.zeros(len(p),np.float32)
for _ in range(4): q=p+n*d[:,None]; s=ntrp(S,q); s2=ntrp(S,q+n*.4); g_=np.clip((s2-s)/.4,.35,1.2); d=np.clip(d-s/g_,-2.2,2.2)
hp=p+n*d[:,None]; I3=np.eye(3,dtype=np.float32); gn=np.stack([ntrp(S,hp+.5*I3[k])-ntrp(S,hp-.5*I3[k]) for k in range(3)],1); gn/=np.linalg.norm(gn,axis=1)[:,None]+1e-6; say('relief',np.percentile(d,[1,50,99]))
near_=np.clip(ntrp(far,hp+gn*1.2)/1.2,0,1); cav=np.clip(ntrp(far,hp+gn*3.5)/3.5,0,1)
# which room: the nearest of the four chambers, or a vessel's bore
R4=['LV','RV','LA','RA']; dc=np.stack([ntrp(np.minimum(nd.distance_transform_edt(np.load(W+f'ch{k}.npy')<.5)*h,40).astype(np.float32),hp) for k in R4],1); lum=ntrp(np.load(W+'lum.npy'),hp); room=np.argmin(dc,1); ves=ss(-lum,-1.4,.4)*ss(np.min(dc,1),.5,3.5); say('rooms',np.bincount(room))
tp=np.load(W+'tips.npz'); tips=np.concatenate([tp[k] for k in ('LA','LP','RA','RP','RS')]); dt=cKDTree(tips).query(hp)[0]
n1=fbm(hp/11.,201,3); n2=fbm(hp/3.1,202,3); n3=fbm(hp/.9,203,2); strand,a0=lic(hp,gn,1.5,7.,12,211); strand=np.clip(strand/.17,-1.6,1.6)
B3=lambda c: np.broadcast_to(rgb(c),(len(p),3))
ridge=cav*(1-.0*n1)
lv=mix(mix(B3('#5a1a15'),B3('#96463a'),ss(ridge,.25,.85)),B3('#c48a78'),np.clip(ss(hp[:,2],38,72)*.62+.30*n1+.16*n2,0,.85)); rv=mix(mix(B3('#561a16'),B3('#8f4236'),ss(ridge,.25,.85)),B3('#bd8070'),np.clip(ss(hp[:,2],46,74)*.45+.30*n1+.16*n2,0,.8))
la=mix(B3('#b57464'),B3('#ddb09c'),np.clip(.5+.7*n1+.25*n2,0,1)); ra=mix(mix(B3('#7a3229'),B3('#a85e4e'),ss(ridge,.3,.9)),B3('#cd9a88'),np.clip(.25+.6*n1+.2*n2,0,.8))
C=np.stack([lv,rv,la,ra],1)[np.arange(len(p)),room]; C=C*(1+.10*strand[:,None]*(1-ves)[:,None]+.05*n3[:,None])
C=mix(C,mix(B3('#c9977e'),B3('#e2bfa4'),np.clip(.5+.8*n1+.3*n2,0,1)),ves*.9)
C=mix(C,B3('#e8d2be'),np.exp(-(dt/3.2)**2)*.85)                       # the papillary muscles' tips turn to tendon
rings=[(np.array([0,0,79.8]),17.),(np.array([42.5,0,68.2]),19.)]
for c_,r_ in rings: R=np.linalg.norm((hp-c_)*np.array([1,1,1.6]),axis=1); C=mix(C,B3('#dcbfa9'),np.exp(-((R-r_)/3.2)**2)*.55*ss(np.abs(hp[:,2]-c_[2]),7,1))
E_=tp['ends']; plug=np.zeros(len(p),np.float32); end_=np.zeros(len(p),np.float32)
for e in E_: c_,nn,r_=e[:3],e[3:6],e[6]; s=(hp-c_)@nn; R=np.linalg.norm(hp-c_-s[:,None]*nn,axis=1); m=(R<r_+2)&(s>-26)&(s<1); end_=np.maximum(end_,m*ss(s,-24,-14.)); 
C=mix(C,B3('#2a0807'),end_*.9)
C=C*(1-.55*(1-near_)-.25*(1-cav))[:,None]; C=np.clip(C,0,1); say('colour')
fib_=np.zeros((2*RES,RES),np.float32); gl,_=lic(hp+5.,gn,1.1,15.,20,231); a=np.zeros((RES,RES),np.float32); a[ok]=ss(gl/np.std(gl),.35,2.)*(1-ves)*(1-np.exp(-(dt/4)**2))*np.where(room<2,1.,.5)*(1-end_); fib_[:RES]=fill(a,ok)
re_=d+.05*strand*(1-ves)+.05*n2+.015*n3; HM=.5
im=np.zeros((2*RES,RES,3),np.float32); hh_=np.full((2*RES,RES),.5,np.float32); a=np.zeros((RES,RES,3),np.float32); a[ok]=np.sqrt(lin(C)); im[:RES]=fill(a,ok); a=np.zeros((RES,RES),np.float32); a[ok]=np.clip(re_/HM*.5+.5,0,1); hh_[:RES]=fill(a,ok)
# ================================================================ the cut face, laid flat: x across (from the septum's side to the right heart), z up
cV,cF=M['cV'],M['cF']; x0,z0=cV[:,0].min()-2,cV[:,2].min()-2; SC=(RES-4)/max(np.ptp(cV[:,0])+4,np.ptp(cV[:,2])+4); print('cut face',np.ptp(cV[:,0]),np.ptp(cV[:,2]),'mm a texel',1/SC); cuv=np.c_[(cV[:,0]-x0)*SC+2,(cV[:,2]-z0)*SC+2]
gx,gy=np.meshgrid(np.arange(RES)+.5,np.arange(RES)+.5); q=np.c_[((gx-2)/SC+x0).ravel(),np.zeros(RES*RES),((gy-2)/SC+z0).ravel()].astype(np.float32); s=ntrp(S,q); m=s<.9; p=q[m]; hh=ntrp(hrt,p); cc=ntrp(C_,p); oo=ntrp(O,p); vd=ntrp(Vd,p); s=s[m]
g=Z['g']; idx=nd.distance_transform_edt(~np.isin(g,[1,2,3,4,5,6,18,19,20,21,22,23,24]),return_distances=False,return_indices=True).astype(np.int16); vi=np.clip(np.round((p-LO)/h).astype(int),0,DIM-1); j=idx[:,vi[:,0],vi[:,1],vi[:,2]].astype(int); lb=g[j[0],j[1],j[2]]; del idx
n1=fbm(p/11.,301,3); n2=fbm(p/2.6,302,3); n3=fbm(p/.8,303,2); up=np.zeros_like(p); up[:,1]=1; l1,a0=lic(p,up,2.0,1.,2,311); l2,_=lic(p,up,1.7,9.,14,312); l3,_=lic(p+9.,up,.7,12.,12,313)
inpl=ss(a0,.35,.8); grain=np.clip(l1/.17,-1.6,1.6)*(1-inpl)*.9+np.clip(l2/.17,-1.6,1.6)*inpl; big=np.clip(l3/.17,-1.6,1.6); B3=lambda c: np.broadcast_to(rgb(c),(len(p),3))
k=np.clip(.47+.25*grain+.21*big+.42*n1+.16*n2,0,1); C=mix(mix(B3('#4f1813'),B3('#8b3529'),ss(k,0,.55)),B3('#b87260'),ss(k,.6,1.15)); C=mix(C,C*np.array([1.05,.95,.93],np.float32),(lb==2)*1.)
atr=np.isin(lb,[3,4]+list(range(18,25))).astype(np.float32); C=mix(C,mix(B3('#8a4236'),B3('#c98c78'),np.clip(.5+.25*grain+.4*n1,0,1)),atr*.85)
fat=ss(hh,.05,.45); c2=cells(p/2.1+7,42); C=mix(C,mix(B3('#b7743c'),B3('#ecca90'),np.clip(.72-(c2[:,0]-.5)*.6+.5*n2,0,1))*(1-.25*np.exp(-((c2[:,1]-c2[:,0])/.09)**2))[:,None],fat)
wall=ss(-vd,-.15,.15)*(hh>-.8); blood=ss(-vd,.35,.6)*(hh>-.8); C=mix(C,B3('#e2b9a0'),wall*.9); C=mix(C,B3('#3a0a0a'),blood)
gv=np.isin(lb,[5,6])*ss(hh,-1.6,-.2); C=mix(C,B3('#e6c9ad')*(1+.12*grain[:,None]*.6),np.isin(lb,[5,6])*.9)
C=mix(C,B3('#ddb3a0'),np.exp(-(np.maximum(cc-.0,0)/.55)**2)*.75*(1-fat)); C=mix(C,B3('#d9a68c'),np.exp(-((hh+.15)/.28)**2)*.6*(1-atr*.5))           # the smooth lining, the thin skin outside
for c_,r_ in rings: R=np.linalg.norm((p-c_)*np.array([1,1,.55]),axis=1); C=mix(C,B3('#e3cdb8'),np.exp(-((R-r_-1.5)/2.6)**2)*.8*ss(np.abs(p[:,2]-c_[2]),7.5,2)*(1-fat))
C=np.clip(C*(1+.05*n3[:,None]),0,1); a=np.zeros((RES*RES,3),np.float32); a[m]=np.sqrt(lin(C)); im[RES:]=fill(a.reshape(RES,RES,3),m.reshape(RES,RES)); a=np.zeros(RES*RES,np.float32); a[m]=np.clip((.07*grain+.05*big+.05*n2-fat*(c2[:,0]-.5)*.18-blood*.4)/HM*.5+.5,0,1); hh_[RES:]=fill(a.reshape(RES,RES),m.reshape(RES,RES)); say('cut face'); gl,_=lic(p+5.,up,1.1,13.,18,331); g2_,_=lic(p,up,1.3,1.,2,332); a=np.zeros(RES*RES,np.float32); a[m]=np.clip(ss(gl/np.std(gl),.35,2.)*inpl+ss(g2_/np.std(g2_),.8,2.2)*(1-inpl),0,1)*(1-fat)*(1-wall)*(1-np.isin(lb,[5,6]))*np.exp(-(np.maximum(.5-cc,0)/.4)**2); fib_[RES:]=fill(a.reshape(RES,RES),m.reshape(RES,RES)); Image.fromarray((np.clip(fib_,0,1)*255).astype(np.uint8)).save(W+'int_fib.png')
Image.fromarray((np.clip(im,0,1)*255+.5).astype(np.uint8)).save(W+'int_col.png'); Image.fromarray((hh_*255+.5).astype(np.uint8)).save(W+'int_hgt.png')
np.savez(W+'int_mesh.npz',V=V,N=N,F=ix,uv=uv/np.array([RES,2*RES]),side=sv,cV=cV,cF=cF,cuv=(cuv+np.array([0,RES]))/np.array([RES,2*RES]))
#======== s15: valves and cords
# the valves and their cords: closed as at the start of a beat, and how far each point goes when they stand open
from sculpt import *; import importlib.util
S=nd.gaussian_filter(np.load(W+'S.npy'),.6); ln=np.load(W+'lines.npz'); tp=np.load(W+'tips.npz'); ntrp=lambda G,p: nd.map_coordinates(G,((np.asarray(p)-LO)/h).reshape(-1,3).T,order=1,mode='nearest').reshape(np.shape(p)[:-1])
nrm=lambda v: np.asarray(v,float)/(np.linalg.norm(v)+1e-12)
def ring(c,a,rmax,ref,harm=4,grow=.8):  # the wall round a valve: how far it stands from the centre, by the angle, smoothed
    a=nrm(a); u=nrm(np.asarray(ref)-np.dot(ref,a)*a); v=np.cross(a,u); th=np.arange(0,360,3.)*np.pi/180; r=np.arange(3,rmax,.25); P=c+(np.cos(th)[:,None,None]*u+np.sin(th)[:,None,None]*v)*r[None,:,None]; s=ntrp(S,P)<0; k=np.where(s.any(1),r[np.argmax(s,1)],np.nan); k=np.where(np.isfinite(k),k,np.nanmedian(k)); md=np.median(k); k=np.clip(k,md*.82,md*1.2)
    f=np.fft.rfft(k); f[harm+1:]=0; R=np.fft.irfft(f,len(k)); print('ring',np.round([np.median(k),R.min(),R.max()],1)); return lambda t: (lambda q: c+((np.cos(t)*q)[:,None]*u+(np.sin(t)*q)[:,None]*v))(np.interp(np.mod(t,2*np.pi),np.r_[th,2*np.pi],np.r_[R,R[0]])+grow), a,u,v
def shell(P,Q,th,col,tag,up):   # a sheet given at two moments (nu, nv, 3), made a thin closed skin
    nu,nv=P.shape[:2]; out=[]
    for X in (P,Q): du=np.gradient(X,axis=0);dv=np.gradient(X,axis=1); n=np.cross(du,dv); n/=np.linalg.norm(n,axis=-1)[...,None]+1e-9; n*=up; t=th[...,None]*n*.5; out.append(np.concatenate([(X+t).reshape(-1,3),(X-t).reshape(-1,3)]))
    I=np.arange(nu*nv).reshape(nu,nv); a,b,c,d=I[:-1,:-1],I[1:,:-1],I[1:,1:],I[:-1,1:]; F=np.concatenate([np.stack([a,b,c],-1).reshape(-1,3),np.stack([a,c,d],-1).reshape(-1,3)]); m=nu*nv; F2=F[:,::-1]+m; e=np.concatenate([np.stack([I[:-1,-1],I[1:,-1]],1),np.stack([I[-1,:-1],I[-1,1:]],1)[:,::-1]*0+np.stack([I[-1,1:],I[-1,:-1]],1)[:, ::-1]]); rim=np.concatenate([np.c_[e[:,0],e[:,1],e[:,1]+m],np.c_[e[:,0],e[:,1]+m,e[:,0]+m]])
    F=np.concatenate([F,F2,rim[:,::-1]]); 
    if up<0: F=F[:,::-1]
    return out[0],out[1]-out[0],F,np.concatenate([col.reshape(-1,3)]*2),np.full(2*m,tag)
rgb=lambda c: np.array([int(c[i:i+2],16)/255 for i in (1,3,5)]); MESH=[]
sst=lambda x:(lambda t:t*t*(3-2*t))(np.clip(x,0,1))
def avvalve(c,a,rmax,ref,leaves,bow,dip,groups,seed):
    at,a,u,v=ring(np.array(c,float),a,rmax,ref); rg=np.random.default_rng(seed); dn=-a; edge=[]        # a: up, towards the atrium
    comm=[np.radians(l[0]) for l in leaves]; cen=np.array(c)+u*bow[0]+v*bow[1]+dn*dip
    # where the leaves meet: from each commissure to the middle, and there on
    for li,(p0,p1,length,lobes,deep) in enumerate(leaves):
        nu=24; nv=9; s=np.linspace(0,1,nu); ph=np.radians(p0+(p1-p0)*s); A=at(ph); C0=at(np.radians([p0]))[0]; C1=at(np.radians([p1]))[0]; way=np.where(s[:,None]<.5,C0+(cen-C0)*sst(2*s)[:,None],cen+(C1-cen)*sst(2*s-1)[:,None]) if len(leaves)>2 else None
        if way is None: q=s; mid=cen; way=((1-q)**2)[:,None]*C0+(2*q*(1-q))[:,None]*(2*mid-.5*(C0+C1))+(q**2)[:,None]*C1; way=way+dn*(dip*.25*np.sin(np.pi*q))[:,None]
        sc=1-.16*np.abs(np.sin(np.pi*lobes*s))**.7*0-.20*(1-np.abs(np.sin(np.pi*lobes*s))**.5)*np.sin(np.pi*s)**.4; L=length*np.sin(np.pi*np.clip(s,.0,1))**.42*sc+1.2; t=np.linspace(0,1,nv)
        inn=way-A; span=np.maximum(np.linalg.norm(inn,axis=1),.05); hang=np.clip(L-span*1.02,1.4,5.5)*np.sin(np.pi*s)**.5+.4; tot=span+hang; P=np.zeros((nu,nv,3)); Q=P.copy(); out=nrm(np.array([0,0,0.1])+0*a)
        rad=A-np.array(c); rad-=(rad@a)[:,None]*a; rad/=np.linalg.norm(rad,axis=1)[:,None]+1e-9
        for j,x in enumerate(t):
            y=x*tot; k=np.minimum(y/span,1); over=np.maximum(y-span,0); belly=np.sin(np.pi*k)*span*(-.10); P[:,j]=A+inn*k[:,None]+a*belly[:,None]*-1*.9+dn*over[:,None]+inn/span[:,None]*(-.35*np.minimum(over,1))[:,None]*1.0
            g=x*L; Q[:,j]=A-rad*(1.2+.24*g*deep-.0*g)[:,None]*np.minimum(x*3,1)+dn*(g*(1-.10*x))[:,None]+a*0
        fre=lobes*2*np.pi*s; P+= (dn*(.35*np.sin(3*fre+1))[:,None])[:,None]*(t**3)[None,:,None]; Q+=(rad*(.9*np.sin(fre*1.5+li))[:,None])[:,None]*(t**2)[None,:,None]
        th=np.interp(t,[0,.15,.7,1],[1.5,.95,.8,1.35])[None]*np.ones((nu,1)); base,free=rgb('#b98573'),rgb('#ead3bd'); col=base+(free-base)*np.clip(np.linspace(-.1,1.25,nv),0,1)[None,:,None]*np.ones((nu,1,1)); col=col*(1+.05*fbm(P.reshape(-1,3)/2.3,seed+li,2).reshape(nu,nv,1)*2)
        MESH.append(shell(P,Q,th,col,0,1)); edge.append((ph,s,P,Q))
    return edge,at
def tube(path,path2,r,col,tag,k=4):
    n=len(path); out=[]
    for X in (path,path2):
        T=np.gradient(X,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]+1e-9; w=nrm(np.cross(T[n//2],[.3,.5,.8])); N1=w-(T@w)[:,None]*T; N1/=np.linalg.norm(N1,axis=1)[:,None]+1e-9; N2=np.cross(T,N1); a=np.arange(k)*2*np.pi/k; out.append((X[:,None]+(np.cos(a)[None,:,None]*N1[:,None]+np.sin(a)[None,:,None]*N2[:,None])*r[:,None,None]).reshape(-1,3))
    I=np.arange(n*k).reshape(n,k); J=np.roll(I,-1,1); F=np.concatenate([np.stack([I[:-1],J[:-1],J[1:]],-1).reshape(-1,3),np.stack([I[:-1],J[1:],I[1:]],-1).reshape(-1,3)]); return out[0],out[1]-out[0],F,np.repeat(col[None],n*k,0),np.full(n*k,tag)
def cords(edges,tips,share,num,seed):   # share(edge index, s) -> which group of tips holds it
    rg=np.random.default_rng(seed); n_=0
    for li,(ph,s,P,Q) in enumerate(edges):
        nu,nv=P.shape[:2]; m=num[li]
        for i in range(m):
            q=.05+.90*(i+.5+rg.uniform(-.25,.25))/m; g=share(li,q); T=tips[g]; iu=q*(nu-1); row=nv-1 if i%4 else int(nv*rg.uniform(.58,.72)); at_=lambda X: (X[int(iu),row]*(1-iu%1)+X[min(int(iu)+1,nu-1),row]*(iu%1)); e0,e1=at_(P),at_(Q); d=np.linalg.norm(T-e0,axis=1); t0=T[np.argsort(d)[0 if rg.random()<.65 else min(1,len(T)-1)]]+rg.normal(size=3)*.8; x=np.linspace(0,1,8)
            bend=rg.normal(size=3)*1.0; a=t0+(e0-t0)*x[:,None]+np.sin(np.pi*x)[:,None]*bend*.35; ln_=np.linalg.norm(e0-t0); sl=max(0,ln_-np.linalg.norm(e1-t0)); side=np.cross(e1-t0,[.2,.4,.6]); side=nrm(side)*(1 if rg.random()<.5 else -1); b=t0+(e1-t0)*x[:,None]+(np.sin(np.pi*x)*np.sqrt(max(sl,0)*max(ln_,1)*.12)+0)[:,None]*side+np.sin(np.pi*x)[:,None]*bend*.4
            r=np.interp(x,[0,.12,.7,1],[.95,.5,.40,.55])*(1.15 if row<nv-1 else 1); c=rgb('#e9d6c2')*(1-.12*rg.random()); MESH.append(tube(a,b,r,c,0)); n_+=1
            for f in range(2):       # it parts before it reaches the leaf
                iu2=np.clip(iu+(1.6 if f else -1.6)*rg.uniform(.7,1.5),0,nu-1.001); at2=lambda X: X[int(iu2),nv-1]*(1-iu2%1)+X[int(iu2)+1,nv-1]*(iu2%1); k0=5; y=np.linspace(0,1,4)[:,None]; MESH.append(tube(a[k0]+(at2(P)-a[k0])*y,b[k0]+(at2(Q)-b[k0])*y,np.linspace(.34,.42,4),c,0,3))
    print('cords',n_)
z0=np.array([0,0,1.]); chRV=np.load(W+'chRV.npy'); cr=np.array(nd.center_of_mass(chRV))*h+LO; print('RV middle',cr.round(1))
mc=np.array([0,0,79.8]); e,_=avvalve(mc,z0,26,[1,0,0],[(-12,114,23,1,.55),(114,348,13,3,.9)],(-3.4,-4.6),5.5,None,31)
cords(e,[tp['LA'],tp['LP']],lambda li,q: (1 if q<.5 else 0) if li==0 else (0 if q<.5 else 1),[14,20],41)
tc=np.array([42.5,0,68.2]); ta=nrm(nrm(tc-cr)*.6+z0*.6); e2,_=avvalve(tc,ta,27,[1,0,0],[(20,150,22,1,.6),(150,265,15,2,.5),(265,380,17,2,.8)],(-1.5,-1.),5.5,None,32)
g_=lambda li,q: 0 if (li==0 and q<.62) or (li==2 and q>.6) else (2 if li==1 and q<.75 or li==0 else 1)
cords(e2,[tp['RA'],tp['RP'],tp['RS']],g_,[13,11,11],42)
def semi(c,axis,rmax,seed,H=11.5):
    a=nrm(axis); at,a,u,v=ring(np.array(c,float),a,rmax,[1,0,0],2,.6)
    for k in range(3):
        nu,nv=13,6; s=np.linspace(0,1,nu); ph=np.radians(20+120*k+120*s); w=(2*s-1); A=at(ph)+a*(H*np.abs(w)**2.2)[:,None]-a*H*.35; C0,C1=A[0],A[-1]; cen=np.array(c)+a*(H*.36); f=np.where(s[:,None]<.5,C0+(cen-C0)*(2*s)[:,None],cen+(C1-cen)*(2*s-1)[:,None]); t=np.linspace(0,1,nv); P=np.zeros((nu,nv,3)); Q=P.copy(); top=C0+(C1-C0)*s[:,None]; rad=at(ph)-np.array(c); fo=top+(rad*np.sin(np.pi*s)[:,None])*.40
        for j,x in enumerate(t): P[:,j]=A+(f-A)*x-a*(np.sin(np.pi*x**.8)*3.6*np.sin(np.pi*s)**.7)[:,None]; Q[:,j]=A+(fo-A)*x-rad*(.05*np.sin(np.pi*x)*np.sin(np.pi*s))[:,None]
        col=rgb('#d9b7a0')+(rgb('#eedac6')-rgb('#d9b7a0'))*np.linspace(0,1,nv)[None,:,None]*np.ones((nu,1,1)); MESH.append(shell(P,Q,np.full((nu,nv),.75),col,1,1))
semi([19.2,24.2,84.6],ln['AO'][4]-ln['AO'][0],16,51); semi([8.4,46.7,76.6],ln['PA'][4]-ln['PA'][0],16,52)
o=0; V=[];D=[];F=[];C=[];T=[]
for v,d,f,c,t in MESH: V.append(v);D.append(d);F.append(f+o);C.append(c);T.append(t);o+=len(v)
V,D,F,C,T=np.concatenate(V),np.concatenate(D),np.concatenate(F),np.concatenate(C),np.concatenate(T); print('valves',len(V),len(F))
# ---- parted at y = 0
A=np.c_[V,D,C,T]; y=V[:,1].copy(); y[np.abs(y)<1e-4]=1e-4; up=y>0; k=up[F].sum(1); nv=[]; memo={}; F1=[F[k==3]]; F0=[F[k==0]]
def mid(a,b):
    key=(min(a,b),max(a,b))
    if key not in memo: t=y[a]/(y[a]-y[b]); memo[key]=len(V)+len(nv); nv.append(A[a]+(A[b]-A[a])*t)
    return memo[key]
for f in F[(k==1)|(k==2)]:
    q=up[f]; lone=q.sum()==1; i=int(np.where(q==lone)[0][0]); a,b,c=f[i],f[(i+1)%3],f[(i+2)%3]; p,r=mid(a,b),mid(a,c); (F1 if lone else F0).append(np.array([[a,p,r]])); (F0 if lone else F1).append(np.array([[p,b,c],[p,c,r]]))
A=np.r_[A,np.array(nv)]; F1,F0=np.concatenate(F1),np.concatenate(F0); u1,f1=np.unique(F1,return_inverse=True); u0,f0=np.unique(F0,return_inverse=True); B=np.r_[A[u1],A[u0]]; sd=np.r_[np.ones(len(u1),int),np.zeros(len(u0),int)]; F=np.r_[f1.reshape(-1,3),f0.reshape(-1,3)+len(u1)]
np.savez(W+'valves.npz',V=B[:,:3],D=B[:,3:6],C=B[:,6:9],T=B[:,9],F=F,side=sd); say('valves kept',len(B),len(F))
#======== s17: the place in the wall where we come out of it, and the way the deepest cells run
# the place in the left wall where we come out of it: the surface there (point, normal, its curve as a small bowl), and the way the cells run on the floor of the steps cut into it (the innermost sheet: 60 degrees up from the ring)
import numpy as np, json, os; W=os.environ['HEART_WORK']+'/'
e=np.load(W+'ext_mesh.npz'); V=e['V'].astype(float); F=e['F']; A=np.array([-12.4,26.4,21.8]); fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); c=V[F].mean(1); nz=lambda v: v/np.linalg.norm(v)
n=np.array([-.477,.695,-.538]); n=nz(n)
for _ in range(4): m=(np.linalg.norm(c-A,axis=1)<11)&(fn@n>0); n=nz(fn[m].sum(0)); d=c[m]-A; A=A+n*np.median((d@n)[np.linalg.norm(d-(d@n)[:,None]*n,axis=1)<2.5])
lo=nz(np.array([0,0,1.])-n[2]*n); ci=np.cross(lo,n); a=np.radians(60); x=np.cos(a)*ci+np.sin(a)*lo; y=np.cross(n,x); d=V-A; u,v,w=d@x,d@y,d@n; m=(np.hypot(u,v)<14)&(np.abs(w)<7)&(e['N']@n>.2); B=np.stack([u*u,u*v,v*v,u,v],1)[m]; b=np.linalg.lstsq(B,w[m],rcond=None)[0]; print('at',A,'n',n,'bend',b,'left over',np.abs(B@b-w[m]).max(),np.abs(B@b-w[m]).mean())
json.dump(dict(at=A.round(3).tolist(),along=x.round(4).tolist(),out=n.round(4).tolist(),bend=b.round(5).tolist()),open(W+'focus.json','w'))
#======== s20: the cells, their fine vessels, the threads between
# among the cells of the wall: the middle piece of the net (net.py) as a body: short cells, end to end, two arms where a trunk forks, a nucleus that bulges under the skin, fine vessels over the clefts
from net import *; from scipy import ndimage as nd; from skimage import measure; import fast_simplification as fs; from scipy.spatial import cKDTree; from sculpt_caps import capsules
H=1.5; x=np.arange(-X,X+.1,H); y=np.arange(-Y,Y+.1,H); z=np.arange(-Zz,20.1,H); NX,NY,NZ=len(x),len(y),len(z); print('grid',NX,NY,NZ); lo=np.array([-X,-Y,-Zz])
sel=[(r,j) for r in range(ROWS) for j in range(NJ) if np.abs(cy[r,j][abs(xs)<X+20]).min()<Y+30]; n=len(sel); CY=np.stack([np.interp(x,xs,cy[r,j]) for r,j in sel]); CZ=np.stack([np.interp(x,xs,cz[r,j]) for r,j in sel])
K=np.stack([np.clip(np.searchsorted(END[r,j],x)-1,0,NC-2) for r,j in sel]); E0=np.stack([END[r,j][k] for (r,j),k in zip(sel,K)]); E1=np.stack([END[r,j][k+1] for (r,j),k in zip(sel,K)]); q=(x[None]-E0)/(E1-E0)
belly=.90+.12*np.sin(np.pi*np.clip(q,0,1))**.8-.050*np.exp(-(np.minimum(x[None]-E0,E1-x[None])/1.8)**2); hero=np.array([r==0 and j in (i0,i0+1) for r,j in sel]); near0=1-ss(np.abs(x),30,46); belly[hero]=belly[hero]*(1-near0)+near0
RY_=np.stack([WY[r,j][k] for (r,j),k in zip(sel,K)]); RZ_=np.stack([WZ[r,j][k] for (r,j),k in zip(sel,K)]); sm=lambda a: nd.gaussian_filter1d(a,1.1,axis=1); RY_,RZ_=sm(RY_)*belly,sm(RZ_)*belly
MATE=np.full(n,-1); MATE[:-1]=[i+1 if sel[i+1][0]==sel[i][0] else -1 for i in range(n-1)]       # (its upper neighbour in the row)
SEP=np.full((n,NX),99.); m=MATE>=0; SEP[m]=np.hypot(CY[MATE[m]]-CY[m],CZ[MATE[m]]-CZ[m]); ONE=one(SEP)          # how far off that is, and how much the two are one
@nb.njit(parallel=True,fastmath=True)
def chains(CY,CZ,RY,RZ,y,z,MATE,SEP,ONE,gap):
    n,NX=CY.shape; D=np.empty((NX,len(y),len(z)),np.float32); I=np.empty((NX,len(y),len(z)),np.int16)
    for a in nb.prange(NX):
        for b in range(len(y)):
            for c in range(len(z)):
                m=1e9;m2=1e9;k=0;k2=0
                for i in range(n):
                    u=(y[b]-CY[i,a]); w=(z[c]-CZ[i,a])
                    if abs(u)>60 or abs(w)>60: continue
                    p=np.sqrt((u/RY[i,a])**2+(w/RZ[i,a])**2); d=(p-1)*min(RY[i,a],RZ[i,a])
                    if d<m: m2=m;k2=k;m=d;k=i
                    elif d<m2: m2=d;k2=i
                g=0.;s=99.; q=min(k,k2)
                if MATE[q]==max(k,k2) and k!=k2: g=ONE[q,a]; s=SEP[q,a]
                h=max(8.-abs(m-m2),0.)/8.; one_=m-h*h*2.*g*min(1.,s/9.)                       # where the two are one: a soft union
                e=.5*(m-m2)+gap-(gap+14.)*g; h=max(1.6-abs(one_-e),0.)/1.6; D[a,b,c]=max(one_,e)+h*h*.4*(1-g); I[a,b,c]=k      # else a cleft between two that touch
    return D,I
D,I=chains(CY,CZ,RY_,RZ_,y,z,MATE,SEP,ONE,1.0)
G=np.stack(np.meshgrid(x,y,z,indexing='ij'),-1); Q_=G.reshape(-1,3).astype(np.float64)
D+=(1.05*fbm(Q_/np.array([34,9,9]),5,2)+.55*fbm(Q_/np.array([60,3.6,3.6]),6,2)).reshape(D.shape)          # (never quite round; long furrows between its bundles)
# where two are one, the middle and the half breadth of both together
def mid(h,ix): 
    yc,zc,ry,rz=CY[h,ix].copy(),CZ[h,ix].copy(),RY_[h,ix].copy(),RZ_[h,ix].copy()
    for p in (MATE[h],np.where(np.isin(h-1,np.where(MATE>=0)[0]),h-1,-1)):
        ok=p>=0; lo_=np.minimum(h,np.maximum(p,0)); g=np.where(ok,ONE[lo_,ix],0.); d_=np.where(ok,CY[np.maximum(p,0),ix]-CY[h,ix],0.); e_=np.where(ok,CZ[np.maximum(p,0),ix]-CZ[h,ix],0.); yc+=.5*g*d_; zc+=.5*g*e_; ry+=.5*g*np.abs(d_)
    return yc,zc,ry,rz
for h,(r,j) in enumerate(sel):      # the nuclei, flat beans just under the skin
    if r>1: continue
    for k in range(NC-1):
        if abs(NUC[r,j,k])>X+10: continue
        for o in ((-1,1) if TWO[r,j,k] else (0,)):
            xn=NUC[r,j,k]+o*TWO[r,j,k]; ix=int(np.clip(round((xn+X)/H),0,NX-1)); yc,zc,ry,rz=[v[0] for v in mid(np.array([h]),np.array([ix]))]; p=np.array([[xn-4.6,yc+.10*ry,zc+rz-2.7],[xn+4.6,yc+.10*ry,zc+rz-2.7]])
            a=np.maximum(np.floor((p.min(0)-14-lo)/H).astype(int),0); b=np.minimum(np.ceil((p.max(0)+14-lo)/H).astype(int)+1,[NX,NY,NZ])
            if (b<=a).any(): continue
            sl=tuple(slice(*s_) for s_ in zip(a,b)); d=capsules(G[sl].reshape(-1,3).astype(np.float64),p,np.array([3.9,3.9])).reshape(G[sl].shape[:3]); hh=np.maximum(4.-abs(D[sl]-d),0)/4.; D[sl]=np.minimum(D[sl],d)-hh*hh
V=np.full(len(Q_),99.,np.float32)
for c,rc in CAPS:
    c=c[(abs(c[:,0])<X+20)&(abs(c[:,1])<Y+20)]; 
    if len(c)>4: V=np.minimum(V,capsules(Q_,c[::3].astype(np.float64),np.full(len(c[::3]),rc)))
V=V.reshape(D.shape); kk=2.; e=-(V-1.0); hh=np.maximum(kk-abs(D-e),0)/kk; D=np.maximum(D,e)+hh*hh*kk*.25; D=nd.gaussian_filter(D,.6)
def skin(F_,n_):
    v,f,_,_=measure.marching_cubes(np.pad(F_,1,constant_values=5.),0.); v=(v-1)*H+lo; c=v[f].mean(1); keep=(np.abs(c[:,0])<X-2)&(np.abs(c[:,1])<Y-2)&(c[:,2]>-Zz+2); f=f[keep]; u,i=np.unique(f,return_inverse=True); v=v[u].astype(np.float32); f=i.reshape(-1,3).astype(np.int32)
    g=lambda p: nd.map_coordinates(F_,((p-lo)/H).T,order=1,mode='nearest'); N=np.stack([g(v+np.eye(3)[k]*1.2)-g(v-np.eye(3)[k]*1.2) for k in range(3)],1); N/=np.linalg.norm(N,axis=1)[:,None]+1e-9
    keep=N[f].mean(1)[:,2]>-.45; f=f[keep]; op=np.minimum(D,V)>-.3   # what looks away is not seen from any seat before it
    see=np.zeros(len(f)); c=v[f].mean(1)+N[f].mean(1)*2.4          # and what lies behind others from everywhere before it: straight and slantwise looks
    for d in ((0,0,1),(.45,0,1),(-.45,0,1),(0,.45,1),(0,-.45,1),(.8,.5,1),(-.8,.5,1),(.8,-.5,1),(-.8,-.5,1)):
        free=np.ones(len(f),bool); d=np.array(d,float)
        for t in np.arange(1,90,2.): q=c+d*t; k=q[:,2]<z[-1]; free&=~k|(nd.map_coordinates(DD,((q-lo)/H).T,order=1,mode='constant',cval=9.)>0)
        see+=free
    f=f[see>0]; u,i=np.unique(f,return_inverse=True); v=v[u]; f=i.reshape(-1,3).astype(np.int32); print('  seen',len(f))
    for ag in (3.,4.,5.,6.,7.,7.,7.,7.):
        if len(f)<n_*1.04: break
        v,f=fs.simplify(v,f,target_count=n_,agg=ag); print('  thinned to',len(f))
    return v.astype(float),f
DD=np.minimum(D,V).astype(np.float32)
def grad3(F_,v): g=lambda k: nd.map_coordinates(F_,((v+np.eye(3)[k]*1.2-lo)/H).T,order=1,mode='nearest')-nd.map_coordinates(F_,((v-np.eye(3)[k]*1.2-lo)/H).T,order=1,mode='nearest'); n=np.stack([g(k) for k in range(3)],1); return n/(np.linalg.norm(n,axis=1)[:,None]+1e-9)
v,f=skin(D,int(os.environ.get('NCEL','34000'))); N=grad3(D,v)
def out(v,f,N): return f if np.einsum('ij,ij->i',np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]),N[f[:,0]]).sum()>0 else f[:,::-1]
f=out(v,f,N)
# ---- each triangle's cell; for its corners: how far from the disc at that half's end (dd), from the nucleus (mm), the tone, and the tone of the cell past that disc, with the side of the disc that is its own as the sign
def arc(p): return np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]
SR=np.array([q[0] for q in sel]); SJ=np.array([q[1] for q in sel]); c=v[f].mean(1); ii=tuple(np.clip(np.round((c-lo)/H).astype(int),0,np.array(D.shape)-1).T); ch=I[ii].astype(np.int64)
kc=np.array([np.searchsorted(END[SR[h],SJ[h]],cx)-1 for h,cx in zip(ch,c[:,0])]); half=(c[:,0]>.5*(END[SR[ch],SJ[ch],kc]+END[SR[ch],SJ[ch],kc+1])).astype(np.int64)
tag=(ch*1000+kc)*4+half; uq,inv=np.unique((f.astype(np.int64)*10**9+tag[:,None]).ravel(),return_inverse=True); f=inv.reshape(-1,3); vi=uq//10**9; tg=uq%10**9; v,N=v[vi],N[vi]
nv=len(v); ix=np.clip(np.round((v[:,0]+X)/H).astype(int),0,NX-1); h_=(tg//4)//1000; k_=(tg//4)%1000; hf=tg%4; r_,j_=SR[h_],SJ[h_]; dd=v[:,0]-np.where(hf==1,END[r_,j_,k_+1],END[r_,j_,k_]); mm=v[:,0]-NUC[r_,j_,k_]; mm=np.where(TWO[r_,j_,k_]>0,np.abs(mm)-TWO[r_,j_,k_],mm)
tone=TONE[r_,j_,k_]; past=TONE[r_,j_,np.clip(k_+np.where(hf==1,1,-1),0,NC-1)]; past=np.where(hf==1,-1.,1.)*(1+np.round(100*past)); yc,zc,ry,rz=mid(h_,ix); uu=(v[:,1]-yc)/ry; ww=(v[:,2]-zc)/rz
def shade(v,N):
    k=np.arange(40)+.5; rr=np.sqrt(k/40); t=k*2.39996; S=np.stack([rr*np.cos(t),rr*np.sin(t),np.sqrt(1-rr*rr)],1); a=np.where(np.abs(N[:,:1])>.7,[[.1,1,.2]],[[1.,.1,.2]]); U=np.cross(N,a);U/=np.linalg.norm(U,axis=1)[:,None]; V2=np.cross(N,U); o=np.zeros(len(v)); K=np.array([-.62,.66,.58]);K/=np.linalg.norm(K)
    g=lambda p: np.where((p[:,2]>20.2),20.,nd.map_coordinates(DD,((p-lo)/H).T,order=1,mode='nearest'))
    for d in S:
        w=d[0]*U+d[1]*V2+d[2]*N; p=v+N*1.; fr=np.ones(len(v)); T=0.8
        for _ in range(10): e=g(p+w*T); fr=np.minimum(fr,np.clip(.2+e/(.12*T+.6),0,1)); T*=1.45
        o+=fr
    su=np.zeros(len(v))
    for q in range(6):
        w=K+rg.normal(size=3)*.10; w/=np.linalg.norm(w); p=v+N*1.; fr=np.ones(len(v)); T=1.
        for _ in range(11): e=g(p+w*T); fr=np.minimum(fr,np.clip(.3+e/(.10*T+.4),0,1)); T*=1.45
        su+=fr
    return o/40,su/6
op,su=shade(v,N); print('cells',len(v),len(f),'open',op.mean(),su.mean(),'own',int((np.round(tone*100)==66).sum()))
cv,cf=skin(np.where(V<6,V,6.),int(os.environ.get('NCAP','5000'))); cn=grad3(V,cv); cf=out(cv,cf,cn); o2,s2=shade(cv,cn); print('vessels',len(cf))
CP=[c for c,_ in CAPS]; ax=np.concatenate(CP); t=cKDTree(ax).query(cv)[1]; run=np.concatenate([arc(c) for c in CP])[t]
P=np.r_[v,cv]; NN=np.r_[N,cn]; F=np.r_[f,cf+len(v)]; A=np.r_[np.c_[v[:,0],np.clip(dd,-600,600),np.clip(mm,-600,600),tone],np.c_[run,np.zeros(len(cv)),np.zeros(len(cv)),np.full(len(cv),-1.)]]; past=np.r_[past,np.zeros(len(cv))]; B=np.r_[np.c_[np.clip(uu,-1.2,1.2),np.clip(ww,-1.2,1.2),op,su],np.c_[np.zeros((len(cv),2)),o2,s2]]
TH=[]
for k in range(90):
    j=i0+int(rg.integers(-5,6)); x0=rg.uniform(-X+20,X-50); ln_=rg.uniform(26,64); a=rg.uniform(-.9,.9); m=14; t=np.linspace(0,1,m); px=x0+ln_*t*np.cos(a); py=np.interp(x0,xs,cy[0,j])+rg.uniform(-9,9)+ln_*t*np.sin(a)+2.2*np.sin(t*rg.uniform(3,9)+k); q=np.stack([px,py,np.full(m,19.)],1)
    for _ in range(16): e=nd.map_coordinates(DD,((q-lo)/H).T,order=1,mode='nearest'); q[:,2]-=np.clip(e-.35,-1.5,2.5)*.8
    q[:,2]=np.maximum(nd.gaussian_filter1d(q[:,2],1.2),q[:,2])
    if np.abs(q[:,1]).max()<Y-6 and np.abs(q[:,0]).max()<X-6 and q[:,2].min()>-13: TH.append(q)
np.savez(W+'cells.npz',P=P,N=NN,F=F,A=A,B=B,past=past,own=np.array(OWN['ends']),th=np.stack(TH)); print('all',len(P),len(F),'threads',len(TH),'x',np.abs(P[:,0]).max())
#======== s18: the deepest sheet of the wall from close by, one picture of all sizes; the weave of the other sheets
# the deepest sheet of the wall from close by: one picture round the place the cells are shown at, the angle across and the logarithm of the distance down, so that it is as fine at every size: the net of cells (net.py)
# goes on in it as far as the sheet reaches, its clefts drawn together into bundles further out. And the weave of the other sheets: a tile of bundles. Both lit beforehand
from net import *; from light import *; from PIL import Image; from scipy import ndimage as nd; from scipy.spatial import cKDTree; import json
def lin(c): return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def grad(q,s): return fbm(np.asarray(q,float),int(s),2)
CO=int(os.environ.get('CO','1280')); R0,R1=.006,1.95; RW_=int(round(np.log(R1/R0)/(2*np.pi/CO))); SS=2; da=2*np.pi/CO
K=np.zeros((ROWS,NJ,M),int); BY=np.zeros((ROWS,NJ,M)); BZ=BY.copy(); TN=BY.copy(); DS=BY.copy()
for r in range(ROWS):
    for j in range(NJ):
        k=np.clip(np.searchsorted(END[r,j],xs)-1,0,NC-2); e0,e1=END[r,j][k],END[r,j][k+1]; q=np.clip((xs-e0)/(e1-e0),0,1); b=.90+.12*np.sin(np.pi*q)**.8; BY[r,j]=nd.gaussian_filter1d(WY[r,j][k],.6)*b; BZ[r,j]=nd.gaussian_filter1d(WZ[r,j][k],.6)*b; TN[r,j]=TONE[r,j][k]
# clefts between bundles: lines that wander across the chains, open here and there like long lenses, closed near the piece one sees round
drop=np.zeros((ROWS,NJ,M)); far=ss(np.hypot(*np.meshgrid(xs/1.4,J_*PITCH)),330,900)
for k in range(-9,10):
    jl=4.5+k*8.+1.6*fb(np.c_[xs/900,np.full(M,k*3.7),np.zeros(M)],401)*2; op=ss(fb(np.c_[xs/620,np.full(M,k*5.1+40),np.zeros(M)],402),-.28,.30)
    d=np.abs(J_[:,None]-jl[None]); s=np.clip(1.25*op[None]-d*.62,0,1); s=s*s*(3-2*s)
    for r,a in ((0,46.),(1,30.),(2,16.)): drop[r]=np.maximum(drop[r],s*a*far*0)
cz2=cz-drop
@nb.njit(parallel=True,fastmath=True)
def top(PX,PY,cy,cz,BY,BZ,JN,RX,ST,PITCH):
    n=len(PX); O=np.zeros((n,6),np.float32); R,NJ,M=cy.shape
    for q in nb.prange(n):
        x=PX[q];y=PY[q];f=(x+RX)/ST;i=min(max(int(f),0),M-2);f-=i;best=-1e9
        for r in range(R):
            jc=int(round(y/PITCH-.5*(r%2)))+JN
            for j in range(max(jc-3,0),min(jc+4,NJ)):
                ry=BY[r,j,i]*(1-f)+BY[r,j,i+1]*f; c=cy[r,j,i]*(1-f)+cy[r,j,i+1]*f; u=(y-c)/ry
                if u<=-1. or u>=1.: continue
                rz=BZ[r,j,i]*(1-f)+BZ[r,j,i+1]*f; w=np.sqrt(1-u*u); z=cz[r,j,i]*(1-f)+cz[r,j,i+1]*f+rz*w
                if z>best:
                    best=z; O[q,0]=z;O[q,1]=u;O[q,2]=r;O[q,3]=j; s0=(cy[r,j,i+1]-cy[r,j,i])/ST; O[q,4]=(cz[r,j,i+1]-cz[r,j,i])/ST*w-u*s0*rz/ry; O[q,5]=rz/ry
        if best<-1e8: O[q,0]=-95.;O[q,2]=-1
    return O
th=(np.arange(CO*SS)+.5)/(CO*SS)*2*np.pi; lr=np.log(R0)+(np.arange(RW_*SS)+.5)/SS*da; rr=np.exp(lr)*1000; PX=(rr[:,None]*np.cos(th)).ravel().astype(np.float32); PY=(rr[:,None]*np.sin(th)).ravel().astype(np.float32); PX=np.clip(PX,-RX+5,RX-5); PY=np.clip(PY,-RY+60,RY-60)
O=top(PX,PY,cy,cz2,BY,BZ,JN,RX,ST,PITCH); z,u,row,j,zx,ra=[O[:,k] for k in range(6)]; non=row<0; print('tops',len(z),'holes',non.mean())
ri,ji=np.maximum(row,0).astype(int),j.astype(int); xi=np.clip(((PX+RX)/ST).astype(int),0,M-1); tone=TN[ri,ji,xi]
E_=END.reshape(ROWS*NJ,NC); flat=(E_+np.arange(ROWS*NJ)[:,None]*1e7).ravel(); g=ri*NJ+ji; k=np.searchsorted(flat,PX+g*1e7)-1; k=np.clip(k-g*NC,0,NC-2); e0,e1=END[ri,ji,k],END[ri,ji,k+1]; dd=np.where(PX-e0<e1-PX,PX-e0,PX-e1); mm=PX-NUC[ri,ji,k]; tw=TWO[ri,ji,k]; mm=np.where(tw>0,np.abs(mm)-tw,mm)
w=np.sqrt(np.clip(1-u*u,0,1)); N=np.stack([-zx,u*ra,np.maximum(w,.04)],-1)
N/=np.linalg.norm(N,axis=1)[:,None]; RD=np.hypot(PX,PY)/1000
# how open: a front cell's sides are in the shade of the next, what lies deeper lies darker
top0=8.; dep=np.clip(top0-z,0,None); op=np.clip(1-.55*np.abs(u)**3,0,1)*np.exp(-np.maximum(dep-9,0)/17.); su=np.clip(1-.5*np.maximum(-u,0)**2,0,1)*np.exp(-np.maximum(dep-12,0)/9.); op[non]=.02; su[non]=0
L0,D0=np.array([.52,.140,.145]),np.array([.325,.043,.060]); mean=.62*D0+.38*L0*.93; idn=ji*7.7+row*3.1; ang=u*9; col=mean[None]*(.80+.42*((tone*7.3)%1))[:,None]*(1+.30*grad(np.c_[ang*1.1+idn*31,PX*.05,idn],5)+.34*grad(np.c_[ang*3.+idn*9,PX*.045,idn],6))[:,None]
nu=(1-ss(np.hypot(mm/8.5,(u-.10)/.36),.70,1.05))*(row==0); col=col+(np.array([.30,.125,.19])*.95-col)*(nu*.85)[:,None]
st=5.*grad(np.c_[u*2.4+idn*5.3,idn*.77,np.floor(PX/60.)*3.7],8); bar=(1-ss(np.abs(dd+st),.7,1.9)); glow=np.array([1.,.62,.52])
# ---- further out: the colour goes over into the wet red of the other sheets
WET_=np.array([.245,.034,.026]); kf=ss(np.log(RD),np.log(.5),np.log(1.7))[:,None]; col=col*(1-kf)+(WET_[None]*(.78+.44*((tone*7.3)%1))[:,None])*kf*1.05
A=np.zeros((len(PX),3),np.float32)
for dx,dy in ((-.16,.08),(0,-.06),(.16,.04)): N_=N+np.stack([np.full(len(N),dx),dy*N[:,2],-dy*N[:,1]],1); N_/=np.linalg.norm(N_,axis=1)[:,None]; A+=lit(col,N_,.05+.95*op*op,su)/3
A+=(glow[None]*(bar*np.exp(-np.maximum(dep-9,0)/12.)*.42*(1-.8*kf[:,0]))[:,None]).astype(np.float32); TEAL=np.array([.006,.030,.034]); A+=(TEAL[None]*(1-np.exp(-np.maximum(dep-10,0)/30.))[:,None]*(1-kf)).astype(np.float32)
A=A.reshape(RW_,SS,CO,SS,3).mean((1,3)); print('mean near',A[(np.exp(np.log(R0)+np.arange(RW_)*da)<.25)].mean((0,1)),'far',A[-60:].mean((0,1)),'high',np.percentile(A,99.5))
Image.fromarray((np.sqrt(np.clip(A,0,1))*255+.5).astype(np.uint8)).save(W+'deep.png'); json.dump(dict(r0=R0,r1=R1,across=CO,rows=RW_),open(W+'zoom.json','w'))
# ================ the weave: bundles of the other sheets, 7 mm by 7 mm, repeating
T=768; g=(np.arange(T*2)+.5)/(T*2); GX,GY=np.meshgrid(g,g)      # x along the fibres
def tn(px,py,s):     # value noise that repeats
    r_=np.random.default_rng(s).random((py,px)); a=GX*px; b=GY*py; i=np.floor(a).astype(int); j_=np.floor(b).astype(int); f=a-i; q=b-j_; f=f*f*(3-2*f); q=q*q*(3-2*q); i%=px; j_%=py; i1=(i+1)%px; j1=(j_+1)%py; return (r_[j_,i]*(1-f)+r_[j_,i1]*f)*(1-q)+(r_[j1,i]*(1-f)+r_[j1,i1]*f)*q
wv=.030*(tn(3,4,1)-.5)+.012*(tn(7,9,2)-.5); G_=GY+wv; H_=np.zeros_like(GX); C_=np.zeros_like(GX); cl=np.zeros_like(GX)
def cells(nb_,s):     # bands across, uneven, each with its number and how far from its edge
    r_=np.random.default_rng(s); e=np.sort((np.arange(nb_)+r_.uniform(-.32,.32,nb_))/nb_)%1; e=np.sort(e); v=G_%1; k=np.searchsorted(e,v)%nb_; hi=e[k]+(e[k]<v); lo_=e[(k-1)%nb_]; lo_=lo_-(lo_>hi); return k,(v-lo_)/(hi-lo_+1e-9),(hi-lo_)
k1,q1,w1=cells(19,11); k2,q2,w2=cells(61,12); k3,q3,w3=cells(176,13)
rt=lambda n,s: np.random.default_rng(s).random(n); e1=np.minimum(q1,1-q1)*w1; e2=np.minimum(q2,1-q2)*w2; e3=np.minimum(q3,1-q3)*w3
H_=.0100*np.sqrt(np.clip(1-(2*q1-1)**2,0,1))**.8+.0032*np.sqrt(np.clip(1-(2*q2-1)**2,0,1))+.0013*np.sqrt(np.clip(1-(2*q3-1)**2,0,1)); H_+=.0022*tn(9,120,5)+.0010*tn(24,260,6)
op1=ss(tn(5,19,21)+.5*(rt(19,3)[k1]-.5),.40,.72); cl=np.exp(-(e1/.0030)**2)*(.35+.65*op1); H_-=.010*cl
hy=np.gradient(H_,1/(2*T),axis=0); hx=np.gradient(H_,1/(2*T),axis=1); N=np.stack([-hx*.9,-hy*.9,np.ones_like(hx)],-1); N/=np.linalg.norm(N,axis=-1)[...,None]
to=.72+.34*rt(19,4)[k1]+.22*(rt(61,5)[k2]-.5)+.30*(rt(176,6)[k3]-.5)+.20*(tn(14,300,7)-.5); base=WET_[None,None]*to[...,None]*1.15; pale=np.array([.46,.22,.17]); pl=np.exp(-(e1/.0016)**2)*(1-op1)*.55+.10*np.exp(-(e2/.0009)**2); base=base*(1-pl[...,None])+pale*pl[...,None]
ao=np.clip(1-.85*cl-.25*np.exp(-(e2/.0016)**2),.05,1); L=lit(base.reshape(-1,3),N.reshape(-1,3),(ao**2).ravel(),ao.ravel(),shine=.8).reshape(2*T,2*T,3); L=L.reshape(T,2,T,2,3).mean((1,3)); print('weave',L.mean((0,1)),np.percentile(L,99.5)); Image.fromarray((np.sqrt(np.clip(L,0,1))*255+.5).astype(np.uint8)).save(W+'weave.png')
#======== s19: the outermost fibres, as fine lines on the surface; four of them to follow by eye
# the outermost fibres of the two main chambers, as fine lines on the surface: they run with the mesh's own fibre field, slanting round to the tip and round it there; four of them, seen from the tip's side, to follow by eye
import os,sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from s13 import *; from scipy.spatial import cKDTree
SEP=float(os.environ.get('SEP','0.58')); st=.8; S=nd.gaussian_filter(np.load(W+'S.npy'),.8); pa=np.load(W+'parts.npz'); ears=np.minimum(pa['le'],pa['re']); vess=pa['vess']; e=np.load(W+'ext_mesh.npz'); V=e['V']
g=Z['g']; idx=nd.distance_transform_edt(~np.isin(g,[1,2,3,4,5,6,18,19,20,21,22,23,24]),return_distances=False,return_indices=True).astype(np.int16)
def lab(p): vi=np.clip(np.round((p-LO)/h).astype(int),0,DIM-1); j=idx[:,vi[:,0],vi[:,1],vi[:,2]].astype(int); return g[j[0],j[1],j[2]]
def slope(p): return np.stack([ntrp(S,p+.7*np.eye(3)[k])-ntrp(S,p-.7*np.eye(3)[k]) for k in range(3)],1)/1.4
def down(p):
    for _ in range(2): g_=slope(p); p=p-g_*(np.clip(ntrp(S,p),-1.5,1.5)/np.maximum((g_*g_).sum(1),.2))[:,None]
    return p,g_/(np.linalg.norm(g_,axis=1)[:,None]+1e-6)
def good(p): return np.isin(lab(p),[1,2])&(ntrp(ears,p)>.8)&(ntrp(vess,p)>1.2)
un=lambda a: a/(np.linalg.norm(a,axis=1)[:,None]+1e-9)
rg=np.random.default_rng(9); sd=V[rg.permutation(len(V))].astype(float); sd=sd[good(sd)][:11000]; print('seeds',len(sd))
def march(p0,sg):     # all at once
    p,n=down(p0.copy()); f=fib(p); f=un(f-n*(f*n).sum(1)[:,None])*sg; n0=len(p); o=np.full((n0,190,3),np.nan); nn=o.copy(); o[:,0]=p; nn[:,0]=n; on=np.ones(n0,bool)
    for i in range(1,190):
        q,n=down(p+f*st); a=fib(q); b=fib(q+f*1.2); a=a+b*np.sign((a*b).sum(1))[:,None]; a=a-n*(a*n).sum(1)[:,None]; l=np.linalg.norm(a,axis=1); a=un(a); a=a*np.sign((a*f).sum(1))[:,None]; on&=(l>.4)&((a*f).sum(1)>.62)
        f=f*.72+a*.28; f=un(f-n*(f*n).sum(1)[:,None]); on&=good(q); 
        if not on.any(): break
        p=np.where(on[:,None],q,p); o[on,i]=p[on]; nn[on,i]=n[on]
    return o,nn
A,An=march(sd,1.); B_,Bn=march(sd,-1.); say('marched'); L=[]
for i in range(len(sd)):
    ka=int(np.isfinite(A[i,:,0]).sum()); kb=int(np.isfinite(B_[i,:,0]).sum()); L.append((np.r_[B_[i,1:kb][::-1],A[i,:ka]],np.r_[Bn[i,1:kb][::-1],An[i,:ka]]))
L=[(nd.gaussian_filter1d(p,2.,axis=0,mode='nearest'),n) for p,n in L if len(p)>10]; L.sort(key=lambda a:-len(a[0])); print('longest',[round(len(a[0])*st) for a in L[:5]]); got=[]; pts=np.zeros((0,3)); tree=None; new=[]
for lmin in (30,15,7):       # the long ones first; what lies too near one that is there is cut away
    for p,n in L:
        free=np.ones(len(p),bool)
        if tree is not None: free&=tree.query(p)[0]>SEP*.80
        if new: free&=cKDTree(np.concatenate(new)).query(p)[0]>SEP*.80
        if not free.any(): continue
        x=np.flatnonzero(np.diff(np.r_[0,free.astype(int),0])); a,b=x[::2],x[1::2]; k=int(np.argmax(b-a)); a,b=a[k],b[k]
        if (b-a)*st<lmin: continue
        got.append((p[a:b],n[a:b])); new.append(p[a:b])
        if len(new)>30: pts=np.concatenate([pts]+new); tree=cKDTree(pts); new=[]
    print('lines',len(got),'metres',round(sum(len(p) for p,_ in got)*st/1000,1)); say('pass')
P=[];N=[];n_=[]
for p,n in got: k=max(3,int(round(len(p)*st/2.6))+1); x=np.linspace(0,len(p)-1,k); i=np.arange(len(p)); P.append(np.stack([np.interp(x,i,p[:,c]) for c in range(3)],1)); N.append(np.stack([np.interp(x,i,n[:,c]) for c in range(3)],1)); n_.append(k)
# four of them to follow by eye: long, from high up to the tip, on the side one sees with the tip towards one (s16: M1, turned as sets/heart.js does), not side by side
nz=lambda v: np.array(v,float)/np.linalg.norm(v); Y1=nz([.10,.16,1.]); Z1=np.array([-np.sin(np.radians(17)),np.cos(np.radians(17)),0]); Z1=nz(Z1-(Z1@Y1)*Y1); X1=np.cross(Y1,Z1); M1=np.stack([X1,Y1,Z1],1); a,b=np.radians(-56),np.radians(14); Rx=np.array([[1,0,0],[0,np.cos(a),-np.sin(a)],[0,np.sin(a),np.cos(a)]]); Rz=np.array([[np.cos(b),-np.sin(b),0],[np.sin(b),np.cos(b),0],[0,0,1]]); eye=(Rx@Rz@M1).T@np.array([0,0,1.])
YAW=np.radians(float(os.environ.get('TWYAW','-24'))); eye=np.array([[np.cos(YAW),0,np.sin(YAW)],[0,1,0],[-np.sin(YAW),0,np.cos(YAW)]]).T@np.array([0,0,1.]); eye=(Rx@Rz@M1).T@eye
tip=np.concatenate(P); tip=tip[np.argmin(tip[:,2])]; cand=[]
for i,(p,n) in enumerate(zip(P,N)):       # the stretch of it that one sees, and that runs without a hook
    d=np.diff(p,axis=0); d=d/np.linalg.norm(d,axis=1)[:,None]; turn=np.r_[1,(d[1:]*d[:-1]).sum(1),1]; away=np.linalg.norm(p-tip,axis=1); ok=((turn>.955)|(away<14))&(n@eye>.22); x=np.flatnonzero(np.diff(np.r_[0,ok.astype(int),0])); a,b=x[::2],x[1::2]
    if not len(a): continue
    k=int(np.argmax(b-a)); a,b=a[k],b[k]
    if b-a<14 or away[a:b].min()>16: continue
    q=p[a:b]; far=q[np.argmax(away[a:b])]-tip; cand.append(((b-a)*(.4+(n[a:b]@eye).clip(0,.7).mean()),i,a,b,far/np.linalg.norm(far)))
cand.sort(key=lambda c:-c[0]); hero=[]; 
for c in cand:
    m=P[c[1]][(c[2]+c[3])//2]
    if all(np.linalg.norm(m-h[1])>19 for h in hero): hero.append((c,m))
    if len(hero)==4: break
print('to follow',[(c[1],c[2],c[3],round(c[0],1)) for c,_ in hero]); hero=[(c[1],c[2],c[3]) for c,_ in hero]
P=np.concatenate(P); N=un(np.concatenate(N)); print('points',len(P),'z',P[:,2].min(),P[:,2].max()); 
# how bare the muscle is at each point: none under fat or a vessel (from the skin's own picture)
from PIL import Image; T_=np.asarray(Image.open(W+'ext_col.png').convert('RGB'),float)/255; F_=e['F']; q=rg.integers(0,len(F_),900000); b=rg.random((900000,2)); b=np.where(b.sum(1)[:,None]>1,1-b,b); b=np.c_[1-b.sum(1),b]; uv=e['uv']; dn=(V[F_[q]]*b[:,:,None]).sum(1); du=(uv[F_[q]]*b[:,:,None]).sum(1); j=cKDTree(dn).query(P,k=6)[1]; px=np.clip((du[j]*[T_.shape[1],T_.shape[0]]).astype(int),0,T_.shape[1]-1)
c=T_[px[...,1],px[...,0]].mean(1); r=c[:,1]/np.maximum(c[:,0],.01); bare=np.clip((.66-r)/.22,0,1); bare=bare*bare*(3-2*bare); print('bare',np.percentile(r,[5,25,50,75,95]).round(2),bare.mean().round(2))
np.savez(W+'fibres.npz',P=P,N=N,n=np.array(n_),hero=np.array(hero),bare=bare); say('fibres')
#======== s16: poses, shade, order; numbers made small; the lines of the cut; the small heart
# everything put together: poses, shade, order, numbers made small; raw parts for heart.mjs
from sculpt import *; import json, fast_simplification as fs; from PIL import Image; from skimage import measure
OUT=W+'out/'; os.makedirs(OUT,exist_ok=True); META={}; TYPES={}
def put(name,a): a=np.ascontiguousarray(a); TYPES[name]={'uint8':'u8','int8':'s8','uint16':'u16','int16':'s16','uint32':'u32','float32':'f32'}[str(a.dtype)]; a.tofile(OUT+name+'.raw')
B_=Z['B']; Mb=np.stack([B_[:,0],B_[:,2],-B_[:,1]]) ; nz=lambda v: np.array(v,float)/np.linalg.norm(v)   # H to the chest seen from the front: x right, y up, z to the viewer
YAW=np.radians(float(os.environ.get('YAW','-16'))); Ry=np.array([[np.cos(YAW),0,np.sin(YAW)],[0,1,0],[-np.sin(YAW),0,np.cos(YAW)]]); PIT=np.radians(float(os.environ.get('PIT','-20'))); Rx=np.array([[1,0,0],[0,np.cos(PIT),-np.sin(PIT)],[0,np.sin(PIT),np.cos(PIT)]]); M0=Rx@Ry@Mb; KEY=nz([-.62,.66,.58])
# opened: the cut face to the viewer, the tip down and to the right
Y1=nz([.10,.16,1.]); Z1=np.array([-np.sin(np.radians(17)),np.cos(np.radians(17)),0]); Z1=nz(Z1-(Z1@Y1)*Y1); X1=np.cross(Y1,Z1); M1=np.stack([X1,Y1,Z1],1); LID=150.; a=np.radians(LID); RL=np.array([[np.cos(a),-np.sin(a),0],[np.sin(a),np.cos(a),0],[0,0,1.]])
e=np.load(W+'ext_mesh.npz'); i_=np.load(W+'int_mesh.npz'); v_=np.load(W+'valves.npz'); S=np.minimum(nd.gaussian_filter(np.load(W+'S.npy'),.6),14).astype(np.float32); HX=float(e['V'][:,0].min())-3.
@nb.njit
def samp(G,x,y,z):
    i=int(x);j=int(y);k=int(z)
    if x<1 or y<1 or z<1 or i>=G.shape[0]-2 or j>=G.shape[1]-2 or k>=G.shape[2]-2: return 14.
    f=x-i;g=y-j;q=z-k; a=(G[i,j,k]*(1-q)+G[i,j,k+1]*q)*(1-g)+(G[i,j+1,k]*(1-q)+G[i,j+1,k+1]*q)*g; b=(G[i+1,j,k]*(1-q)+G[i+1,j,k+1]*q)*(1-g)+(G[i+1,j+1,k]*(1-q)+G[i+1,j+1,k+1]*q)*g; return a*(1-f)+b*f
@nb.njit(parallel=True)
def rays(G,P,N,side,D,wrap,reach,lo,h,half):  # for each point: the share of the ways D (each point its own turn round n if wrap) that get out
    o=np.zeros(P.shape[0],np.float32)
    for q in nb.prange(P.shape[0]):
        nx,ny,nz_=N[q,0],N[q,1],N[q,2]; ax,ay,az=1.,.1,.2
        if abs(nx)>.7: ax,ay,az=.3,.8,.5
        k0=ax*nx+ay*ny+az*nz_; ux,uy,uz=ax-k0*nx,ay-k0*ny,az-k0*nz_; l=np.sqrt(ux*ux+uy*uy+uz*uz); ux/=l;uy/=l;uz/=l; vx,vy,vz=ny*uz-nz_*uy,nz_*ux-nx*uz,nx*uy-ny*ux; tot=0.
        for k in range(D.shape[0]):
            a,b,c=D[k,0],D[k,1],D[k,2]; dx,dy,dz=a,b,c
            if wrap: dx,dy,dz=a*ux+b*vx+c*nx,a*uy+b*vy+c*ny,a*uz+b*vz+c*nz_
            elif a*nx+b*ny+c*nz_<-.15: continue
            x,y,z=P[q,0]+nx*.9+dx*.3,P[q,1]+ny*.9+dy*.3,P[q,2]+nz_*.9+dz*.3; T=0.; free=1.
            while T<reach:
                Y=y+dy*T
                if half and ((side[q]>0 and Y<-.2) or (side[q]<=0 and Y>.2)): break
                r=samp(G,(x+dx*T-lo[0])/h,(Y-lo[1])/h,(z+dz*T-lo[2])/h)
                if r<.05: free=0.; break
                if not wrap: free=min(free,.25+r/(T*.10+.4))
                T+=max(r,.35)
            tot+=min(free,1.)
        o[q]=tot/D.shape[0]
    return o
def cosdirs(n): k=np.arange(n)+.5; r=np.sqrt(k/n); t=k*2.39996; return np.stack([r*np.cos(t),r*np.sin(t),np.sqrt(1-r*r)],1)
def cone(d,n,w): u=nz(np.cross(d,[.3,.5,.8])); v=np.cross(d,u); k=np.arange(n)+.5; r=np.sqrt(k/n)*w; t=k*2.39996; q=d+(r*np.cos(t))[:,None]*u+(r*np.sin(t))[:,None]*v; return q/np.linalg.norm(q,axis=1)[:,None]
def shade(V,N,side,M,half): 
    V=V.astype(np.float64);N=N.astype(np.float64); op=rays(S,V,N,side,cosdirs(48),True,48.,LO.astype(np.float64),h,half); su=np.zeros(len(V),np.float32)
    for s in (0,1):
        m=side==s; R=M@RL if (half and s) else M
        if m.any(): su[m]=rays(S,V[m],N[m],side[m],cone(R.T@KEY,10,.16),False,110.,LO.astype(np.float64),h,half)
    return op,su
def smoothv(a,F,n=2):
    for _ in range(n):
        s=a.copy()*2; w=np.full(len(a),2.)
        for i,j in ((0,1),(1,2),(2,0)): np.add.at(s,F[:,i],a[F[:,j]]);np.add.at(w,F[:,i],1)
        a=s/w
    return a
# ---- the order of the triangles: neighbours together (tipsify), points in the order they are first asked for
@nb.njit
def tips_(F,n,k=16):
    m=len(F); L=np.zeros(n,np.int64)
    for t in range(m):
        for i in range(3): L[F[t,i]]+=1
    O=np.zeros(n+1,np.int64); O[1:]=np.cumsum(L); A=np.zeros(3*m,np.int64); c=O[:-1].copy()
    for t in range(m):
        for i in range(3): A[c[F[t,i]]]=t; c[F[t,i]]+=1
    C=np.zeros(n,np.int64); E=np.zeros(m,np.uint8); D=np.zeros(3*m,np.int64); nd_=0; out=np.zeros(m,np.int64); o=0; f=F[0,0]; s=k+1; cur=0
    while f>=0:
        cand=np.zeros(3*(O[f+1]-O[f])+1,np.int64); nc=0
        for q in range(O[f],O[f+1]):
            t=A[q]
            if E[t]: continue
            E[t]=1; out[o]=t;o+=1
            for i in range(3):
                v=F[t,i]; D[nd_]=v;nd_+=1; cand[nc]=v;nc+=1; L[v]-=1
                if s-C[v]>k: C[v]=s;s+=1
        b=-1;bp=-1
        for q in range(nc):
            v=cand[q]
            if L[v]>0:
                p=0
                if s-C[v]+2*L[v]<=k: p=s-C[v]
                if p>bp: bp=p;b=v
        if b<0:
            while nd_>0:
                nd_-=1
                if L[D[nd_]]>0: b=D[nd_]; break
            while b<0 and cur<n:
                if L[cur]>0: b=cur
                cur+=1
        f=b
    return out[:o]
def order(F,n):
    F=F[tips_(F.astype(np.int64),n)]; new=np.full(n,-1); _,fi=np.unique(F.ravel(),return_index=True); o=F.ravel()[np.sort(fi)]; new[o]=np.arange(len(o)); return new[F],o
def codeidx(F):                 # how far below the next new point: small numbers
    f=F.ravel(); hw=np.r_[0,np.maximum.accumulate(f)[:-1]+1]; d=hw-f; d=d.astype(np.uint16); return np.r_[(d&255).astype(np.uint8),(d>>8).astype(np.uint8)]
def codeval(A):                 # columns, each as steps, low bytes then high
    A=np.asarray(A).astype(np.int64); d=np.diff(A,axis=0,prepend=0); d=((d+32768)%65536)-32768; z=((d<<1)^(d>>63)).astype(np.uint16); return np.concatenate([np.r_[(z[:,k]&255).astype(np.uint8),(z[:,k]>>8).astype(np.uint8)] for k in range(A.shape[1])])
P0=np.array([-64.,-60.,-14.]); Q=.02; 
def pack(name,V,F,uv,op,su,side,extra=None,halves=True):
    # front first, then back
    f1=F[side[F[:,0]]==1]; f0=F[side[F[:,0]]==0]; L=[]; o=[]; base=0
    for f in (f1,f0):
        if not len(f): continue
        u,ix=np.unique(f,return_inverse=True); g,oo=order(ix.reshape(-1,3),len(u)); L.append(g+base); o.append(u[oo]); base+=len(u)
    F2=np.concatenate(L); o=np.concatenate(o); assert base<65536
    put(name+'_i',codeidx(F2)); put(name+'_p',codeval(np.round((V[o]-P0)/Q))); 
    if uv is not None: put(name+'_uv',codeval(np.round(np.clip(uv[o],0,1)*8191)))
    b=np.stack([op,su] + (extra or []),1)[o]; put(name+'_b',np.ascontiguousarray(np.clip(np.round(b*63),0,63).astype(np.uint8)).T.reshape(-1)); META[name]=dict(n=int(base),tris=int(len(F2)),front=int(len(np.unique(f1))),frontTris=int(len(f1)),cols=b.shape[1]); say(name,META[name]); return o,F2
# ---- outside
V,N,F,sd=e['V'],e['N'],e['F'],e['side']; op,su=shade(V,N,sd,M0,False); ves=np.load(W+'parts.npz')['vess']; vw=np.clip(-(nd.map_coordinates(ves,((V-LO)/h).T,order=1)-.5)/2,0,1); say('outside shaded',op.mean(),su.mean()); vw=vw*0+np.clip(vw,0,1)
pack('ext',V,F,e['uv'],np.clip(smoothv(op,F,1)*1.12,0,1),smoothv(su,F,1),sd,[vw]); Vext,Fext,Uext=V,F,e['uv']
# ---- inside and cut face, one mesh: kind 0 lining, 1 cut
V,N,F,sd=i_['V'],i_['N'],i_['F'],i_['side']; op,su=shade(V,N,sd,M1,True); say('inside shaded',op.mean(),su.mean()); cV,cF,cuv=i_['cV'],i_['cF'],i_['cuv']; n=len(V); nc=len(cV)
V2=np.r_[V,cV,cV]; F2=np.r_[F,cF+n,cF[:,::-1]+n+nc]; uv=np.r_[i_['uv'],cuv,cuv]; sd2=np.r_[sd,np.zeros(nc,int),np.ones(nc,int)]     # the back's face looks to +y, the front's to -y
nrm_=np.cross(cV[cF[:,1]]-cV[cF[:,0]],cV[cF[:,2]]-cV[cF[:,0]])[:,1].mean(); print('cut face looks to y',nrm_)
if nrm_<0: F2=np.r_[F,cF[:,::-1]+n,cF+n+nc]
pack('int',V2,F2,uv,np.r_[np.clip(smoothv(op,F,1)*1.1,0,1),np.ones(2*nc)],np.r_[smoothv(su,F,1),np.ones(2*nc)],sd2,[np.r_[np.zeros(n),np.ones(2*nc)]])
# ---- valves
V,F,D,sd=v_['V'],v_['F'],v_['D'],v_['side']; n_=np.zeros_like(V); fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); 
for k in range(3): np.add.at(n_,F[:,k],fn)
n_/=np.linalg.norm(n_,axis=1)[:,None]+1e-9; op,su=shade(V+n_*.2,n_,sd,M1,True); o,_=pack('val',V,F,None,op,su,sd,[np.sqrt(np.clip(v_['C'][:,k],0,1))*0+v_['C'][:,k] for k in range(3)]+[v_['T']]); put('val_d',codeval(np.round(D[o]/Q)))
# ---- the beat's field, coarse, as the weights of a smooth curve through it
z=np.load(W+'beat.npz'); G=np.concatenate([z['U'],z['K'][...,None],z['A']],-1).astype(np.float64); G=nd.gaussian_filter(G,(.7,.7,.7,0)); G4=G[::2,::2,::2]; C4=np.stack([nd.spline_filter(G4[...,k],3,mode='mirror') for k in range(7)],-1); lat=np.stack(np.meshgrid(*[np.arange(s) for s in C4.shape[:3]],indexing='ij'),-1)*4.+LO; near=nd.map_coordinates(S,((lat-LO)/h).reshape(-1,3).T,order=1,mode='nearest').reshape(lat.shape[:3]); C_=np.load(W+'C.npy'); O=np.load(W+'O.npy'); on=nd.map_coordinates(O,((lat-LO)/h).reshape(-1,3).T,order=1,mode='nearest').reshape(lat.shape[:3])<13.9; 
STEP=.06; q=np.round(C4/STEP).astype(np.int64); q[~on]=0
r=q.copy()
for ax in range(3): r=np.diff(r,axis=ax,prepend=0)
put('beat',codeval(np.cumsum(r.reshape(-1,7),0))); META['beat']=dict(dim=list(C4.shape[:3]),lo=LO.tolist(),cell=4.,step=STEP)     # (codeval takes the steps; the sum undoes that)
back=np.stack([nd.map_coordinates(q[...,k]*STEP,((Vext-LO)/4).T,order=3,prefilter=False,mode='mirror') for k in range(7)],1); true=np.stack([nd.map_coordinates(G[...,k],((Vext-LO)/2).T,order=1) for k in range(7)],1); print('field, worst and usual error',np.abs(back-true).max(0).round(2),np.abs(back-true).mean(0).round(3))
# ---- the lines of the cut at rest
j0=int(round(-LO[1]/h)); sl=lambda G,sg: nd.gaussian_filter(G[:,j0-1:j0+2].mean(1),sg); LL=[]
for kind,G_,lv in ((0,sl(O,2.0),0.),(1,sl(-C_,2.4),0.)):
    for c in measure.find_contours(G_,lv):
        d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(c,axis=0),axis=1))]*h
        if d[-1]<(90 if kind==0 else 45) or np.linalg.norm(c[0]-c[-1])>2: continue
        n=int(d[-1]/2.4); x=np.linspace(0,d[-1],n,endpoint=False); p=np.stack([np.interp(x,d,c[:,k])*h+LO[2*k] for k in (0,1)],1); LL.append((kind,p))
print('lines',[(k,len(p)) for k,p in LL]); put('lines',np.concatenate([np.round(p/Q).astype(np.int16) for _,p in LL]).reshape(-1)); META['lines']=[[k,len(p)] for k,p in LL]
# ---- the outermost fibres: points, the skin's way out there; how many points each line has, which four are to be followed
f_=np.load(W+'fibres.npz'); put('fib_p',codeval(np.round((f_['P']-P0)/Q))); put('fib_n',codeval(np.round(f_['N']*60))); put('fib_b',np.round(f_['bare']*63).astype(np.uint8)); META['fib']=dict(n=f_['n'].tolist(),hero=f_['hero'].tolist())
# ---- the small heart
Vs=np.r_[Vext]; key=np.round(Vs*1000).astype(np.int64); _,ix,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); Fw=inv.ravel()[Fext]; Fw=Fw[(Fw[:,0]!=Fw[:,1])&(Fw[:,1]!=Fw[:,2])&(Fw[:,0]!=Fw[:,2])]; Vw=Vs[ix]; v2,f2=fs.simplify(Vw.astype(np.float32),Fw.astype(np.int32),target_count=4700,agg=5.); print('small heart',len(v2),len(f2))
if np.einsum('ij,ij->i',v2[f2[:,0]],np.cross(v2[f2[:,1]],v2[f2[:,2]])).sum()<0: f2=f2[:,::-1]
im=np.array(Image.open(W+'ext_col.png')).astype(np.float32)/255; im=nd.gaussian_filter(im,(3,3,0)); T=cKDTree(Vext); dd,ii=T.query(v2,k=4); w=1/(dd+.3); w/=w.sum(1)[:,None]; uvp=np.clip((Uext[ii]*im.shape[0]).astype(int),0,im.shape[0]-1); col=(im[uvp[...,1],uvp[...,0]]*w[...,None]).sum(1)
n2=np.zeros_like(v2,dtype=float); fn=np.cross(v2[f2[:,1]]-v2[f2[:,0]],v2[f2[:,2]]-v2[f2[:,0]]); [np.add.at(n2,f2[:,k],fn) for k in range(3)]; n2/=np.linalg.norm(n2,axis=1)[:,None]+1e-9
Mh=(M0@np.array([np.cos(np.radians(0)),0,0])); op,su=shade(v2.astype(float),n2,np.zeros(len(v2),int),M0,False); fld=np.stack([nd.map_coordinates(q[...,k]*STEP,((v2-LO)/4).T,order=3,prefilter=False,mode='mirror') for k in range(7)],1); p1=v2+fld[:,:3]; a=-np.radians(fld[:,3]); p1=np.stack([p1[:,0]*np.cos(a)-p1[:,1]*np.sin(a),p1[:,0]*np.sin(a)+p1[:,1]*np.cos(a),p1[:,2]],1); sysd=p1-v2; kick=(fld[:,4:]*n2).sum(1)
lo_,hi_=Vext.min(0),Vext.max(0); bx=(Vext@M0.T); cc=(bx.min(0)+bx.max(0))/2; K_=1/85.; META['view']=dict(M0=M0.tolist(),M1=M1.tolist(),centre=cc.tolist(),k=K_,lid=LID,hinge=[HX,0.]); print('size',(bx.max(0)-bx.min(0))*K_)
f2,o=order(f2,len(v2)); np.savez(W+'small.npz',pos=((v2@M0.T-cc)*K_)[o],nrm=(n2@M0.T)[o],col=col[o],open=np.clip(op*1.12,0,1)[o],sun=su[o],sys=(sysd@M0.T*K_)[o],kick=(kick*K_)[o],F=f2)
s_=np.load(W+'small.npz'); put('s_pos',s_['pos'].astype(np.float32).reshape(-1)); put('s_nrm',s_['nrm'].astype(np.float32).reshape(-1)); put('s_col',s_['col'].astype(np.float32).reshape(-1)); put('s_bake',np.stack([s_['open'],s_['sun']],1).astype(np.float32).reshape(-1)); put('s_sys',np.c_[s_['sys'],s_['kick']].astype(np.float32).reshape(-1)); put('s_idx',s_['F'].astype(np.uint32).reshape(-1))
# ---- the cells
c_=np.load(W+'cells.npz'); f_=c_['F']; zt=c_['P'][f_].mean(1)[:,2]; bins=np.digitize(-zt,[-2.,7.,15.,23.]); f=[]; o=[]; b_=0     # (the front ones first: they hide those behind before these are drawn)
for k in range(5):
    if (bins==k).any(): u_,ix_=np.unique(f_[bins==k],return_inverse=True); g_,oo=order(ix_.reshape(-1,3),len(u_)); f.append(g_+b_); o.append(u_[oo]); b_+=len(u_)
f=np.concatenate(f); o=np.concatenate(o); P_,N_,A_,Bc=(c_[k][o] for k in 'PNAB'); put('cel_i',codeidx(f)); put('cel_p',codeval(np.round(P_/Q))); put('cel_n',codeval(np.c_[np.round(N_*127),c_['past'][o]])); put('cel_a',codeval(np.c_[np.round(A_[:,:3]/Q),np.round(A_[:,3]*100)])); put('cel_b',np.clip(np.round(np.c_[Bc[:,:2]*.4+.5,Bc[:,2:]]*127),0,127).astype(np.uint8).T.reshape(-1)); put('cel_t',np.round(c_['th']/Q).astype(np.int16).reshape(-1)); META['cel']=dict(own=np.round(c_['own'],1).tolist(),n=len(o),tris=len(f),threads=list(c_['th'].shape[:2]))
# ---- numbers the set needs, and the pictures
META.update(p0=P0.tolist(),q=Q,uvq=8191,types=TYPES)
tp=np.load(W+'tips.npz'); META['ends']=tp['ends'].round(2).tolist(); META['focus']=json.load(open(W+'focus.json')) if os.path.exists(W+'focus.json') else None; META['zoom']=json.load(open(W+'zoom.json')); json.dump(META,open(OUT+'meta.json','w'))
def webp(im,name,q,**k): im.save(OUT+name+'.webp',quality=q,method=6,**k); print(name,im.size,os.path.getsize(OUT+name+'.webp')//1024,'kB')
c=Image.open(W+'ext_col.png'); webp(c.resize((1024,1024),Image.LANCZOS),'extCol',int(os.environ.get('Q1','81'))); webp(Image.open(W+'ext_hgt.png'),'extHgt',int(os.environ.get('Q2','60')))
c=Image.open(W+'int_col.png'); webp(c.resize((768,1536),Image.LANCZOS),'intCol',68); webp(Image.open(W+'int_hgt.png'),'intHgt',60)
webp(Image.open(W+'deep.png'),'deep',int(os.environ.get('Q5','62'))); webp(Image.open(W+'weave.png'),'weave',70)
import gzip; t=0
for f in sorted(os.listdir(OUT)):
    if f.endswith('.raw'): b=len(gzip.compress(open(OUT+f,'rb').read(),6)); t+=b; print('  ',f,b//1024,'kB')
print('arrays',t//1024,'kB'); say('done')
