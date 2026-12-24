# The figure of the scene "arm": a dissected right arm of real bones and muscles, its hand laid open too, the lower neck its nerve comes from, an apple and a quiet stand, in ten poses, with the light on it; and the head and brain of the opening (notes/arm.md).
# usage: BODYPARTS=<the folder of isa_BP3D_4.0's OBJ files> MAKEHUMAN=<makehuman/data> python arm.py <work folder> [step ...]
#   steps, in this order (all, without one): lofts (40 s) grasp (1 min) sim1 sim2 (6 min each) tidy fore (1 min each) flay (40 s) parts contact parts2 bake pack (3 min together) bust (1 min)
#   then src/models/arm.mjs writes data/arm.bin, and src/models/bust.mjs data/bust.bin, from <work folder>/raw. Python 3.12 with numpy scipy trimesh embreex numba pillow rtree networkx scikit-image fast-simplification
# What is measured: BodyParts3D 4.0's bones, muscles, discs, head and brain (CC BY 4.0). MakeHuman's hand (CC0) gives the hand's shape and its joints. All else is made here:
#   lofts   every muscle as rings along its fibres;            grasp   the hand closed round a drawn apple until its five pads touch it
#   sim     the upper arm's rings carried through the poses: tendons keep their length, bellies their volume, nothing goes into bone or into a neighbour
#   tidy    the rings evened out;                              fore    the forearm's muscles and long tendons carried through the same poses, under the skin's edge
#   flay    the hand without its skin: BodyParts3D's muscles, tendons and vessels laid into MakeHuman's hand, joint on joint; each point of its skin looks inwards at what it meets first and
#           sinks to it; painted on MakeHuman's own unfolding. (skinmap: that unfolding, and noise that is the same everywhere)
#   parts   the hand with the band at its wrist, muscles, bones, apple;   contact  where fingers and apple touch: how dark;   parts2  nerve, cord, stand, where muscles begin on the elbow, what lies too near is moved clear
#   bake    how open every point lies and how much of the softbox it sees, in every pose;   pack  whole numbers, each foretold from its neighbours
#   bust    the head as a cast of nobody, its skull cap off, the brain's folds and arteries over the cut, and the way the light takes through it
# The pieces follow, each under a line "#@ name": they are laid out in <work folder>/tools and run there.
import os, subprocess, sys
STEPS = dict(lofts=['loft'], grasp=['grasp'], sim1=['sim', '1'], sim2=['sim', '2'], tidy=['tidy'], fore=['fore'], flay=['flay'], parts=['parts'], contact=['contact'], parts2=['parts2'], bake=['bake'], pack=['pack'], bust=['bust'])
def main():
    if len(sys.argv) < 2 or not os.environ.get('BODYPARTS') or not os.environ.get('MAKEHUMAN'): sys.exit('see the head of this file')
    work = os.path.abspath(sys.argv[1]); tools = os.path.join(work, 'tools'); steps = sys.argv[2:] or list(STEPS); name = None; out = {}
    for d in (work, tools, os.path.join(work, 'raw'), os.path.join(work, 'look')): os.makedirs(d, exist_ok=True)
    for line in open(os.path.abspath(__file__), encoding='utf8'):
        if line.startswith('#@ '): name = line[3:].strip(); out[name] = []
        elif name: out[name].append(line)
    for k, v in out.items(): open(os.path.join(tools, k + '.py'), 'w', encoding='utf8').write(''.join(v))
    env = dict(os.environ, ARM_WORK=os.path.join(work, ''), PYTHONPATH=tools)
    for s in steps: print('--', s, flush=True); subprocess.run([sys.executable, '-u', os.path.join(tools, STEPS[s][0] + '.py'), *STEPS[s][1:]], cwd=tools, env=env, check=True)
if __name__ == '__main__': main(); sys.exit()
#@ lab
# loading BodyParts3D and quick clay pictures (embree)
import numpy as np, trimesh, os, sys
from PIL import Image, ImageDraw
B=os.path.join(os.environ['BODYPARTS'],''); W=os.environ['ARM_WORK']; OUT=W+'look/'
def obj(name):
    c=W+name+'.npz'
    if os.path.exists(c): d=np.load(c); return d['v'],d['f']
    V=[];F=[]
    for l in open(B+name+'.obj',encoding='latin1'):
        if l[:2]=='v ': V.append([float(x) for x in l.split()[1:4]])
        elif l[:2]=='f ':
            a=[int(s.split('/')[0])-1 for s in l.split()[1:]]
            for i in range(2,len(a)): F.append((a[0],a[i-1],a[i]))
    V=np.array(V);F=np.array(F)
    m=trimesh.Trimesh(V,F,process=False); m.merge_vertices(); m.update_faces(m.nondegenerate_faces()); m.remove_unreferenced_vertices()
    np.savez(c,v=m.vertices,f=m.faces); return np.array(m.vertices),np.array(m.faces)
def render(parts,eye,at,up=(0,0,1),fov=28,size=(640,480),out=None,light=(-.4,-.6,.7),bg=(28,26,30),ortho=None):
    # parts: [(v,f,(r,g,b)[,smooth])]
    from embreex import rtcore_scene as rs
    from embreex.mesh_construction import TriangleMesh
    w,h=size; eye=np.array(eye,float); at=np.array(at,float); d=at-eye; L=np.linalg.norm(d); d/=L
    r=np.cross(d,up); r/=np.linalg.norm(r); u=np.cross(r,d)
    x=(np.arange(w)+.5-w/2)/(h/2); y=-(np.arange(h)+.5-h/2)/(h/2); X,Y=np.meshgrid(x,y)
    if ortho:
        O=eye+X[...,None]*r*ortho+Y[...,None]*u*ortho; D=np.broadcast_to(d,O.shape)
    else:
        t=np.tan(np.radians(fov/2)); D=d+X[...,None]*r*t+Y[...,None]*u*t; D/=np.linalg.norm(D,axis=2,keepdims=True); O=np.broadcast_to(eye,D.shape)
    V=[];F=[];C=[];N=[];n=0
    for p in parts:
        v,f=np.asarray(p[0],float),np.asarray(p[1]); V.append(v); F.append(f+n); n+=len(v)
        c=np.asarray(p[2],float); C.append(np.broadcast_to(c,(len(v),3)) if c.ndim==1 else c)
        m=trimesh.Trimesh(v,f,process=False); N.append(m.vertex_normals)
    V=np.vstack(V).astype(np.float32);F=np.vstack(F).astype(np.int32);C=np.vstack(C);N=np.vstack(N)
    sc=rs.EmbreeScene(); TriangleMesh(sc,V[F])
    o=O.reshape(-1,3).astype(np.float32).copy(); dd=D.reshape(-1,3).astype(np.float32).copy()
    R=sc.run(o,dd,output=1); T=R['primID']; hit=T>=0
    tri=F[T[hit]]; uu=R['u'][hit]; vv=R['v'][hit]; ww=1-uu-vv
    # embree: P = (1-u-v)*v0+u*v1+v*v2
    nn=N[tri[:,0]]*ww[:,None]+N[tri[:,1]]*uu[:,None]+N[tri[:,2]]*vv[:,None]; nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9
    cc=C[tri[:,0]]*ww[:,None]+C[tri[:,1]]*uu[:,None]+C[tri[:,2]]*vv[:,None]
    P=V[tri[:,0]]*ww[:,None]+V[tri[:,1]]*uu[:,None]+V[tri[:,2]]*vv[:,None]
    flip=(nn*dd[hit]).sum(1)>0; back=flip
    nn[flip]*=-1
    l=np.array(light,float); l=l[0]*r+l[1]*(-0)*0+u*l[2]-d*abs(l[1]); l/=np.linalg.norm(l)
    so=(P+nn*.3).astype(np.float32); s=sc.run(so,np.broadcast_to(l,so.shape).astype(np.float32).copy(),output=1)['primID']<0
    k=np.clip((nn*l).sum(1),0,1)*(.25+.75*s); amb=.32+.18*(nn@u)
    H=l-dd[hit]; H/=np.linalg.norm(H,axis=1,keepdims=True); sp=np.clip((nn*H).sum(1),0,1)**40*.25*s
    col=cc*(amb+.75*k)[:,None]+255*sp[:,None]; col[back]*=np.array([.6,.6,.9])
    img=np.empty((h*w,3)); img[:]=bg; img[hit]=np.clip(col,0,255)
    im=Image.fromarray(img.reshape(h,w,3).astype(np.uint8))
    if out: im.save(out)
    return im
def sheet(ims,cols,out,labels=None):
    w,h=ims[0].size; rows=(len(ims)+cols-1)//cols; S=Image.new('RGB',(w*cols,h*rows)); d=ImageDraw.Draw(S)
    for i,im in enumerate(ims):
        S.paste(im,(i%cols*w,i//cols*h))
        if labels: d.text((i%cols*w+6,i//cols*h+4),labels[i],fill=(255,255,120))
    S.save(out,quality=90)
#@ rig
from lab import *
from scipy.optimize import least_squares
def sphere(P):
    A=np.c_[2*P,np.ones(len(P))]; b=(P**2).sum(1); x=np.linalg.lstsq(A,b,rcond=None)[0]; c=x[:3]; r=np.sqrt(x[3]+c@c); return c,r,np.abs(np.linalg.norm(P-c,axis=1)-r).mean()
unit=lambda a: np.asarray(a,float)/np.linalg.norm(a)
def landmarks():
    h,hf=obj('FJ3368'); r,_=obj('FJ3349'); u,_=obj('FJ3391'); L={}
    # humeral head: the medial-back upper part. first guess: top 45 mm, then points within the sphere's reach
    top=h[h[:,2]>h[:,2].max()-45]; c=np.array([-150,-60,1315.]);
    for it in range(12):
        d=np.linalg.norm(top-c,axis=1); s=top[(np.abs(d-23)<5)&((top-c)@unit([1,.3,.6])>0)] ; c,R,e=sphere(s)
    L['gh']=c; L['ghR']=R; print('head',c,R,e,len(s))
    m=trimesh.Trimesh(h,hf,process=False); n=m.vertex_normals
    low=h[:,2]<h[:,2].min()+26
    # elbow hinge: an axis (point, direction) that makes the trochlea's and the capitulum's skin surfaces of revolution: normals meet the axis
    P=h[low]; N=n[low]
    def res(x,P=P,N=N):
        d=unit([1,x[2],x[3]]); p=np.array([P[:,0].mean(),x[0],x[1]]); return np.einsum('ij,ij->i',np.cross(P-p,N),np.broadcast_to(d,P.shape))
    x=np.array([P[:,1].mean(),P[:,2].min()+12,0,0]); keep=np.ones(len(P),bool)
    for it in range(25):
        x=least_squares(res,x,loss='soft_l1',f_scale=.7).x; q=np.abs(res(x)); 
    d=unit([1,x[2],x[3]]); p=np.array([P[:,0].mean(),x[0],x[1]]); g=q<1.2; print('elbow axis',p.round(1),d.round(3),'good',g.sum(),len(P),'x range of good',P[g][:,0].min(),P[g][:,0].max(), 'radii', np.percentile(np.linalg.norm(np.cross(P[g]-p,d),axis=1),[5,50,95]).round(1))
    # radial head and the ulna's head
    rt=r[r[:,2]>r[:,2].max()-7]; L['rh']=rt.mean(0); ul=u[u[:,2]<u[:,2].min()+14]; L['uh']=ul.mean(0); print('radial head',L['rh'].round(1),'ulna head',L['uh'].round(1))
    L['ax']=d; L['elbow']=p; return L
#@ mh
from lab import *
MH=os.path.join(os.environ['MAKEHUMAN'],'')
import json
def base():
    V=[];Q=[];g='';T=[];QT=[]
    for l in open(MH+'3dobjs/base.obj'):
        if l[:2]=='v ': V.append([float(x) for x in l.split()[1:4]])
        elif l[:3]=='vt ': T.append([float(x) for x in l.split()[1:3]])
        elif l[:2]=='g ': g=l.split()[1]
        elif l[:2]=='f ' and g=='body':
            a=[s.split('/') for s in l.split()[1:]]; Q.append([int(s[0])-1 for s in a]); QT.append([int(s[1])-1 for s in a])
    return np.array(V),Q,np.array(T),QT
def target(V,name,w):
    for l in open(MH+'targets/'+name+'.target'):
        if l[0] in '#\n': continue
        a=l.split(); V[int(a[0])]+=w*np.array([float(x) for x in a[1:4]])
def weights():
    return json.load(open(MH+'rigs/default_weights.mhw'))['weights']
def joints(V):
    J=json.load(open(MH+'rigs/default.mhskel')); return {k:V[np.array(ix)].mean(0) for k,ix in J['joints'].items()},J['bones']
def catmull(V,Q,W=None,crease=None):
    # one Catmull-Clark step for a quad mesh with boundary; W: per-vertex attributes carried linearly
    V=np.asarray(V,float); Q=np.asarray(Q); n=len(V); nf=len(Q)
    F=V[Q].mean(1); e=np.vstack([Q[:,[0,1]],Q[:,[1,2]],Q[:,[2,3]],Q[:,[3,0]]]); es=np.sort(e,1); E,inv,cnt=np.unique(es,axis=0,return_inverse=True,return_counts=True); inv=inv.ravel()
    fi=np.tile(np.arange(nf),4); Fs=np.zeros((len(E),V.shape[1])); np.add.at(Fs,inv,F[fi]); mid=V[E].mean(1); bd=cnt==1
    Ep=np.where(bd[:,None],mid,(V[E].sum(1)+Fs)/4)
    val=np.zeros(n); np.add.at(val,Q.ravel(),1); Fq=np.zeros_like(V); np.add.at(Fq,Q.ravel(),np.repeat(F,4,0)); Fq/=np.maximum(val,1)[:,None]
    ev=np.zeros(n); np.add.at(ev,E.ravel(),1); R=np.zeros_like(V); np.add.at(R,E[:,0],mid); np.add.at(R,E[:,1],mid); R/=np.maximum(ev,1)[:,None]
    Vp=(Fq+2*R+(val-3)[:,None]*V)/np.maximum(val,1)[:,None]
    b=np.zeros(n,bool); b[E[bd].ravel()]=True; Rb=np.zeros_like(V); cb=np.zeros(n); np.add.at(Rb,E[bd][:,0],V[E[bd][:,1]]); np.add.at(Rb,E[bd][:,1],V[E[bd][:,0]]); np.add.at(cb,E[bd].ravel(),1)
    Vp[b]=.75*V[b]+.25*(Rb[b]/np.maximum(cb[b],1)[:,None])
    ie=inv.reshape(4,nf).T+n; iff=np.arange(nf)+n+len(E)
    q=np.vstack([np.c_[Q[:,k],ie[:,k],iff,ie[:,(k+3)%4]] for k in range(4)])
    return np.vstack([Vp,Ep,F]),q
tri=lambda q: np.vstack([q[:,[0,1,2]],q[:,[0,2,3]]])
def body(mus=.6):
    V,Q,T,QT=base(); V=V.copy()
    target(V,'macrodetails/caucasian-male-young',1)
    target(V,'macrodetails/universal-male-young-averagemuscle-averageweight',1-mus); target(V,'macrodetails/universal-male-young-maxmuscle-averageweight',mus)
    return V*100,[q for q in Q],T,QT   # mm
#@ hand
# the MakeHuman (CC0) right arm laid onto the BodyParts3D bones: same elbow, wrist and palm; its joints and weights
from mh import *
from rig import *
from scipy.spatial.transform import Rotation as Ro
def frame(o,x,n):
    x=unit(x); n=unit(n-np.dot(n,x)*x); return np.stack([x,np.cross(n,x),n],1),np.asarray(o,float)
def rot(axis,ang): return Ro.from_rotvec(unit(axis)*ang).as_matrix()
FING=['finger%d-%d.R'%(i,j) for i in range(1,6) for j in range(1,4)]
def mhand(L,scale=.92,mus=.55):
    V,Q,T,QT=body(mus); J,B=joints(V); Wt=weights()
    H={k.replace('____head',''):v for k,v in J.items() if '____head' in k and '.R' in k}; Tl={k.replace('____tail',''):v for k,v in J.items() if '____tail' in k and '.R' in k}
    E,Wr=H['lowerarm01.R'],H['wrist.R']; Q=np.array([q for q in Q if len(q)==4]); C=V[Q].mean(1); ax=unit(Wr-E)
    al=np.einsum('ij,j->i',C-E,ax); upp=unit(H['upperarm01.R']-E); up_=np.einsum('ij,j->i',C-E,upp)
    s=(C[:,0]<-150)&((al>-10)|(up_<130)); q=Q[s]; u,iv=np.unique(q,return_inverse=True); v=V[u]; q=iv.reshape(q.shape)
    names=['upper','fore']+['meta%d'%i for i in range(1,6)]+FING; idx={n:i for i,n in enumerate(names)}; Wm=np.zeros((len(v),len(names))); pos={int(a):i for i,a in enumerate(u)}
    mp={'lowerarm01.R':'fore','lowerarm02.R':'fore','wrist.R':'meta3','upperarm01.R':'upper','upperarm02.R':'upper','shoulder01.R':'upper'}; mp.update({'metacarpal%d.R'%i:'meta%d'%(i+1) for i in range(1,5)}); mp.update({f:f for f in FING})
    for b,l in Wt.items():
        if b in mp:
            for i,w in l:
                if int(i) in pos: Wm[pos[int(i)],idx[mp[b]]]+=w
    Wm/=Wm.sum(1,keepdims=True)+1e-9
    return dict(v=v,q=q,W=Wm,names=names,H=H,T=Tl,E=E,Wr=Wr,up=upp,uv=None)
#@ skin1
from hand import *
import contextlib,io
def dq_from(R,t):
    q=Ro.from_matrix(R).as_quat(); q=np.r_[q[3],q[:3]]; return q,.5*qmul(np.r_[0,t],q)
def qmul(a,b):
    a=np.asarray(a);b=np.asarray(b); w,x,y,z=np.moveaxis(a,-1,0); W,X,Y,Z=np.moveaxis(b,-1,0)
    return np.stack([w*W-x*X-y*Y-z*Z,w*X+x*W+y*Z-z*Y,w*Y-x*Z+y*W+z*X,w*Z+x*Y-y*X+z*W],-1)
def dqs(v,W,Rs,Ts,n=None):
    # dual-quaternion skinning: v (n,3), W (n,b), Rs (b,3,3), Ts (b,3)
    q=[];e=[]
    for R,t in zip(Rs,Ts): a,b=dq_from(R,np.asarray(t,float)); q.append(a);e.append(b)
    q=np.array(q);e=np.array(e); piv=np.argmax(W,1); s=np.sign(np.einsum('ij,kj->ik',q[piv],q)); s[s==0]=1
    Q=np.einsum('ij,ij,jk->ik',W,s,q); E=np.einsum('ij,ij,jk->ik',W,s,e); l=np.linalg.norm(Q,axis=1,keepdims=True); Q/=l; E/=l
    cj=Q*np.array([1,-1,-1,-1]); T=2*qmul(E,cj)[:,1:]
    f=lambda x: x+2*np.cross(Q[:,1:],np.cross(Q[:,1:],x)+Q[:,:1]*x)
    return (f(v)+T,f(n)) if n is not None else f(v)+T
def rigid(Fa,oa,Fb,ob,s=1.): R=Fb@Fa.T; return R,ob-s*R@oa   # maps a to b: s R p + t
sst=lambda x,a,b: (lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def stage1():
    with contextlib.redirect_stdout(io.StringIO()): L=landmarks()
    h=mhand(L); S=.915; H=h['H']; m3=H['finger3-1.R']; ra=unit(H['finger2-1.R']-H['finger5-1.R']); x=unit(m3-h['Wr']); n=np.cross(x,ra); n=unit(n)
    # palm side: away from the nails: the thumb's tip lies to the palm side
    if n@(H['finger1-3.R']-m3)<0: n=-n
    Fm,_=frame(m3,x,n)
    # BodyParts3D
    M3=np.array([-267.,-138,722]); W0=np.array([-250.5,-118.5,806]); X=unit(M3-W0); RA=unit(np.array([-286,-138,720.])-np.array([-230,-141,734.])); Nn=unit(np.cross(X,RA)); 
    if Nn@np.array([0,-1,0])<0: Nn=-Nn
    Fb,_=frame(M3,X,Nn); Rh,Th=rigid(Fm,m3,Fb,M3,S)
    Wm=m3-X.dot(M3-W0)/S*x   # the wrist in the MakeHuman hand
    # forearm and upper arm
    E=h['E']; ax=unit(Wm-E); up=h['up']; print('its elbow bent by',np.degrees(np.arccos(-(ax@up))).round(1)); fx=unit(np.cross(up,ax)); Ff,_=frame(E,ax,fx)
    d=L['ax']; AX=unit(W0-L['elbow']); UP=unit(L['gh']-L['elbow']); FX=unit(np.cross(UP,AX)); 
    FX=d if d@FX>0 else -d; print('plane against hinge',np.degrees(np.arccos(abs(unit(np.cross(UP,AX))@d))).round(1)); Fg,_=frame(L['elbow'],AX,FX); sf=np.linalg.norm(W0-L['elbow'])/np.linalg.norm(Wm-E); print('scale fore',sf)
    Rf,Tf=rigid(Ff,E,Fg,L['elbow'],S); Fu,_=frame(E,up,fx); Fv,_=frame(L['elbow'],UP,FX); Ru,Tu=rigid(Fu,E,Fv,L['elbow'],S)
    v=h['v']; al=(v-E)@ax/np.linalg.norm(Wm-E); hw=h['W'][:,2:].sum(1)
    w_hand=np.maximum(sst(al,.15,1.0),(hw>.5)*sst(al,.8,.95)); 
    bis=unit(ax-up*-1*0-up); q=(v-E)@unit(ax-up); w_up=1-sst(q,-22,22); w_up*=(al<.35)
    WW=np.stack([w_up,(1-w_up)*(1-w_hand),(1-w_up)*w_hand],1); WW/=WW.sum(1,keepdims=True)
    # about the middle of each: rotation parts, translations of the scaled points
    p=dqs(v*S,WW,[Ru,Rf,Rh],[Tu,Tf,Th])
    J={k:S*Rh@a+Th for k,a in H.items() if k in FING or 'metacarpal' in k}; Jt={k:S*Rh@a+Th for k,a in h['T'].items() if k in FING}
    return dict(v=p,q=h['q'],W=h['W'],names=h['names'],J=J,Jt=Jt,L=L,W0=W0,M3=M3,X=X,N=Fb[:,2],AX=AX,al=al)
#@ pose
# the arm's joints: BodyParts3D's own frame (mm; x to the person's left, -y forward, z up), the body still, the arm moved
from skin1 import *
D2R=np.pi/180
class Rig:
    def __init__(s):
        with contextlib.redirect_stdout(io.StringIO()): s.S=stage1()
        L=s.S['L']; s.gh=L['gh']; s.el=L['elbow']; s.d=L['ax'] if L['ax'][0]>0 else -L['ax']; s.rh=L['rh']; s.uh=L['uh']; s.ps=unit(s.rh-s.uh); s.W0=s.S['W0']; s.X=s.S['X']; s.N=s.S['N']; s.RA=unit(np.cross(s.N,s.X)); s.M3=s.S['M3']
        if s.RA[0]>0: s.RA=-s.RA   # to the thumb's side
        hu=unit(s.el-s.gh); fo=unit(s.W0-s.el); s.th0=np.degrees(np.arccos(hu@fo)); s.hu=hu
    # angles in degrees: flex, abd, inr (upper arm: forward, sideways, turned in), elbow, pron (from the scan's palm forward), ext (wrist back), dev (to the little finger's side)
    def fk(s,flex=0,abd=0,inr=0,elbow=None,pron=0,ext=0,dev=0,hor=0):
        T={}; I=np.eye(3)
        def about(R,c): return R,c-R@c
        def mul(A,B): return A[0]@B[0],A[0]@B[1]+A[1]
        T['gir']=(I,np.zeros(3))
        R=rot([0,0,1],hor*D2R)@rot([1,0,0],-flex*D2R)@rot([0,1,0],abd*D2R)@rot(s.hu,-inr*D2R); T['hum']=about(R,s.gh)
        e=s.th0 if elbow is None else elbow; T['uln']=mul(T['hum'],about(rot(s.d,-(e-s.th0)*D2R),s.el))
        T['rad']=mul(T['uln'],about(rot(s.ps,pron*D2R),s.rh))
        ax=np.cross(s.X,s.N)   # turning X towards the palm = bending; back is its opposite
        T['han']=mul(T['rad'],about(rot(ax,-ext*D2R)@rot(s.N,dev*D2R),s.W0)); return T
ap=lambda T,p: np.asarray(p)@T[0].T+T[1]
#@ apple
# an apple 78 mm wide and 70 high: shoulders, a deep hollow for the stem, five soft corners at the bottom
from lab import *
from scipy.interpolate import CubicSpline, make_interp_spline
from scipy.ndimage import map_coordinates
PR=np.array([(0,18.5),(3.2,19.6),(7.2,24.2),(11.5,30.2),(16.5,34.2),(22.5,34.6),(29.5,30.2),(35.6,20.5),(38.7,8.5),(38.9,-3),(36.2,-14.5),(31,-24.2),(24.5,-31.2),(18.5,-34.6),(13.8,-34.9),(9.6,-32.4),(5.6,-29.2),(0,-28.2)],float)
_t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(PR,axis=0),axis=1))]; _t/=_t[-1]; _S=CubicSpline(_t,PR,bc_type=((1,(60,0)),(1,(-60,0))))
def point(t,a):
    r,z=_S(t)[...,0],_S(t)[...,1]; low=np.clip((t-.45)/.5,0,1)**1.5; top=np.clip((.42-t)/.3,0,1)
    k=1+.030*low*np.cos(5*a+.4)+.012*top*np.cos(5*a+1.6)+.012*np.cos(a-.7)+.009*np.cos(2*a+1.1); z=z+(1.5*low*np.cos(5*a+.4)*(r/30)+.028*r*np.cos(a+2.2)*(1-low))
    return np.stack([r*k*np.cos(a),r*k*np.sin(a),z],-1)
def mesh(N=70,M=96,ts=None):
    t=np.linspace(0,1,N)[1:-1] if ts is None else ts; a=np.arange(M)/M*2*np.pi; T,A=np.meshgrid(t,a,indexing='ij'); G=point(T,A)
    from loft import gridfaces
    v=np.vstack([G.reshape(-1,3),point(np.zeros(1),np.zeros(1)),point(np.ones(1),np.zeros(1))]); n=len(t); F=gridfaces(n,M); j=np.arange(M); X=n*M
    f=np.vstack([F,np.stack([np.full(M,X),(j+1)%M,j],1),np.stack([np.full(M,X+1),(n-1)*M+j,(n-1)*M+(j+1)%M],1)]); m=trimesh.Trimesh(v,f,process=False)
    if m.volume<0: f=f[:,::-1]
    return v,f,np.r_[T.ravel(),0,1],np.r_[A.ravel(),0,0]
class Field:
    def __init__(s,v,f,cell=1.,pad=26):
        from loft import solid
        c=W+'applesdf.npz'
        if os.path.exists(c): d=np.load(c); s.D,s.lo,s.c=d['D'],d['lo'],float(d['c'])
        else: s.D,s.lo,s.c=solid(v,f,cell,pad); s.D=s.D-np.sign(s.D)*.5*s.c; np.savez(c,D=s.D,lo=s.lo,c=s.c)
        from scipy.ndimage import gaussian_filter; s.D=gaussian_filter(s.D,.8)
    def __call__(s,p):   # distance, outside positive
        return -map_coordinates(s.D,((p-s.lo)/s.c).T,order=1,mode='nearest')
#@ grasp
# the hand's joints and the grip: the finger pads touch the apple, nothing goes into it
from pose import *
import apple as AP
class Hand:
    def __init__(s,sub=1):
        with contextlib.redirect_stdout(io.StringIO()): S=stage1()
        s.S=S; v,q,Wm=S['v'],S['q'],S['W']; keep=Wm[:,2:].sum(1)>.02; fq=keep[q].any(1); u,iv=np.unique(q[fq],return_inverse=True); v=v[u]; q=iv.reshape(-1,4); Wm=Wm[u]
        A=np.c_[v,Wm]
        for _ in range(sub): A,q=catmull(A,q)
        s.v=A[:,:3]; w=np.maximum(A[:,3:],0); s.q=q; s.names=S['names']; s.X=S['X']; s.N=S['N']; s.M3=S['M3']; s.W0=S['W0']
        # palm bones are one with the hand; upper and fore too (posed elsewhere)
        F=[n for n in s.names if n in FING]; s.F=F; w2=np.zeros((len(w),16)); w2[:,0]=w[:,:7].sum(1)
        for k,n in enumerate(F): w2[:,1+k]=w[:,s.names.index(n)]
        # the thumb's own metacarpal is finger1-1: its root moves with the palm
        s.w=w2/w2.sum(1,keepdims=True); J,Jt=S['J'],S['Jt']; s.J=np.array([J[n] for n in F]).reshape(5,3,3); s.tip=np.array([Jt['finger%d-3.R'%i] for i in range(1,6)])
        s.RA=unit(np.cross(s.N,s.X)); s.RA*=np.sign(s.RA@(s.J[1,0]-s.J[4,0]))
        # each finger's hinge and its back, from its own nail: the thinnest way through the last joint
        s.ax=np.zeros((5,3)); s.back=np.zeros((5,3))
        for i in range(5):
            d=unit(s.tip[i]-s.J[i,2]); P=s.v[s.w[:,3+3*i]>.9]-s.J[i,2]; P=P-np.outer(P@d,d); ev,U=np.linalg.eigh(P.T@P); th=U[:,1] if i==0 else U[:,1]   # (0: along the finger; 1: thin; 2: wide)
            th=unit(th-(th@d)*d); ref=-s.N if i else -unit(s.J[1,1]-s.tip[0]); th*=np.sign(th@ref); s.back[i]=th; s.ax[i]=unit(np.cross(d,-th))   # turning d towards the pad
            print('finger',i+1,'back',th.round(2),'hinge',s.ax[i].round(2),'joints',np.linalg.norm(np.diff(np.vstack([s.J[i],s.tip[i]]),axis=0),axis=1).round(1),'thick ratio',np.sqrt(np.abs(ev)/ev[2]).round(2))
        s.pad=[]
        for i in range(5):
            d=unit(s.tip[i]-s.J[i,2]); L=np.linalg.norm(s.tip[i]-s.J[i,2]); c=s.J[i,2]+d*L*.55; m=s.w[:,3+3*i]>.6; r=s.v-c; s.pad.append(np.flatnonzero(m&((r@-s.back[i])>2)&(np.abs(r@d)<L*.35)&(np.abs(r@s.ax[i])<5)))
        s.mid=[]
        for i in range(5):
            a,b=s.J[i,1],s.J[i,2]; d=unit(b-a); c=(a+b)/2; m=s.w[:,2+3*i]>.6; r=s.v-c; s.mid.append(np.flatnonzero(m&((r@-s.back[i])>2)&(np.abs(r@d)<9)&(np.abs(r@s.ax[i])<5)))
        print('pads',[len(p) for p in s.pad],[len(p) for p in s.mid])
    # q: thumb (cmc bend, cmc away, roll, mcp, ip), then for each finger (mcp, spread, pip, dip), degrees
    def bones(s,q):
        q=np.asarray(q,float)*D2R; Rs=[np.eye(3)];Ts=[np.zeros(3)]
        for i in range(5):
            a=s.ax[i]; J=s.J[i]
            if i==0: d=unit(J[1]-J[0]); R0=rot(a,q[0])@rot(np.cross(d,a),q[1])@rot(d,q[2]); an=[None,q[3],q[4]]
            else: k=5+4*(i-1); R0=rot(a,q[k])@rot(s.back[i],q[k+1]); an=[None,q[k+2],q[k+3]]
            R=R0; t=J[0]-R@J[0]; Rs.append(R);Ts.append(t)
            for j in (1,2): R2=R@rot(a,an[j]); c=R@J[j]+t; t=c-R2@J[j]; R=R2; Rs.append(R);Ts.append(t)
        return Rs,Ts
    def shape(s,q,idx=None):
        R,T=s.bones(q); return dqs(s.v if idx is None else s.v[idx],s.w if idx is None else s.w[idx],R,T)
OPEN=np.array([-6,6,0,2,6]+[8,0,14,8]+[9,0,16,9]+[11,0,18,10]+[13,0,18,10],float)
LO=np.array([-15,-45,-50,-5,2]+[0,-10,12,8]*4,float); HI=np.array([55,55,50,50,60]+[80,12,95,60]*4,float)
BOX=np.array([5,3,6.])
def solve(H,up,c0,q0,f,it=60,w_c=1.0,verbose=1,thumb=None):
    # up: the apple's axis in the hand's rest frame; unknown: its middle (3) and the joints (21)
    fr=np.stack([H.X,H.N,H.RA],1); z=unit(up); x=unit(np.cross(H.X,z)); A=np.stack([x,np.cross(z,x),z],1)
    act=np.flatnonzero((H.w[:,1:].sum(1)>.02)|(np.linalg.norm(H.v-H.M3,axis=1)<75)); act=act[::1]; vi=H.v[act]; wi=H.w[act]; pos=np.full(len(H.v),-1); pos[act]=np.arange(len(act)); pads=[pos[p] for p in H.pad]; mids=[pos[p] for p in H.mid]
    prior=q0.copy(); prior[5:]=np.maximum(q0[5:]*2.0,q0[5:]); wq=np.array([.25,.25,.35,.2,.2]+[.10,.55,.10,.16]*4)*.35
    def res(x):
        c=H.M3+fr@x[:3]; R,T=H.bones(x[3:]); p=dqs(vi,wi,R,T); d=f((p-c)@A); r=[np.minimum(d-.0,0)*3.]
        for i in range(5):
            r.append([3*np.sort(d[pads[i]])[:6].mean()*w_c]); 
            if i in (1,2,3): r.append([.8*max(np.sort(d[mids[i]])[:6].mean()-2.5,0)])
        r.append((x[3:]-prior)*wq*.25); q=x[3:]
        for i in range(4): r.append([.05*(q[5+4*i+3]-.62*q[5+4*i+2])]); r.append([.5*min(q[5+4*i+3]-4,0),.3*min(q[5+4*i]-0,0)])
        # neighbours' ends keep a finger's width
        tip=[R[3+3*i]@H.tip[i]+T[3+3*i] for i in range(1,5)]; md=[R[2+3*i]@H.J[i,2]+T[2+3*i] for i in range(1,5)]
        for a,b,w in ((0,1,17.5),(1,2,17.5),(2,3,15.5)):
            for P in (tip,md): r.append([.8*min(np.linalg.norm(P[a]-P[b])-w,0),.10*max(np.linalg.norm(P[a]-P[b])-w-2.5,0)])
        r.append((x[:3]-c0)*.04); return np.concatenate([np.asarray(k,float).ravel() for k in r])
    x=np.r_[c0,q0]; lo=np.r_[np.asarray(c0)-BOX,LO]; hi=np.r_[np.asarray(c0)+BOX,HI]
    if thumb:   # first the thumb alone, from many starts
        g=np.random.default_rng(3); best=(1e18,None); ti=np.flatnonzero(wi[:,1:4].sum(1)>.3); tp=[np.flatnonzero(np.isin(act[ti],H.pad[0]))][0]
        c=H.M3+fr@x[:3]
        for k in range(1500):
            y=x[3:].copy(); y[:5]=LO[:5]+(HI-LO)[:5]*g.random(5); R,T=H.bones(y); p=dqs(vi[ti],wi[ti],R,T); d=f((p-c)@A); pp=(p[tp].mean(0)-c)@A; tgt=(-fr@np.array(thumb)); e=4*np.minimum(d,0).clip(-20).__pow__(2).sum()/10+3*np.sort(d[tp])[:6].mean()**2+.004*((y[:5]-np.array([15,15,0,20,25]))**2).sum()+900*(1-unit(pp)@unit(np.array(thumb)@fr.T@A))
            if e<best[0]: best=(e,y[:5].copy(),d.min(),d[tp].min())
        x[3:8]=best[1]; prior[:5]=best[1]; print('thumb start',best[0].round(1),best[1].round(),'deepest',best[2].round(1),'pad',best[3].round(1))
    s=least_squares(res,np.clip(x,lo+1e-3,hi-1e-3),bounds=(lo,hi),method='trf',max_nfev=it,x_scale=np.r_[np.ones(3)*3,np.ones(21)*6],diff_step=1e-3)
    x=s.x; c=H.M3+fr@x[:3]; p=H.shape(x[3:]); d=f((p-c)@A)
    if verbose: print('cost',s.cost.round(2),'apple at',x[:3].round(1),'deepest',d.min().round(2),'pads',[d[H.pad[i]].min().round(2) for i in range(5)],'middles',[d[H.mid[i]].min().round(1) for i in range(5)]); print(' thumb',x[3:8].round(),' fingers',x[8:].reshape(4,4).round().tolist())
    return x,c,A,p
if __name__=='__main__':
    H=Hand(); v,f,_,_=AP.mesh(); F=AP.Field(v,f)
    ims=[]; 
    up=H.X*.06+H.N*.27+H.RA*.96
    q0=np.array([18,10,10,18,25]+[24,0,34,21]+[24,0,38,23]+[26,0,38,23]+[28,0,36,22],float)
    # start with the fingers off the apple and let them close
    fr=np.stack([H.X,H.N,H.RA],1); best=None
    for nm,c0 in (('a',(-11,60,0)),):
        q1=q0.copy(); q1[5:]*=.35
        x,c,A,p=solve(H,up,np.array(c0,float),q1,F,thumb=(-.55,.62,.5),it=40)
        p2,q2=catmull(p,H.q); P=[(p2,tri(q2),(215,205,192)),(v@A.T+c,f,(190,60,45))]
        for e in ((40,420,60),(-60,120,430),(420,120,120),(60,-420,160)): ims.append(render(P,c+fr@np.array(e,float),c-H.X*15,up=H.RA if abs(e[2])<390 else -H.X,fov=26,size=(330,300)))
        np.savez(W+'grasp_%s.npz'%nm,x=x,c=c,A=A)
    sheet(ims,4,OUT+'grasp.jpg')
#@ keys
from grasp import *
# the ten keys: the hand open beside the apple (0) and closing (3), the lift (3 to 6), the offer (6 to 9)
K0=dict(flex=10.6,abd=8.3,inr=5.1,elbow=67.9,pron=63.8,ext=7.3,dev=-11.7,hor=0)
K1=dict(flex=12.1,abd=6.7,inr=7.8,elbow=69.2,pron=64.6,ext=10.8,dev=-11.0,hor=0)
K2=dict(flex=14.0,abd=4.8,inr=10.7,elbow=69.9,pron=65.6,ext=14.4,dev=-10.3,hor=0)
K3=dict(flex=15,abd=4,inr=12,elbow=70,pron=66,ext=16,dev=-10,hor=0)
K6=dict(flex=25,abd=5,inr=14,elbow=120,pron=48,ext=18,dev=27,hor=0)
K9=dict(flex=48,abd=4,inr=20,elbow=60,pron=25,ext=26,dev=2,hor=32)
K9L=dict(flex=48,abd=8,inr=-16,elbow=60,pron=40,ext=22,dev=2,hor=-8)
def mix(a,b,t): return {k:a[k]+(b[k]-a[k])*t for k in a}
# the figure's place in the set: the body's own axes (medial, up, front), the shoulder's joint at 'at'. M: as proposed (his front 60 degrees to the left), L: as the join stands (to the right)
SC=2.9/1000; YAW=60; GHmm=np.array([-160.7,-74.8,1315.5])
PLACE=dict(M=dict(front=(-.8660254,0,.5),at=(.42,.46,-.12)),L=dict(front=(.8660254,0,.5),at=(-.4229,.5666,.0752)))
def body(p): p=np.asarray(p)-GHmm; return np.stack([p[...,0],p[...,2],-p[...,1]],-1)*SC
def basis(w): f=np.array(PLACE[w]['front']); u=np.array([0,1.,0]); return np.stack([-np.cross(f,u),u,f],1)
def toset(p,w='M'): return body(p)@basis(w).T+np.array(PLACE[w]['at'])
def setdir(p,w='M'): p=np.asarray(p); return np.stack([p[...,0],p[...,2],-p[...,1]],-1)@basis(w).T
#@ loft
# each muscle as rings along its own fibres: u from its origin to its insertion (a harmonic field on its skin), v round it
from lab import *
import scipy.sparse as sp, scipy.sparse.linalg as spl
from scipy.spatial import cKDTree
def clean(v,f):
    m=trimesh.Trimesh(v,f,process=False); c=max(m.split(only_watertight=False),key=lambda x:len(x.faces)); return np.array(c.vertices),np.array(c.faces)
def refine(v,f,n=1):
    for _ in range(n): v,f=trimesh.remesh.subdivide(v,f)
    return v,f
def cot(v,f):
    I=[];J=[];Wt=[]
    for a,b,c in ((0,1,2),(1,2,0),(2,0,1)):
        p,q=v[f[:,a]]-v[f[:,c]],v[f[:,b]]-v[f[:,c]]; w=np.clip((p*q).sum(1)/(np.linalg.norm(np.cross(p,q),axis=1)+1e-9),.02,20)/2
        I+= [f[:,a],f[:,b]]; J+=[f[:,b],f[:,a]]; Wt+=[w,w]
    I=np.concatenate(I);J=np.concatenate(J);Wt=np.concatenate(Wt); L=sp.csr_matrix((-Wt,(I,J)),shape=(len(v),)*2); return L-sp.diags(np.asarray(L.sum(1)).ravel())
def harmonic(v,f,a,b):
    L=cot(v,f); n=len(v); x=np.zeros(n); x[b]=1; fix=np.zeros(n,bool); fix[a]=fix[b]=True; fr=~fix
    x[fr]=spl.spsolve(L[fr][:,fr].tocsc(),-L[fr][:,fix]@x[fix]); return x
def contour(v,f,x,c):
    # the loops of x = c, longest first
    s=x[f]>c; k=s.sum(1); T=f[(k==1)|(k==2)]; S=x[T]>c; E={}; nx={}
    segs=[]
    for t,b in zip(T,S):
        o=np.flatnonzero(b)[0] if b.sum()==1 else np.flatnonzero(~b)[0]; i,j,l=t[o],t[(o+1)%3],t[(o+2)%3]
        e1=(min(i,j),max(i,j)); e2=(min(i,l),max(i,l)); segs.append((e1,e2))
    for e1,e2 in segs: nx.setdefault(e1,[]).append(e2); nx.setdefault(e2,[]).append(e1)
    loops=[]; seen=set()
    for e in nx:
        if e in seen: continue
        L=[e]; seen.add(e)
        while True:
            q=[z for z in nx[L[-1]] if z not in seen]
            if not q: break
            L.append(q[0]); seen.add(q[0])
        A=np.array(L); t=(c-x[A[:,0]])/(x[A[:,1]]-x[A[:,0]]); loops.append(v[A[:,0]]*(1-t)[:,None]+v[A[:,1]]*t[:,None])
    return sorted(loops,key=lambda p:-np.linalg.norm(np.roll(p,-1,0)-p,axis=1).sum())
def around(p,M):
    q=np.vstack([p,p[:1]]); s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))]; t=np.arange(M)/M*s[-1]; return np.stack([np.interp(t,s,q[:,k]) for k in range(3)],1)
def loft(v,f,a,b,N,M,pow=1.0,ends=(.004,.996)):
    x=harmonic(v,f,a,b)
    # levels evenly spaced along the way (the mean of the rings' middles)
    lv=np.concatenate([[1e-3],np.linspace(.01,.99,120),[1-1e-3]]); C=[];K=[]
    for c in lv:
        L=contour(v,f,x,c)
        if L: C.append(around(L[0],64).mean(0)); K.append(c)
    C=np.array(C);K=np.array(K); s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]; s/=s[-1]
    t=np.linspace(ends[0],ends[1],N); lev=np.interp(t,s,K); R=[]
    for c in lev:
        r=around(contour(v,f,x,c)[0],M*8)
        n=np.cross(r-r.mean(0),np.roll(r,-1,0)-r.mean(0)).sum(0)
        R.append((r,n))
    out=[]; ax=np.gradient(np.array([r.mean(0) for r,_ in R]),axis=0); prev=None
    for i,(r,n) in enumerate(R):
        if n@ax[i]<0: r=r[::-1]
        if prev is None: r8=r
        else:
            q=r-r.mean(0); p=prev-prev.mean(0); best=min(range(0,len(r),4),key=lambda k:((np.roll(q,-k,0)[::16]-p[::16])**2).sum()); best=min(range(best-4,best+5),key=lambda k:((np.roll(q,-k,0)[::16]-p[::16])**2).sum()); r8=np.roll(r,-best,0)
        prev=r8; out.append(r8)
    return fair(out,M),x
def solid(v,f,cell=1.4,pad=14):
    # the inside of a closed mesh on a grid, as a signed distance (mm, inside positive)
    from scipy.ndimage import distance_transform_edt as edt
    m=trimesh.Trimesh(v,f,process=False); lo=v.min(0)-pad; n=np.ceil((v.max(0)+pad-lo)/cell).astype(int)+1
    g=np.stack(np.meshgrid(*[np.arange(k) for k in n],indexing='ij'),-1).reshape(-1,3)*cell+lo
    c=np.zeros(len(g),bool); q=np.all((g>v.min(0)-cell)&(g<v.max(0)+cell),axis=1); from trimesh.ray.ray_pyembree import RayMeshIntersector as R; c[q]=R(m).contains_points(g[q]); I=c.reshape(n)
    return (edt(I)-edt(~I))*cell,lo,cell
def fromgrid(D,lo,cell,iso=0,sm=1.):
    from skimage.measure import marching_cubes
    from scipy.ndimage import gaussian_filter
    v,f,_,_=marching_cubes(gaussian_filter(D,sm),iso); m=trimesh.Trimesh(v*cell+lo,f[:,::-1],process=True)
    if m.volume<0: m.invert()
    m=max(m.split(only_watertight=False),key=lambda x:len(x.faces)); return np.array(m.vertices),np.array(m.faces)
def closing(v,f,r,cell=1.6):
    from scipy.ndimage import distance_transform_edt as edt
    D,lo,c=solid(v,f,cell,pad=r+8); big=D>-r; E=edt(big)*c; return fromgrid(E-r,lo,c)
def fair(R,M,it=160):
    # rings (closed lines of many points) -> M points each, the lines from ring to ring straight and even: each point slides along its own ring
    N=len(R); L=[];S=[]
    for r in R: q=np.vstack([r,r[:1]]); s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))]; L.append(q);S.append(s/s[-1])
    ev=lambda i,t: np.stack([np.interp(t%1,S[i],L[i][:,k]) for k in range(3)],1)
    T=np.tile(np.arange(M)/M,(N,1)); P=np.array([ev(i,T[i]) for i in range(N)]); ln=np.array([np.linalg.norm(np.diff(q,axis=0),axis=1).sum() for q in L])
    for _ in range(it):
        A=P.copy(); A[1:-1]=(P[2:]+P[:-2])/2; A[0]=2*P[1]-P[2]; A[-1]=2*P[-2]-P[-3]
        tg=np.roll(P,-1,1)-np.roll(P,1,1); tg/=np.linalg.norm(tg,axis=2,keepdims=True)+1e-9; d=((A-P)*tg).sum(2)/ln[:,None]
        d=np.clip(d,-.3/M,.3/M); d[0]*=.3; d[-1]*=.3
        a=(np.roll(T,-1,1)+(np.arange(M)==M-1)); b=(np.roll(T,1,1)-(np.arange(M)==0)); T=T+.6*d+.25*((a+b)/2-T)
        for i in range(N): P[i]=ev(i,T[i])
    return P
def smooth(G,n=2,ku=.5,kv=.35):
    G=G.copy()
    for _ in range(n):
        for k,s in ((ku,1),(-ku*1.04,1)):
            D=np.zeros_like(G); D[1:-1]=(G[2:]+G[:-2])/2-G[1:-1]; G=G+k*D
        for k in (kv,-kv*1.04): G=G+k*((np.roll(G,1,1)+np.roll(G,-1,1))/2-G)
    return G
def gridfaces(N,M):
    i=np.arange(N-1)[:,None]; j=np.arange(M)[None]; a=i*M+j; b=i*M+(j+1)%M; c=a+M; d=b+M
    return np.vstack([np.stack([a,b,c],-1).reshape(-1,3),np.stack([b,d,c],-1).reshape(-1,3)])
def capfaces(N,M):
    F=gridfaces(N,M); j=np.arange(M); A=N*M; B=N*M+1; return np.vstack([F,np.stack([np.full(M,A),(j+1)%M,j],1),np.stack([np.full(M,B),(N-1)*M+j,(N-1)*M+(j+1)%M],1)])
def capped(G): return np.vstack([G.reshape(-1,3),G[0].mean(0)[None],G[-1].mean(0)[None]])
BONE={'hum':'FJ3368','rad':'FJ3349','uln':'FJ3391','sca':'FJ3384','cla':'FJ3362'}
def bones():
    return {k:clean(*obj(n)) for k,n in BONE.items()}
_near={}
def near(k,p,B=[None]):
    if B[0] is None: B[0]=bones()
    if k not in _near: _near[k]=cKDTree(trimesh.sample.sample_surface(trimesh.Trimesh(*B[0][k],process=False),40000,seed=2)[0])
    return _near[k].query(p)[0]
# name: element, rings, sides, where it starts, where it ends (points of its skin)
CLOSE={'bra':11,'edc':5,'fds':5,'fdp':6}
low=lambda n: (lambda v: v[:,2]<np.sort(v[:,2])[n]); high=lambda n: (lambda v: v[:,2]>np.sort(v[:,2])[-n])
MUS={
 'bil':('FJ1478',64,32,lambda v:(v[:,0]>v[:,0].max()-6)&(v[:,2]>1320),lambda v:v[:,2]<v[:,2].min()+3),
 'bis':('FJ1512',56,32,lambda v:v[:,2]>v[:,2].max()-3,lambda v:v[:,2]<v[:,2].min()+4),
 'bra':('FJ1486',48,40,lambda v:v[:,2]>v[:,2].max()-6,lambda v:v[:,2]<v[:,2].min()+4),
 'cor':('FJ1488',32,20,lambda v:v[:,2]>v[:,2].max()-5,lambda v:v[:,2]<v[:,2].min()+4),
 'tla':('FJ1477',56,36,lambda v:v[:,2]>v[:,2].max()-4,lambda v:v[:,2]<v[:,2].min()+4),
 'tlo':('FJ1479',56,32,lambda v:v[:,2]>v[:,2].max()-14,lambda v:v[:,2]<v[:,2].min()+6),
 'tme':('FJ1480',44,32,lambda v:v[:,2]>v[:,2].max()-4,lambda v:v[:,2]<v[:,2].min()+4),
 'dac':('FJ1467',40,48,lambda v:(near('sca',v)<1.6)&(v[:,2]>1325),lambda v:v[:,2]<v[:,2].min()+4),
 'dcl':('FJ1468',40,48,lambda v:(near('cla',v)<1.3)&(v[:,2]>1318),lambda v:v[:,2]<v[:,2].min()+4),
 'dsp':('FJ1513',44,48,lambda v:(near('sca',v)<1.6)&(v[:,2]>1290),lambda v:v[:,2]<v[:,2].min()+5),
 'brd':('FJ1487',72,28,lambda v:v[:,2]>v[:,2].max()-4,lambda v:v[:,2]<v[:,2].min()+4),
 'ecl':('FJ1490',64,20,lambda v:v[:,2]>v[:,2].max()-4,lambda v:v[:,2]<v[:,2].min()+4),
 'prt':('FJ1474',40,24,lambda v:v[:,2]>v[:,2].max()-5,lambda v:v[:,2]<v[:,2].min()+4),
 'fcr':('FJ1496',56,20,lambda v:v[:,2]>v[:,2].max()-4,lambda v:v[:,2]<v[:,2].min()+4),
 'tma':('FJ1507',32,28,lambda v:v[:,0]>v[:,0].max()-6,lambda v:v[:,0]<v[:,0].min()+8),
 'ssp':('FJ1506',32,24,lambda v:v[:,0]>v[:,0].max()-6,lambda v:v[:,0]<v[:,0].min()+5),
 'isp':('FJ1500',36,40,lambda v:v[:,0]>v[:,0].max()-4,lambda v:v[:,0]<v[:,0].min()+6),
 'tmi':('FJ1508',32,20,lambda v:v[:,2]<v[:,2].min()+6,lambda v:v[:,2]>v[:,2].max()-6),
 'ssc':('FJ1504',36,44,lambda v:v[:,0]>v[:,0].max()-4,lambda v:v[:,0]<v[:,0].min()+6),
}
# the forearm's: cut across at the wrist, for they go on under the skin of the hand (a fifth number: how far down, mm above the wrist's middle)
top=lambda k: (lambda v:v[:,2]>v[:,2].max()-k); foot=lambda v:v[:,2]<v[:,2].min()+1.5
FMUS={
 'ecb':('FJ1489',56,18,top(4),foot,-6), 'edc':('FJ1492',56,28,top(5),foot,6), 'edm':('FJ1491',44,12,top(5),foot,4), 'ecu':('FJ1472',56,20,top(5),foot,2),
 'anc':('FJ1485',22,20,top(8),lambda v:v[:,2]<v[:,2].min()+4,None), 'apl':('FJ1484',40,18,top(6),foot,0), 'epb':('FJ1494',30,12,top(4),foot,0), 'epl':('FJ1495',34,12,top(4),foot,-2),
 'pal':('FJ1502',56,16,top(4),foot,2), 'fcu':('FJ1473',52,24,top(5),foot,0), 'fcv':('FJ1518',40,16,top(6),lambda v:v[:,2]<v[:,2].min()+4,None),
 'fds':('FJ1475',54,28,top(5),foot,14), 'fdp':('FJ1497',44,24,top(6),foot,16), 'fpl':('FJ1498',40,14,top(4),foot,4), 'sup':('FJ1505',24,20,top(6),lambda v:v[:,2]<v[:,2].min()+4,None),
}
W0Z=806.
def clipped(v,f,h):
    # what lies above the plane, its triangles divided there: an open end
    from trimesh.intersections import slice_faces_plane
    a=np.array([-.12,-.06,1.]); a/=np.linalg.norm(a); v,f,_=slice_faces_plane(v,f,a,np.array([-250.5,-118.5,W0Z+h])); return clean(v,f)
if __name__=='__main__':
    G={};ims=[];lab=[]; only=sys.argv[1:]
    for k,(e,N,M,a,b,*h) in {**MUS,**FMUS}.items():
        if only and k not in only: continue
        v,f=clean(*obj(e))
        if k in CLOSE: v,f=closing(v,f,CLOSE[k])
        else: v,f=refine(v,f)
        if h and h[0] is not None: v,f=clipped(v,f,h[0])
        A,Bb=a(v),b(v); print(k,'origin',A.sum(),'insertion',Bb.sum(),end=' ')
        g,x=loft(v,f,A,Bb,N,M); g=smooth(g,2); G[k]=g
        c=capped(g); F=capfaces(N,M); m=trimesh.Trimesh(c,F,process=False); m0=trimesh.Trimesh(v,f,process=False)
        if m.volume<0: G[k]=g=g[:,::-1]; c=capped(g); m=trimesh.Trimesh(c,F,process=False)
        d=cKDTree(trimesh.sample.sample_surface(m,20000,seed=1)[0]).query(v)[0]; print('vol',round(m.volume/1000,1),'of',round(m0.volume/1000,1),'off mean %.2f 98%% %.2f max %.2f'%(d.mean(),np.percentile(d,98),d.max()))
        stripes=(np.arange(M)%4<2).astype(float); col=np.array([190,80,70.])*(1-.35*np.tile(stripes,N)[:,None]); col=np.vstack([col,[[190,80,70]]*2])
        at=(c.min(0)+c.max(0))/2; r=np.linalg.norm(c.max(0)-c.min(0))
        for ev in ((-.25,-1,.05),(.25,1,.05)): ims.append(render([(c,F,col)],at+np.array(ev)*r*2.2,at,fov=28,size=(190,270))); lab.append(k)
    if only: G={**dict(np.load(W+'lofts.npz')),**G}
    np.savez(W+'lofts.npz',**G); sheet(ims,12,OUT+'lofts.jpg',lab)
    # the arm out of the body's skin
    v,f=obj('FJ2810'); g=f[((v[:,0]<-140)&(v[:,2]>620)&(v[:,2]<1300))[f].all(1)]; a=trimesh.Trimesh(v,g,process=False); a.remove_unreferenced_vertices(); a=sorted(a.split(only_watertight=False),key=lambda c:c.bounds[0][0])[0]; np.savez(W+'armskin.npz',v=a.vertices,f=a.faces)
#@ skin2
# the skin: MakeHuman's hand, the forearm laid onto BodyParts3D's skin, cut by a smooth slanting line, with an edge of its own thickness
from grasp import *
from trimesh.ray.ray_pyembree import RayMeshIntersector as RMI
def cutfield(p,r):
    # over 0: cut away. The line runs from the back of the upper arm, over the elbow's sides, down onto the front of the forearm
    up=unit(unit(r.gh-r.el)-unit(r.W0-r.el)); a=(p-r.el)@up; f=unit(np.array([0,-1,0])-np.array([0,-1,0])@up*up); m=np.cross(up,f); q=p-r.el-np.outer(a,up); phi=np.arctan2(q@m,q@f)
    return a-(-7-33*np.cos(phi-.12)+3*np.cos(2*phi+.6))
def skinrest(r,sub=2):
    S=r.S; v,q,Wm,al=S['v'],S['q'],S['W'],S['al']; keep=(al>-.62)|(Wm[:,2:].sum(1)>.5); q=q[keep[q].all(1)]; m=trimesh.Trimesh(v,tri(q),process=False)
    import networkx as nx; from scipy.sparse import csr_matrix; from scipy.sparse.csgraph import connected_components
    e=np.vstack([q[:,[0,1]],q[:,[1,2]],q[:,[2,3]]]); lab=connected_components(csr_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(len(v),)*2),directed=False)[1]; tip=np.argmin(v[:,2]*(Wm[:,2:].sum(1)>.9)-1e6*(Wm[:,2:].sum(1)>.9)); q=q[lab[q[:,0]]==lab[tip]]
    u,iv=np.unique(q,return_inverse=True); q=iv.reshape(-1,4); A=np.c_[v[u],Wm[u],al[u]]
    for _ in range(sub): A,q=catmull(A,q)
    v=A[:,:3]; w=np.maximum(A[:,3:-1],0); al=A[:,-1]
    b=np.load(W+'armskin.npz'); bm=trimesh.Trimesh(b['v'],b['f'],process=False); bm=max(bm.split(only_watertight=False),key=lambda x:-x.bounds[0][0]*1000+len(x.faces)); sv=trimesh.smoothing.filter_taubin(bm.copy(),iterations=8).vertices; bm=trimesh.Trimesh(sv,bm.faces,process=False)
    F=tri(q); n=trimesh.Trimesh(v,F,process=False).vertex_normals; R=RMI(bm); d=np.zeros(len(v)); ok=np.zeros(len(v),bool); best=np.full(len(v),1e9)
    act=np.flatnonzero(al<1.12)
    for s in (1,-1):
        o=v[act]-n[act]*s*2.; loc,ray,_=R.intersects_location(o,n[act]*s,multiple_hits=False); t=((loc-v[act[ray]])*n[act[ray]]).sum(1); g=(np.abs(t)<22)&(np.abs(t)<np.abs(best[act[ray]])); i=act[ray[g]]; best[i]=t[g]; d[i]=t[g]; ok[i]=True
    L=lap(len(v),F); d=diffuse(d,ok,L,70); k=1-sst(al,.90,1.12); print('forearm moved onto the scan: mean %.1f max %.1f mm, found %.2f'%(np.abs(d*k)[act].mean(),np.abs(d*k).max(),ok[act].mean())); v=v+n*(d*k)[:,None]
    for _ in range(9): v=v+(k*.5)[:,None]*(L@v-v)
    return v,q,w,al
def lap(n,F):
    import scipy.sparse as sp; e=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]); A=sp.csr_matrix((np.ones(2*len(e)),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(n,n)); A.data[:]=1; return sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
def diffuse(d,ok,L,it):
    w=ok.astype(float); x=d*w
    for _ in range(40): x=np.where(ok,d,L@x)
    for _ in range(it): x=.5*x+.5*(L@x)
    return x
def weights3(v,w,al,r):
    # share of the upper arm, the ulna, the radius, the hand; the fingers from the MakeHuman weights
    AX=unit(r.W0-r.el); UP=unit(r.gh-r.el); up=unit(UP-AX); q=(v-r.el)@up; f=np.array([0,-1,0.]); f=unit(f-(f@up)*up); fr=(v-r.el)@f
    lo=np.where(fr>0,-22,-34); hi=np.where(fr>0,22,30); a=sst(q,lo,hi)*(al<.5); t=(v-r.el)@AX/np.linalg.norm(r.W0-r.el); tw=sst(t,.0,.92)*.97; hw=w[:,2:].sum(1); h=np.maximum(sst(t,.90,1.09),(hw>.98)*1.); h=np.where(t<.8,0,h)
    B=np.stack([a,(1-a)*(1-h)*(1-tw),(1-a)*(1-h)*tw,h],1); return B/B.sum(1,keepdims=True)
class Skin:
    def __init__(s,r,H):
        s.r=r; s.H=H; s.v,s.q,s.w,s.al=skinrest(r); s.F=tri(s.q); s.B=weights3(s.v,s.w,s.al,r); L_=lap(len(s.v),s.F)
        for _ in range(26): s.B=.5*s.B+.5*(L_@s.B)
        w2=np.zeros((len(s.v),16)); w2[:,0]=s.w[:,:7].sum(1)
        for k,n in enumerate(H.F): w2[:,1+k]=s.w[:,H.names.index(n)]
        s.w2=w2/w2.sum(1,keepdims=True); s.cut=cutfield(s.v,r)
    def pose(s,T,qh):
        Rh,Th=s.H.bones(qh); p=dqs(s.v,s.w2,Rh,Th); return dqs(p,s.B,[T[k][0] for k in ('hum','uln','rad','han')],[T[k][1] for k in ('hum','uln','rad','han')])
#@ skinuv
# the hand's skin with MakeHuman's own unfolding (CC0) carried through the subdivision: which place of the picture lies where on the hand
from skin2 import *
import numba as nb
SIDE=1024
def unfold(r,sub=2):
    V,Q,T,QT=body(.55); J,B=joints(V); H={k.replace('____head',''):v for k,v in J.items() if '____head' in k and '.R' in k}; E,Wr=H['lowerarm01.R'],H['wrist.R']
    q4=[i for i,q in enumerate(Q) if len(q)==4]; Qa=np.array([Q[i] for i in q4]); Qt=np.array([QT[i] for i in q4]); C=V[Qa].mean(1); ax=unit(Wr-E); al=np.einsum('ij,j->i',C-E,ax); upp=unit(H['upperarm01.R']-E); up_=np.einsum('ij,j->i',C-E,upp); s=(C[:,0]<-150)&((al>-10)|(up_<130)); qt=Qt[s]
    S=r.S; v,q,Wm,al=S['v'],S['q'],S['W'],S['al']; assert len(q)==len(qt); keep=(al>-.62)|(Wm[:,2:].sum(1)>.5); k=keep[q].all(1); q=q[k]; qt=qt[k]
    from scipy.sparse import csr_matrix; from scipy.sparse.csgraph import connected_components
    e=np.vstack([q[:,[0,1]],q[:,[1,2]],q[:,[2,3]]]); lab=connected_components(csr_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(len(v),)*2),directed=False)[1]; tip=np.argmin(v[:,2]*(Wm[:,2:].sum(1)>.9)-1e6*(Wm[:,2:].sum(1)>.9)); k=lab[q[:,0]]==lab[tip]; q=q[k]; qt=qt[k]
    u,iv=np.unique(qt,return_inverse=True); A=T[u].copy(); c=iv.reshape(-1,4)
    for _ in range(sub): A,c=catmull(A,c)
    e=np.vstack([c[:,[0,1]],c[:,[1,2]],c[:,[2,3]]]); isl=connected_components(csr_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(len(A),)*2),directed=False)[1]; return A,c,isl
@nb.njit(cache=True)
def raster(P,F,n,I,B):
    for t in range(len(F)):
        a,b,c=F[t]; ax,ay=P[a,0]*n-.5,P[a,1]*n-.5; bx,by=P[b,0]*n-.5,P[b,1]*n-.5; cx,cy=P[c,0]*n-.5,P[c,1]*n-.5; ar=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax)
        if abs(ar)<1e-12: continue
        for y in range(max(0,int(np.ceil(min(ay,by,cy)))),min(n-1,int(np.floor(max(ay,by,cy))))+1):
            for x in range(max(0,int(np.ceil(min(ax,bx,cx)))),min(n-1,int(np.floor(max(ax,bx,cx))))+1):
                e0=((bx-x)*(cy-y)-(by-y)*(cx-x))/ar; e1=((cx-x)*(ay-y)-(cy-y)*(ax-x))/ar; e2=1-e0-e1
                if e0>=-1e-6 and e1>=-1e-6 and e2>=-1e-6: I[y,x]=t; B[y,x,0]=e0; B[y,x,1]=e1; B[y,x,2]=e2
def layout(A,c,isl,cut,q):
    # the islands of the hand below the cut, side by side in one square: returns the picture's own coordinates (0 to 1) of every corner
    need=(cut[q]<14).any(1); ids=[i for i in np.unique(isl[c[need]].ravel())]; X=np.full_like(A,-1.); box=[]
    for i in ids: k=np.unique(c[need][isl[c[need][:,0]]==i]); box.append((i,k,A[k].min(0),A[k].max(0)))
    return X,box,need
#@ skinmap
# the hand's skin laid out flat on MakeHuman's own unfolding, noise that is the same everywhere, and where the nails lie: what flay and contact stand on
from skinuv import *
from grasp import Hand
N=1024
def hashn(i,j,k,s): x=np.sin(i*127.1+j*311.7+k*74.7+s*19.19)*43758.5453; return x-np.floor(x)
def vnoise(p,s=0):
    i=np.floor(p); f=p-i; f=f*f*(3-2*f); o=0
    for a in (0,1):
        for b in (0,1):
            for c in (0,1): o=o+hashn(i[:,0]+a,i[:,1]+b,i[:,2]+c,s)*np.where(a,f[:,0],1-f[:,0])*np.where(b,f[:,1],1-f[:,1])*np.where(c,f[:,2],1-f[:,2])
    return o
def fbm(p,s=0,o=3): return sum(vnoise(p*2**k,s+k)*.5**k for k in range(o))/sum(.5**k for k in range(o))
def cells(p,s=0):   # distance to the wall between the two nearest seeds
    i=np.floor(p); d1=np.full(len(p),9.); d2=d1.copy()
    for a in (-1,0,1):
        for b in (-1,0,1):
            for c in (-1,0,1):
                q=i+[a,b,c]; j=np.stack([hashn(q[:,0],q[:,1],q[:,2],s+t) for t in (0,5,9)],1); d=np.linalg.norm(q+j-p,axis=1); n=d<d1; d2=np.where(n,d1,np.minimum(d2,d)); d1=np.where(n,d,d1)
    return d2-d1
g=lambda x,s: np.exp(-(x/s)**2)
def places(r):
    A,c,isl=unfold(r); v,q,w,al=skinrest(r); mm=(v-r.W0)@unit(r.W0-r.el); P=np.full_like(A,-1.); k=isl[c[:,0]]==1; u=np.unique(c[k]); lo,hi=A[u].min(0),A[u].max(0); s=.985/max(hi-lo); P[u]=(A[u]-lo)*s+.0075
    need=(~k)&(mm[q]>-52).any(1); u=np.unique(c[need]); lo,hi=A[u].min(0),A[u].max(0); print('strip',hi-lo); a=(A[u]-lo)/(hi-lo); P[u]=np.stack([.44+a[:,1]*.545,.74+a[:,0]*.17],1); return P,c,k|need,v,q,w,mm
def nails(v,F,H,L):
    n=trimesh.Trimesh(v,F,process=False).vertex_normals; C=((L@v-v)*n).sum(1); o=[]
    for i in range(5):
        J=H.J[i]; tip=H.tip[i]; x=unit(tip-J[2]); bk=unit(H.back[i]-(H.back[i]@x)*x); sd=np.cross(x,bk); q=v-J[2]; s,y,z=q@x,q@sd,q@bk; l=np.linalg.norm(tip-J[2]); k=(s>.2*l)&(s<.8*l)&(np.abs(y)<11)&(z>-2)&(np.abs(z)<9)&(n@bk>.2); k&=C>np.percentile(C[k],86); a,b=np.percentile(y[k],[4,96]); x0=np.percentile(s[k],2); x1=l-1.2 if i else l+.2; o.append(((x0+x1)/2,(a+b)/2,(x1-x0)/2,(b-a)/2+.2))
        print('nail',i,np.round(o[-1],1))
    return o
#@ sim
import sys
# the muscles at every key: rings that keep their volume, tendons that keep their length, bones and neighbours they may not enter
from keys import *
from loft import bones,capped,capfaces,MUS,solid,near
import numba as nb, time
from scipy.spatial import cKDTree
NM=['bil','bis','bra','cor','tla','tlo','tme','dac','dcl','dsp','brd','ecl','prt','fcr','tma','ssp','isp','tmi','ssc']
BN=['hum','sca','cla','uln','rad']; TB=dict(hum='hum',sca='gir',cla='gir',uln='uln',rad='rad')
def fore(p,T,r):
    # how the forearm's flesh goes: with the ulna at the elbow, more and more with the radius towards the wrist
    ax=unit(r.W0-r.el); t=(p-r.el)@ax/np.linalg.norm(r.W0-r.el); w=sst(t,.0,.92)*.97; return dqs(p,np.stack([1-w,w],1),[T['uln'][0],T['rad'][0]],[T['uln'][1],T['rad'][1]])
@nb.njit(cache=True,fastmath=True)
def polar(A,q):
    for _ in range(4):
        w,x,y,z=q; R=np.array([[1-2*(y*y+z*z),2*(x*y-w*z),2*(x*z+w*y)],[2*(x*y+w*z),1-2*(x*x+z*z),2*(y*z-w*x)],[2*(x*z-w*y),2*(y*z+w*x),1-2*(x*x+y*y)]])
        o=np.zeros(3); d=1e-9
        for k in range(3):
            a0,a1,a2=A[0,k],A[1,k],A[2,k]; r0,r1,r2=R[0,k],R[1,k],R[2,k]
            o[0]+=r1*a2-r2*a1; o[1]+=r2*a0-r0*a2; o[2]+=r0*a1-r1*a0; d+=r0*a0+r1*a1+r2*a2
        o=o/abs(d); a=np.sqrt((o*o).sum())
        if a<1e-7: break
        s=np.sin(a/2)/a; c=np.cos(a/2); u0,u1,u2=o*s
        q=np.array([c*w-u0*x-u1*y-u2*z,c*x+u0*w+u1*z-u2*y,c*y+u1*w+u2*x-u0*z,c*z+u2*w+u0*y-u1*x]); q/=np.sqrt((q*q).sum())
    w,x,y,z=q; return q,np.array([[1-2*(y*y+z*z),2*(x*y-w*z),2*(x*z+w*y)],[2*(x*y+w*z),1-2*(x*x+z*z),2*(y*z-w*x)],[2*(x*z-w*y),2*(y*z+w*x),1-2*(x*x+y*y)]])
@nb.njit(cache=True,fastmath=True)
def samp(D,lo,c,p):
    x=(p[0]-lo[0])/c;y=(p[1]-lo[1])/c;z=(p[2]-lo[2])/c; i=int(x);j=int(y);k=int(z)
    if i<0 or j<0 or k<0 or i>=D.shape[0]-1 or j>=D.shape[1]-1 or k>=D.shape[2]-1: return -99.
    a=x-i;b=y-j;g=z-k
    return ((D[i,j,k]*(1-a)+D[i+1,j,k]*a)*(1-b)+(D[i,j+1,k]*(1-a)+D[i+1,j+1,k]*a)*b)*(1-g)+((D[i,j,k+1]*(1-a)+D[i+1,j,k+1]*a)*(1-b)+(D[i,j+1,k+1]*(1-a)+D[i+1,j+1,k+1]*a)*b)*g
@nb.njit(cache=True,fastmath=True)
def bone_push(P,Acc,free,D,lo,c,R,t,mar):
    for i in range(len(P)):
        if free[i]<=0: continue
        d=P[i]-t; q=np.array([R[0,0]*d[0]+R[1,0]*d[1]+R[2,0]*d[2],R[0,1]*d[0]+R[1,1]*d[1]+R[2,1]*d[2],R[0,2]*d[0]+R[1,2]*d[1]+R[2,2]*d[2]])
        s=samp(D,lo,c,q)+mar
        if s>0:
            h=c*.7; g=np.zeros(3)
            for k in range(3):
                e=np.zeros(3); e[k]=h; g[k]=samp(D,lo,c,q+e)-samp(D,lo,c,q-e)
            l=np.sqrt((g*g).sum())+1e-9; g=-g/l*min(s,3.); Acc[i]+=np.array([R[0,0]*g[0]+R[0,1]*g[1]+R[0,2]*g[2],R[1,0]*g[0]+R[1,1]*g[1]+R[1,2]*g[2],R[2,0]*g[0]+R[2,1]*g[1]+R[2,2]*g[2]])*1.2
@nb.njit(cache=True,fastmath=True)
def spread(P,Acc,free,off,NN,MM,k0,cap):
    # what pushes a point pushes its neighbours a little too: no spikes
    for m in range(len(NN)):
        N=NN[m];M=MM[m];o=off[m]; A=Acc[o:o+N*M].copy()
        for i in range(N):
            a=max(i-1,0);b=min(i+1,N-1)
            for j in range(M):
                v=k0*A[i*M+j]+(1-k0)*.25*(A[a*M+j]+A[b*M+j]+A[i*M+(j+1)%M]+A[i*M+(j-1)%M]); l=np.sqrt((v*v).sum())
                if l>cap: v*=cap/l
                P[o+i*M+j]+=v*free[o+i*M+j]
@nb.njit(cache=True,fastmath=True)
def ring_step(P,off,NN,MM,C0,R0,L0,ten,Q,ks,tone,w_out,rnd,bulge,kc,free,A0,wc):
    for m in range(len(NN)):
        N=NN[m];M=MM[m];o=off[m]; ro=rnd[m]; C=np.zeros((N,3))
        for i in range(N):
            for j in range(M): C[i]+=P[o+i*M+j]
            C[i]/=M
        S=C.copy()
        for _ in range(3):
            Z=S.copy()
            for i in range(1,N-1): S[i]=.5*Z[i]+.25*(Z[i-1]+Z[i+1])
        lt=0.;lb=0.;tot=0.
        for i in range(N-1):
            d=S[i+1]-S[i]; tot+=np.sqrt((d*d).sum()); lt+=L0[ro+i]*ten[ro+i]; lb+=L0[ro+i]*(1-ten[ro+i])
        lam=min(max((tot-lt)/max(lb,1e-6),.45),1.7)*tone[m]
        RR=np.zeros((N,3,3))
        for i in range(N):
            a=max(i-2,0); b=min(i+2,N-1); A=np.zeros((3,3))
            for k in range(a,b+1):
                for j in range(M):
                    p=P[o+k*M+j]-C[i]; q=R0[o+k*M+j]+C0[ro+k]-C0[ro+i]
                    for x in range(3):
                        for y in range(3): A[x,y]+=p[x]*q[y]
            Q[ro+i],RR[i]=polar(A,Q[ro+i])
        # all the rings' middles at once: each step as long as it should be, along the way it runs, near where they are
        T=C.copy(); al=np.zeros(N); e=np.zeros((N,3))
        for i in range(N):
            h=0.
            for j in range(M): h+=1-free[o+i*M+j]
            al[i]=kc+12.*(h/M)**1.5
        for i in range(N-1):
            l=ten[ro+i]+(1-ten[ro+i])*lam; d=C0[ro+i+1]-C0[ro+i]; R=.5*(RR[i]+RR[i+1]); g=np.zeros(3); f=S[i+1]-S[i]; fl=np.sqrt((f*f).sum())+1e-9
            for x in range(3): g[x]=l*(.3*(R[x,0]*d[0]+R[x,1]*d[1]+R[x,2]*d[2])+.7*f[x]/fl*L0[ro+i])
            gl=np.sqrt((g*g).sum())+1e-9; e[i]=g/gl*l*L0[ro+i]
        cp=np.zeros(N); dp=np.zeros((N,3))
        for i in range(N):
            di=al[i]+(1. if i>0 else 0.)+(1. if i<N-1 else 0.); rh=al[i]*C[i]
            if i>0: rh=rh+e[i-1]
            if i<N-1: rh=rh-e[i]
            if i==0: cp[0]=-1/di; dp[0]=rh/di
            else: q=di+cp[i-1]; cp[i]=-1/q; dp[i]=(rh+dp[i-1])/q
        T[N-1]=dp[N-1]
        for i in range(N-2,-1,-1): T[i]=dp[i]-cp[i]*T[i+1]
        G=np.zeros((N,M,3)); E=np.zeros((N,M,3))
        for i in range(N):
            a=max(i-2,0); b=min(i+2,N-1); s=0.; s0=0.
            for k in range(a,b): d=S[k+1]-S[k]; s+=np.sqrt((d*d).sum()); s0+=L0[ro+k]
            w=np.sqrt(s0/max(s,1e-6)); w=min(max(w,.78),1.35); w=1+(w-1)*(1-ten[ro+i])*bulge[m]; w_out[ro+i]=.85*w_out[ro+i]+.15*w; w=w_out[ro+i]; R=RR[i]
            v=np.zeros(3)
            for j in range(M):
                p=P[o+i*M+j]-C[i]; q=P[o+i*M+(j+1)%M]-C[i]; v[0]+=p[1]*q[2]-p[2]*q[1]; v[1]+=p[2]*q[0]-p[0]*q[2]; v[2]+=p[0]*q[1]-p[1]*q[0]
            ar=.5*np.sqrt((v*v).sum()); wc[ro+i]=min(max(wc[ro+i]*(1+.06*(w*w*A0[ro+i]/max(ar,1e-3)-1)),.95),1.22); w*=wc[ro+i]
            for j in range(M):
                q=R0[o+i*M+j]
                for x in range(3): G[i,j,x]=T[i,x]+w*(R[x,0]*q[0]+R[x,1]*q[1]+R[x,2]*q[2])
                E[i,j]=P[o+i*M+j]-C[i]+T[i]-G[i,j]
        for i in range(N):
            a=max(i-1,0); b=min(i+1,N-1)
            for j in range(M):
                av=(E[a,j]+E[b,j]+E[i,(j+1)%M]+E[i,(j-1)%M])/4
                P[o+i*M+j]=G[i,j]+(1-ks)*(.4*E[i,j]+.6*av)
@nb.njit(cache=True,fastmath=True)
def normals(P,off,NN,MM,out):
    for m in range(len(NN)):
        N=NN[m];M=MM[m];o=off[m]
        for i in range(N):
            a=max(i-1,0);b=min(i+1,N-1)
            for j in range(M):
                u=P[o+b*M+j]-P[o+a*M+j]; v=P[o+i*M+(j+1)%M]-P[o+i*M+(j-1)%M]; n=np.array([v[1]*u[2]-v[2]*u[1],v[2]*u[0]-v[0]*u[2],v[0]*u[1]-v[1]*u[0]]); out[o+i*M+j]=n/(np.sqrt((n*n).sum())+1e-9)
@nb.njit(cache=True,fastmath=True)
def fascia(P,Acc,free,off,NN,MM,who,a,d,L,k):
    # the sleeve round the upper arm: everything in it is pressed softly together, towards the bone
    for m in who:
        N=NN[m];M=MM[m];o=off[m]
        for i in range(N):
            for j in range(M):
                p=o+i*M+j
                if free[p]<=0: continue
                q=P[p]-a; t=(q*d).sum()
                if t<.12*L or t>1.02*L: continue
                q=q-t*d; l=np.sqrt((q*q).sum())+1e-9; Acc[p]-=q/l*k*min(1.,max(0.,(l-9)/12))
@nb.njit(cache=True,fastmath=True)
def contact(P,Acc,Nn,ia,ib,free,mar):
    for k in range(len(ia)):
        a=ia[k];b=ib[k]; n=Nn[b]; d=P[a]-P[b]; s=(d*n).sum()
        if s<mar and s>-9. and (d*d).sum()<110. and (Nn[a]*n).sum()<.1:
            e=min(mar-s,3.)*n; fa=free[a];fb=free[b]; t=fa+fb
            if t<=0: continue
            Acc[a]+=e*fa/t*.7; Acc[b]-=e*fb/t*.7
@nb.njit(cache=True,fastmath=True)
def polyc(P,Acc,free,mu,off,NN,MM,mar,k,skip,stat):
    # a point against the outline of every other muscle where it stands: out of it, along the shortest way in the outline's plane
    nm=len(NN); mx=0; stat[:]=0
    Ce=np.zeros((nm,80,3)); Te=np.zeros((nm,80,3)); Ra=np.zeros((nm,80)); lo=np.zeros((nm,3)); hi=np.zeros((nm,3))
    for m in range(nm):
        N=NN[m];M=MM[m];o=off[m]; lo[m]=1e9; hi[m]=-1e9
        for i in range(N):
            for j in range(M):
                for x in range(3):
                    v=P[o+i*M+j,x]; Ce[m,i,x]+=v/M; lo[m,x]=min(lo[m,x],v); hi[m,x]=max(hi[m,x],v)
            for j in range(M): d=P[o+i*M+j]-Ce[m,i]; Ra[m,i]=max(Ra[m,i],np.sqrt((d*d).sum()))
        for i in range(N): d=Ce[m,min(i+1,N-1)]-Ce[m,max(i-1,0)]; Te[m,i]=d/(np.sqrt((d*d).sum())+1e-9)
    X=np.zeros((80,2))
    for p in range(len(P)):
        a=mu[p]; q0=P[p,0];q1=P[p,1];q2=P[p,2]
        for m in range(nm):
            if m==a or skip[a,m]: continue
            if q0<lo[m,0]-mar or q1<lo[m,1]-mar or q2<lo[m,2]-mar or q0>hi[m,0]+mar or q1>hi[m,1]+mar or q2>hi[m,2]+mar: continue
            N=NN[m];M=MM[m];o=off[m]; u=(q0-Ce[m,0,0])*Te[m,0,0]+(q1-Ce[m,0,1])*Te[m,0,1]+(q2-Ce[m,0,2])*Te[m,0,2]
            for i in range(N-1):
                v=(q0-Ce[m,i+1,0])*Te[m,i+1,0]+(q1-Ce[m,i+1,1])*Te[m,i+1,1]+(q2-Ce[m,i+1,2])*Te[m,i+1,2]
                if u>=0 and v<0:
                    t=u/(u-v); r=1-t; c0=r*Ce[m,i,0]+t*Ce[m,i+1,0]; c1=r*Ce[m,i,1]+t*Ce[m,i+1,1]; c2=r*Ce[m,i,2]+t*Ce[m,i+1,2]; d0=q0-c0;d1=q1-c1;d2=q2-c2
                    if d0*d0+d1*d1+d2*d2<(max(Ra[m,i],Ra[m,i+1])+mar)**2:
                        t0=r*Te[m,i,0]+t*Te[m,i+1,0];t1=r*Te[m,i,1]+t*Te[m,i+1,1];t2=r*Te[m,i,2]+t*Te[m,i+1,2]; l=1/(np.sqrt(t0*t0+t1*t1+t2*t2)+1e-9); t0*=l;t1*=l;t2*=l
                        if abs(t0)<.7: a0=1-t0*t0;a1=-t0*t1;a2=-t0*t2
                        else: a0=-t1*t0;a1=1-t1*t1;a2=-t1*t2
                        l=1/np.sqrt(a0*a0+a1*a1+a2*a2); a0*=l;a1*=l;a2*=l; b0=t1*a2-t2*a1;b1=t2*a0-t0*a2;b2=t0*a1-t1*a0
                        px=d0*a0+d1*a1+d2*a2; py=d0*b0+d1*b1+d2*b2
                        for j in range(M):
                            A=o+i*M+j;B=A+M; w0=r*P[A,0]+t*P[B,0]-c0;w1=r*P[A,1]+t*P[B,1]-c1;w2=r*P[A,2]+t*P[B,2]-c2; X[j,0]=w0*a0+w1*a1+w2*a2; X[j,1]=w0*b0+w1*b1+w2*b2
                        best=1e18; bj=0; bh=0.; ins=False
                        for j in range(M):
                            j2=j+1 if j<M-1 else 0; ex=X[j2,0]-X[j,0]; ey=X[j2,1]-X[j,1]; wx=px-X[j,0]; wy=py-X[j,1]; h=min(max((wx*ex+wy*ey)/(ex*ex+ey*ey+1e-12),0.),1.); bx=wx-h*ex; by=wy-h*ey; dd=bx*bx+by*by
                            if dd<best: best=dd; bj=j; bh=h
                            if (X[j,1]>py)!=(X[j2,1]>py) and px<ex*(py-X[j,1])/(ey if abs(ey)>1e-12 else 1e-12)+X[j,0]: ins=not ins
                        dd=np.sqrt(best); s=-dd if ins else dd
                        if s<mar and s>-14:
                            j2=(bj+1)%M; nx=X[bj,0]+bh*(X[j2,0]-X[bj,0])-px; ny=X[bj,1]+bh*(X[j2,1]-X[bj,1])-py; sg=(1. if ins else -1.)/(dd+1e-6); e_=min(mar-s,2.5)*k*sg; n0=(nx*a0+ny*b0)*e_;n1=(nx*a1+ny*b1)*e_;n2=(nx*a2+ny*b2)*e_
                            z0=o+i*M+bj;z1=o+i*M+j2;z2=z0+M;z3=z1+M; h0=r*(1-bh);h1=r*bh;h2=t*(1-bh);h3=t*bh; fa=free[p]; fb=h0*free[z0]+h1*free[z1]+h2*free[z2]+h3*free[z3]
                            if fa+fb>0:
                                stat[0]+=s<-1; stat[1]+=s<-2; stat[2]=min(stat[2],s); f=fa/(fa+fb); g=fb/(fa+fb)
                                Acc[p,0]+=n0*f;Acc[p,1]+=n1*f;Acc[p,2]+=n2*f
                                for z,w in ((z0,h0),(z1,h1),(z2,h2),(z3,h3)): w*=g*free[z]; Acc[z,0]-=n0*w;Acc[z,1]-=n1*w;Acc[z,2]-=n2*w
                        break
                u=v
class Sim:
    def __init__(s,r,G):
        s.r=r; s.NN=np.array([G[n].shape[0] for n in NM]); s.MM=np.array([G[n].shape[1] for n in NM]); k=s.NN*s.MM; s.off=np.r_[0,np.cumsum(k)[:-1]]; s.rnd=np.r_[0,np.cumsum(s.NN)[:-1]]; s.n=k.sum(); s.G=G
        s.P=np.vstack([G[n].reshape(-1,3) for n in NM]).copy(); s.mu=np.repeat(np.arange(len(NM)),k); s.u=np.concatenate([np.repeat(np.linspace(0,1,N),M) for N,M in zip(s.NN,s.MM)])
        B=bones(); s.sdf={}
        for b in BN:
            c=W+'sdf_%s.npz'%b
            if not os.path.exists(c): D,lo,cc=solid(*B[b],1.3,12); np.savez(c,D=(D-np.sign(D)*.5*cc).astype(np.float32),lo=lo,c=cc)
            d=np.load(c); s.sdf[b]=(d['D'].astype(np.float64),d['lo'],float(d['c']))
        s.Nn=np.zeros_like(s.P); s.free=np.ones(s.n)
        # the outside is outside: turn a muscle's sides if its skin faces in
        for m in range(len(NM)):
            i=slice(s.off[m],s.off[m]+s.NN[m]*s.MM[m]); normals(s.P,s.off,s.NN,s.MM,s.Nn); g=s.P[i].reshape(s.NN[m],s.MM[m],3); q=((g-g.mean(1,keepdims=True))*s.Nn[i].reshape(g.shape)).sum()
            if q<0: raise SystemExit('inside out: '+NM[m])
        s.who=np.array([NM.index(x) for x in ('bil','bis','bra','cor','tla','tlo','tme')]); s.tone=np.full(len(NM),.97); s.bulge=np.ones(len(NM)); s.I={k:(np.eye(3),np.zeros(3)) for k in ('gir','hum','uln','rad','han')}
        s.L0=np.full(s.NN.sum(),1.); s.ten=np.zeros(s.NN.sum()); s.Q=np.zeros((s.NN.sum(),4)); s.Q[:,0]=1; s.w=np.ones(s.NN.sum()); s.pin={}
        s.stat=np.zeros(3); s.skip=np.zeros((len(NM),len(NM)),bool)
        s.setrest()
        # out of each other and out of the bones, at rest
        s.free[:]=1
        for it in range(16): s.it(s.I,12,.12,.3,pins=False,along=False,kc=5.)
        s.setrest(); s.pins()
    def rings(s,P=None):
        P=s.P if P is None else P; return [P[o:o+N*M].reshape(N,M,3) for o,N,M in zip(s.off,s.NN,s.MM)]
    def setrest(s):
        s.C0=np.vstack([g.mean(1) for g in s.rings()]); s.R0=np.vstack([(g-g.mean(1,keepdims=True)).reshape(-1,3) for g in s.rings()]); s.rest=s.P.copy(); s.area=[]
        for m,g in enumerate(s.rings()):
            c=g.mean(1); l=np.linalg.norm(np.diff(c,axis=0),axis=1); r=s.rnd[m]; s.L0[r:r+len(c)]=np.r_[l,l[-1]]
            q=g-c[:,None]; a=.5*np.linalg.norm(np.cross(q,np.roll(q,-1,1)).sum(1),axis=1); s.area.append(a); t=1-sst(a/a.max(),.10,.30); mid=np.argmax(a); 
            if NM[m] in ('dac','dcl','dsp','ssp','isp','tmi','ssc','tma'): t*=0
            s.ten[r:r+len(c)]=t
        s.Q[:]=0; s.Q[:,0]=1; s.w[:]=1; s.A0=np.concatenate(s.area); s.wc=np.ones(len(s.A0))
    def pins(s):
        p=s.rest; dn={b:near(b,p) for b in BN}; u=s.u; R={}
        ring=np.concatenate([np.repeat(np.arange(N),M) for N,M in zip(s.NN,s.MM)]); last=np.repeat(s.NN,s.NN*s.MM)-1-ring
        def add(m,mask,key): 
            i=np.flatnonzero((s.mu==NM.index(m))&mask); R.setdefault(key,[]).append(i)
        add('bil',ring<2,'gir'); add('bil',(u>.10)&(u<.2)&(dn['hum']<6),'hum'); add('bil',last<3,'rad'); add('bis',ring<3,'gir'); add('bra',(dn['hum']<2.2)&(u<.5)&(last>5),'hum'); add('bra',(last<4),'uln'); add('cor',ring<2,'gir'); add('cor',(dn['hum']<2.2)&(u>.55),'hum'); add('cor',last<2,'hum')
        add('tla',(dn['hum']<2.2)&(u<.72),'hum'); add('tla',ring<2,'hum'); add('tla',last<3,'uln'); add('tlo',ring<3,'gir'); add('tlo',last<3,'uln'); add('tme',(dn['hum']<2.2)&(u<.8),'hum'); add('tme',ring<2,'hum'); add('tme',last<3,'uln')
        add('dac',(ring<2)|((dn['sca']<2)&(u<.15)),'gir'); add('dcl',(ring<2)|((dn['cla']<2)&(u<.2)),'gir'); add('dsp',(ring<2)|((dn['sca']<2)&(u<.25)),'gir')
        for m in ('dac','dcl','dsp'): add(m,(last<3)|((dn['hum']<1.8)&(u>.78)),'hum')
        ax=unit(s.r.W0-s.r.el); al=(p-s.r.el)@ax/np.linalg.norm(s.r.W0-s.r.el)
        for m,a in (('brd',.34),('ecl',.34),('prt',.38),('fcr',.34)): add(m,(ring<2)|((dn['hum']<2.4)&(u<.4)),'hum'); add(m,(al>a),'fore')
        for m in ('tma','ssp','isp','tmi','ssc'): add(m,(ring<2)|((dn['sca']<2.2)&(u<.62)),'gir'); add(m,(last<3)|((dn['hum']<1.6)&(u>.8)),'hum')
        for m in ('ssp','isp','ssc'): add(m,u<.74,'gir')
        s.pin={}; s.free[:]=1; done=np.zeros(s.n,bool)
        for k in ('gir','rad','uln','hum','fore'):
            i=np.unique(np.concatenate(R.get(k,[np.zeros(0,int)]))); i=i[~done[i]]; done[i]=True; s.pin[k]=i; s.free[i]=0
        # the short head's end lies on the long head: it goes with it
        i=np.flatnonzero((s.mu==1)&(last<5)); g=s.rings(p)[0]; c=g.mean(1); s.tie=(i,np.argmin(np.linalg.norm(c[None]-p[i].mean(0),axis=2)[0]))
        s.free[i]=.2
    def setpins(s,T):
        for k,i in s.pin.items(): s.P[i]=fore(s.rest[i],T,s.r) if k=='fore' else ap(T[k],s.rest[i])
        i,k=s.tie; w,x,y,z=s.Q[k]; R=Ro.from_quat([x,y,z,w]).as_matrix(); c=s.rings()[0][k].mean(0); g=(s.rest[i]-s.C0[k])@R.T+c; s.P[i]+=.6*(g-s.P[i])
    def contacts(s):
        normals(s.P,s.off,s.NN,s.MM,s.Nn); t=cKDTree(s.P); d,j=t.query(s.P,k=14,distance_upper_bound=14); j=np.where(j==s.n,0,j); ok=(s.mu[j]!=s.mu[:,None])&np.isfinite(d)&(np.einsum('ij,ikj->ik',s.Nn,s.Nn[j])<.1); f=np.argmax(ok,1); h=ok.any(1); a=np.flatnonzero(h); s.ia=a; s.ib=j[a,f[a]]
    def it(s,T,n,ks=.3,mar=.35,pins=True,along=True,kc=.12):
        tone=s.tone if along else np.ones(len(NM)); A=np.zeros_like(s.P)
        for _ in range(n):
            ring_step(s.P,s.off,s.NN,s.MM,s.C0,s.R0,s.L0,s.ten,s.Q,ks,tone,s.w,s.rnd,s.bulge,kc,s.free,s.A0,s.wc)
            normals(s.P,s.off,s.NN,s.MM,s.Nn); A[:]=0; polyc(s.P,A,s.free,s.mu,s.off,s.NN,s.MM,mar,.55,s.skip,s.stat)
            if along: a0=ap(T['hum'],s.r.gh); a1=ap(T['hum'],s.r.el); L=np.linalg.norm(a1-a0); fascia(s.P,A,s.free,s.off,s.NN,s.MM,s.who,a0,(a1-a0)/L,L,.14)
            for b in BN:
                D,lo,c=s.sdf[b]; R,t=T[TB[b]]; bone_push(s.P,A,s.free,D,lo,c,np.ascontiguousarray(R),np.ascontiguousarray(t),.3)
            spread(s.P,A,s.free,s.off,s.NN,s.MM,.5,1.2)
            if pins: s.setpins(T)
    def move(s,T,n=10,ks=.3):
        for k in range(n): s.it(T,10,ks)
        s.it(T,8,.12)
    def predict(s,Ta,Tb):   # everything first goes the way its ring's nearest pins go
        for m in range(len(NM)):
            i=slice(s.off[m],s.off[m]+s.NN[m]*s.MM[m]); 
    def fine(s,it=5):
        out=s.P.copy()
        for m in range(len(NM)):
            N,M,o,r=s.NN[m],s.MM[m],s.off[m],s.rnd[m]; g=s.P[o:o+N*M].reshape(N,M,3); c=g.mean(1); q=s.Q[r:r+N]; R=Ro.from_quat(q[:,[1,2,3,0]]).as_matrix(); G=c[:,None]+s.w[r:r+N,None,None]*np.einsum('nij,nmj->nmi',R,s.R0[o:o+N*M].reshape(N,M,3)); E=g-G; f=s.free[o:o+N*M].reshape(N,M,1)
            for _ in range(it): A=E.copy(); A[1:-1]=(E[2:]+E[:-2])/2; F=(np.roll(E,1,1)+np.roll(E,-1,1))/2; E=np.where(f<=0,E,.4*E+.35*A+.25*F)
            c2=c.copy(); pr=1-f.mean((1,2))
            for _ in range(3): k=c2.copy(); k[1:-1]=.5*c2[1:-1]+.25*(c2[2:]+c2[:-2]); c2=np.where(pr[:,None]>.3,c,k)
            out[o:o+N*M]=(G+E+(c2-c)[:,None]).reshape(-1,3)
        keep=s.P; s.P=out
        for _ in range(14): A=np.zeros_like(out); polyc(out,A,s.free,s.mu,s.off,s.NN,s.MM,.25,.5,s.skip,s.stat); spread(out,A,s.free,s.off,s.NN,s.MM,.55,1.)
        s.P=keep; return out
    def report(s,T):
        A=np.zeros_like(s.P); polyc(s.P,A,s.free,s.mu,s.off,s.NN,s.MM,0.,.5,s.skip,s.stat); out='muscle in muscle: %d under -1, %d under -2, deepest %.1f'%tuple(s.stat)
        for b in BN:
            D,lo,c=s.sdf[b]; R,t=T[TB[b]]; p=(s.P-t)@R; v=map3(D,(p-lo)/c); v[s.free<=0]=-9; out+=' | %s %d %.1f'%(b,(v>1).sum(),v.max())
        return out
def map3(D,x):
    from scipy.ndimage import map_coordinates; return map_coordinates(D,x.T,order=1,mode='constant',cval=-50)
if __name__=='__main__':
    t0=time.time(); r=Rig(); G=dict(np.load(W+'lofts.npz')); s=Sim(r,G); print('rest',round(time.time()-t0),s.report(s.I)); print('rest belly',[round(float((s.L0[s.rnd[m]:s.rnd[m]+s.NN[m]]*(1-s.ten[s.rnd[m]:s.rnd[m]+s.NN[m]])).sum())) for m in range(7)],'widest',[round(float(a.max()/100),1) for a in s.area[:7]]); 
    for m,n in enumerate(NM): q=s.ten[s.rnd[m]:s.rnd[m]+s.NN[m]]; print(n,'tendon rings',(q>.5).sum(),'of',len(q),'pinned',{k:int((s.mu[i]==m).sum()) for k,i in s.pin.items() if (s.mu[i]==m).any()},end='; ')
    print(); KEY={}; REST=dict(flex=0,abd=0,inr=0,elbow=r.th0,pron=0,ext=0,dev=0,hor=0)
    def go(a,b,n,name=None,per=9):
        for k in range(1,n+1): T=r.fk(**mix(a,b,k/n)); s.setpins(T); s.move(T,per)
        if name: 
            KEY[name]=s.fine(); g=s.rings(); A=[.5*np.linalg.norm(np.cross(q-q.mean(1,keepdims=True),np.roll(q-q.mean(1,keepdims=True),-1,1)).sum(1),axis=1).max() for q in g[:7]]; Ln=[np.linalg.norm(np.diff(q.mean(1),axis=0),axis=1).sum() for q in g[:7]]; bl=[(np.linalg.norm(np.diff(q.mean(1),axis=0),axis=1)*(1-s.ten[s.rnd[m]:s.rnd[m]+len(q)-1])).sum() for m,q in enumerate(g[:7])]
            print(name,round(time.time()-t0),s.report(T)); print('   belly mm',np.round(bl),'widest cm2',np.round(np.array(A)/100,1))
    import pickle; ST=W+'simstate.pkl'; cp=lambda: [x.copy() for x in (s.P,s.Q,s.w,s.wc)]
    def back(x): s.P,s.Q,s.w,s.wc=[a.copy() for a in x]
    base=dict(ten=s.ten,NN=s.NN,MM=s.MM,off=s.off,rnd=s.rnd,rest=s.rest,R0=s.R0,C0=s.C0,L0=s.L0,free=s.free); third=lambda a,b,k: mix(a,b,k/3)
    if sys.argv[-1]=='2':
        s4,s6=pickle.load(open(ST,'rb')); KEY=dict(np.load(W+'sim.npz'))
        for q,nm in ((K9,''),(K9L,'L')):
            back(s6)
            for k in (1,2,3): go(third(K6,q,k-1),third(K6,q,k),4,'k%d%s'%(6+k,nm))
        # the muscle that does not answer: at the first third of the lift, long and slack
        back(s4); s.bulge[:2]=0; s.tone[:2]=1.14; T=r.fk(**third(K3,K6,1)); s.move(T,14); KEY['weak']=s.fine(); print('weak',s.report(T)); np.savez(W+'sim.npz',**KEY)
    else:
        go(REST,K3,16,'k3'); s3=cp(); go(K3,third(K3,K6,1),3,'k4'); s4=cp(); go(third(K3,K6,1),third(K3,K6,2),3,'k5'); go(third(K3,K6,2),K6,3,'k6'); s6=cp(); back(s3); go(K3,K2,1,'k2'); go(K2,K1,1,'k1'); go(K1,K0,1,'k0')
        pickle.dump((s4,s6),open(ST,'wb')); np.savez(W+'sim.npz',**base,**KEY)
#@ tidy
# after the simulation: each upper-arm muscle's rings stand across its own line again, what is left of the dents is evened out, then everything is parted once more, softly
from sim import *
def rot_to(a,b):
    v=np.cross(a,b); c=(a*b).sum(-1); K=np.zeros((len(a),3,3)); K[:,0,1]=-v[:,2];K[:,0,2]=v[:,1];K[:,1,0]=v[:,2];K[:,1,2]=-v[:,0];K[:,2,0]=-v[:,1];K[:,2,1]=v[:,0]; return np.eye(3)+K+K@K/(1+c)[:,None,None]
def tang(c): t=np.gradient(c,axis=0); return t/(np.linalg.norm(t,axis=1,keepdims=True)+1e-9)
def tidy(g,g0,f,ten,it=14):
    N,M,_=g.shape; c=g.mean(1); c0=g0.mean(1); r0=g0-c0[:,None]; pin=(1-f.mean(1))>.3; c2=c.copy()
    for _ in range(14): k=c2.copy(); k[1:-1]=.5*c2[1:-1]+.25*(c2[2:]+c2[:-2]); c2=np.where(pin[:,None],c,k)
    R=np.zeros((N,3,3)); a0=tang(c0); t=tang(c2)
    for i in range(N):
        A=np.zeros((3,3))
        for k in range(max(i-2,0),min(i+3,N)): A+=(g[k]-c[k]).T@r0[k]
        A+=np.outer(t[i],a0[i])*np.abs(np.trace(A)+1)*.5; U,S,V=np.linalg.svd(A); R[i]=U@np.diag([1,1,np.linalg.det(U@V)])@V
    q=Ro.from_matrix(R).as_quat()
    for i in range(1,N): q[i]*=np.sign(q[i]@q[i-1]) or 1
    for _ in range(6): k=q.copy(); k[1:-1]=.5*q[1:-1]+.25*(q[2:]+q[:-2]); q=np.where(pin[:,None],q,k); q/=np.linalg.norm(q,axis=1,keepdims=True)
    R=Ro.from_quat(q).as_matrix(); R=rot_to(np.einsum('nij,nj->ni',R,a0),t)@R
    ar=lambda x: .5*np.linalg.norm(np.cross(x-x.mean(1,keepdims=True),np.roll(x-x.mean(1,keepdims=True),-1,1)).sum(1),axis=1); w=np.sqrt(ar(g)/ar(g0)); w=np.clip(w,.75,1.4)
    for _ in range(10): k=w.copy(); k[1:-1]=.5*w[1:-1]+.25*(w[2:]+w[:-2]); w=k
    G_=c2[:,None]+w[:,None,None]*np.einsum('nij,nmj->nmi',R,r0); E=g-G_; fr=f[:,:,None]
    for _ in range(it): A=E.copy(); A[1:-1]=(E[2:]+E[:-2])/2; B=(np.roll(E,1,1)+np.roll(E,-1,1))/2; E=np.where(fr<=0,E,.3*E+.4*A+.3*B)
    return G_+E
def folds(g):
    c=g.mean(1); t=tang(c); d=np.einsum('nmi,ni->nm',np.diff(g,axis=0),(t[1:]+t[:-1])/2); return int((d<.15).sum()),float(d.min())
def order(g,f,it=6):
    # the rings keep their order along the muscle: each point at least a third of the usual step before the next
    fr=f[:,:,None]>0
    for _ in range(it):
        c=g.mean(1); t=tang(c); sp=np.linalg.norm(np.diff(c,axis=0),axis=1); tm=t[1:]+t[:-1]; tm/=np.linalg.norm(tm,axis=1,keepdims=True); d=np.einsum('nmi,ni->nm',np.diff(g,axis=0),tm); e=np.clip(.42*np.maximum(sp,1.2)[:,None]-d,0,3)*.5; e=.5*e+.25*(np.roll(e,1,1)+np.roll(e,-1,1)); D=np.zeros_like(g); D[1:]+=e[:,:,None]*tm[:,None]; D[:-1]-=e[:,:,None]*tm[:,None]; g=g+D*fr
    return g
if __name__=='__main__':
    from keys import *
    r=Rig(); G=dict(np.load(W+'lofts.npz')); s=Sim(r,G); Z=dict(np.load(W+'sim.npz')); th=lambda a,b,k: mix(a,b,k/3); s.rest=Z['rest']; s.free=Z['free']
    KK=dict(k0=K0,k1=K1,k2=K2,k3=K3,k4=th(K3,K6,1),k5=th(K3,K6,2),k6=K6,k7=th(K6,K9,1),k8=th(K6,K9,2),k9=K9,k7L=th(K6,K9L,1),k8L=th(K6,K9L,2),k9L=K9L,weak=th(K3,K6,1)); out={k:v for k,v in Z.items() if k not in KK}
    for key,K in KK.items():
        T=r.fk(**K); X=Z[key].copy(); a=[];b=[]
        for m in range(7):
            o,N,M=Z['off'][m],Z['NN'][m],Z['MM'][m]; g=X[o:o+N*M].reshape(N,M,3); a.append(folds(g)); g=tidy(g,Z['rest'][o:o+N*M].reshape(N,M,3),Z['free'][o:o+N*M].reshape(N,M),0); X[o:o+N*M]=g.reshape(-1,3)
        s.P=X; 
        for q in range(60):
            A=np.zeros_like(X); polyc(X,A,s.free,s.mu,s.off,s.NN,s.MM,.4,.45,s.skip,s.stat)
            for bn in BN: D,lo,c=s.sdf[bn]; R,t=T[TB[bn]]; bone_push(X,A,s.free,D,lo,c,np.ascontiguousarray(R),np.ascontiguousarray(t),.4)
            spread(X,A,s.free,s.off,s.NN,s.MM,.4,.8)
            if q<57 and q%2==0:
                for m in (0,1,2,4): o,N,M=Z['off'][m],Z['NN'][m],Z['MM'][m]; X[o:o+N*M]=order(X[o:o+N*M].reshape(N,M,3),s.free[o:o+N*M].reshape(N,M),3).reshape(-1,3)
            if q<45 and q%3==2:
                for m in range(7):
                    o,N,M=Z['off'][m],Z['NN'][m],Z['MM'][m]; g=X[o:o+N*M].reshape(N,M,3); f=s.free[o:o+N*M].reshape(N,M,1)
                    for lam in (.5,-.52): D_=.5*(np.roll(g,1,1)+np.roll(g,-1,1))-g; D_[1:-1]=.5*D_[1:-1]+.5*(.5*(g[2:]+g[:-2])-g[1:-1]); g=g+lam*D_*(f>0)
                    X[o:o+N*M]=g.reshape(-1,3)
        for m in range(7): o,N,M=Z['off'][m],Z['NN'][m],Z['MM'][m]; b.append(folds(X[o:o+N*M].reshape(N,M,3)))
        s.P=X; out[key]=X.copy(); print(key,'folds before',[x[0] for x in a],'after',[x[0] for x in b],s.report(T))
    np.savez(W+'sim2.npz',**out)
#@ fore
# the forearm's other muscles at every key: they lie round bones that hardly change their shape, so they are carried (upper arm, ulna, radius, hand, each by its share) and then parted from
# their neighbours, which the simulation has placed, and from the bones
from sim import *
from loft import FMUS
FN=list(FMUS); ALL=NM+FN; HUMERAL=('ecb','edc','edm','ecu','prt','fcr','pal','fcu','fds'); AGAIN=('prt','fcr')
def shares(p,r,hum):
    ax=unit(r.W0-r.el); L=np.linalg.norm(r.W0-r.el); t=(p-r.el)@ax/L; tw=sst(t,.0,.92)*.97; h=sst(t,.90,1.09); a=(1-sst(t,-.02,.13))*hum; return np.stack([a,(1-a)*(1-h)*(1-tw),(1-a)*(1-h)*tw,(1-a)*h],1)
def carry(p,W_,T): k=('hum','uln','rad','han'); return dqs(p,W_,[T[x][0] for x in k],[T[x][1] for x in k])
KK=dict(k0=K0,k1=K1,k2=K2,k3=K3,k4=mix(K3,K6,1/3),k5=mix(K3,K6,2/3),k6=K6,k7L=mix(K6,K9L,1/3),k8L=mix(K6,K9L,2/3),k9L=K9L)
class Fore:
    def __init__(s):
        s.r=Rig(); G=dict(np.load(W+'lofts.npz')); s.Z=dict(np.load(W+'sim2.npz')); s.NN=np.r_[s.Z['NN'],[G[n].shape[0] for n in FN]]; s.MM=np.r_[s.Z['MM'],[G[n].shape[1] for n in FN]]; k=s.NN*s.MM; s.off=np.r_[0,np.cumsum(k)[:-1]]; s.n=k.sum(); s.mu=np.repeat(np.arange(len(ALL)),k); s.n0=len(s.Z['rest'])
        s.rest=np.vstack([s.Z['rest']]+[G[n].reshape(-1,3) for n in FN]); s.skip=np.zeros((len(ALL),)*2,bool); s.stat=np.zeros(3); s.sdf={}
        for b in BN: d=np.load(W+'sdf_%s.npz'%b); s.sdf[b]=(d['D'].astype(np.float64),d['lo'],float(d['c']))
        s.free=np.zeros(s.n); s.free[s.n0:]=1; s.new=np.isin(s.mu,[ALL.index(x) for x in AGAIN])|(np.arange(s.n)>=s.n0); s.free[s.new]=1; s.ms=[m for m,x in enumerate(ALL) if x in AGAIN or m>=len(NM)]; I={k:(np.eye(3),np.zeros(3)) for k in ('gir','hum','uln','rad','han')}
        s.rest=s.part(s.rest,I,80); s.W=np.zeros((s.n,4))
        for m,nm in enumerate(ALL):
            i=slice(s.off[m],s.off[m]+k[m]); s.W[i]=shares(s.rest[i],s.r,1. if nm in HUMERAL else 0.)
        t=(s.rest-s.r.el)@unit(s.r.W0-s.r.el)/np.linalg.norm(s.r.W0-s.r.el); s.free*=(1-.75*sst(t,.62,.85)); ring=np.concatenate([np.repeat(np.arange(N),M) for N,M in zip(s.NN,s.MM)]); s.free[ring<1]=0
    def part(s,X,T,it):
        # out of each other and out of the bones, a little at a time; what is pushed takes its neighbours along; what was pushed is evened out
        X=X.copy(); X0=X.copy()
        for q in range(it):
            A=np.zeros_like(X); polyc(X,A,s.free,s.mu,s.off,s.NN,s.MM,.35,.45,s.skip,s.stat)
            for bn in BN: D,lo,c=s.sdf[bn]; R,t=T[TB[bn]]; bone_push(X,A,s.free,D,lo,c,np.ascontiguousarray(R),np.ascontiguousarray(t),.35)
            spread(X,A,s.free,s.off,s.NN,s.MM,.4,.8)
            if q<it-12 and q%3==2:
                for m in s.ms:
                    o,N,M=s.off[m],s.NN[m],s.MM[m]; E=(X[o:o+N*M]-X0[o:o+N*M]).reshape(N,M,3); f=(s.free[o:o+N*M]>0).reshape(N,M,1); A_=E.copy(); A_[1:-1]=(E[2:]+E[:-2])/2; B=(np.roll(E,1,1)+np.roll(E,-1,1))/2; E=np.where(f,.5*E+.3*A_+.2*B,E); X[o:o+N*M]=X0[o:o+N*M]+E.reshape(-1,3)
        return X
    def taut(s,X,T):
        # a muscle that comes from the upper arm takes the short way to the forearm: from its first ring, which goes with the bone, in one curve to where it lies on the forearm
        X=X.copy(); f=lambda a,b,ta,tb,u: (lambda u: (2*u**3-3*u**2+1)*a+(u**3-2*u**2+u)*ta+(-2*u**3+3*u**2)*b+(u**3-u**2)*tb)(u[:,None]); ax=unit(s.r.W0-s.r.el); L=np.linalg.norm(s.r.W0-s.r.el); qh=Ro.from_matrix(T['hum'][0]); 
        for nm in HUMERAL:
            m=ALL.index(nm); o,N,M=s.off[m],s.NN[m],s.MM[m]; g0=s.rest[o:o+N*M].reshape(N,M,3); g=X[o:o+N*M].reshape(N,M,3); c0=g0.mean(1); al=(c0-s.r.el)@ax/L; iq=int(np.argmax(al>{'ecl':.26,'prt':.24}.get(nm,.20))); d=np.linalg.norm(np.diff(c0[:iq+1],axis=0),axis=1); u=np.r_[0,np.cumsum(d)]; len0=u[-1]; u/=u[-1]
            c=g.mean(1); e=lambda c: unit(c[iq+2]-c[iq-1]); O=ap(T['hum'],c0[0]); Q_=c[iq]; R1=Ro.align_vectors(g[iq]-c[iq],g0[iq]-c0[iq])[0]; dl=(qh.inv()*R1).as_rotvec(); H0=f(c0[0],c0[iq],(c0[iq]-c0[0]),e(c0)*len0,u); l1=np.linalg.norm(Q_-O); H=f(O,Q_,(Q_-O),e(c)*l1,u); Rm=[qh*Ro.from_rotvec(dl*sst(x,0,1)) for x in u]; cn=H+np.array([R_.apply(x) for R_,x in zip(Rm,c0[:iq+1]-H0)])
            tn=np.gradient(np.vstack([cn,c[iq+1:iq+3]]),axis=0)[:iq+1]; t0=np.gradient(c0,axis=0)[:iq+1]; tn/=np.linalg.norm(tn,axis=1,keepdims=True); t0=np.array([R_.apply(x) for R_,x in zip(Rm,t0)]); t0/=np.linalg.norm(t0,axis=1,keepdims=True); A=rot_to(t0,tn)
            for i in range(iq+1): w=1-u[i]**6; q=cn[i]+Rm[i].apply(g0[i]-c0[i])@A[i].T; g[i]=w*q+(1-w)*g[i]
            X[o:o+N*M]=g.reshape(-1,3)
        return X
from tidy import rot_to
if __name__=='__main__':
    import time; t0=time.time(); s=Fore(); print('rest',round(time.time()-t0),'moved',np.abs(s.rest[s.n0:]-np.vstack([dict(np.load(W+'lofts.npz'))[n].reshape(-1,3) for n in FN])).max().round(1)); out=dict(NN=s.NN,MM=s.MM,off=s.off,rest=s.rest,names=np.array(ALL),W=s.W)
    C0=[];L0=[];ten=[]
    for m in range(len(ALL)):
        o,N,M=s.off[m],s.NN[m],s.MM[m]; g=s.rest[o:o+N*M].reshape(N,M,3); c=g.mean(1); l=np.linalg.norm(np.diff(c,axis=0),axis=1); q=g-c[:,None]; a=.5*np.linalg.norm(np.cross(q,np.roll(q,-1,1)).sum(1),axis=1); t=1-sst(a/a.max(),.10,.30); C0.append(c); L0.append(np.r_[l,l[-1]]); ten.append(t)
    nr=len(s.Z['ten']); ten=np.concatenate(ten); ten[:nr]=s.Z['ten']; out.update(rnd=np.r_[0,np.cumsum(s.NN)[:-1]],ten=ten,free=s.free)
    for key,K in KK.items():
        T=s.r.fk(**K); X=np.vstack([s.Z[key],s.rest[s.n0:]]); X[s.new]=carry(s.rest[s.new],s.W[s.new],T); X=s.taut(X,T); Y=s.part(X,T,90); A=np.zeros_like(Y); polyc(Y,A,s.free,s.mu,s.off,s.NN,s.MM,0.,.5,s.skip,s.stat); out[key]=Y; print(key,round(time.time()-t0),'pushed by up to %.1f'%np.linalg.norm(Y-X,axis=1).max(),'in one another: %d under -1, %d under -2, deepest %.1f'%tuple(s.stat),flush=True)
    out['weak']=np.vstack([s.Z['weak'],out['k4'][s.n0:]]); np.savez(W+'sim3.npz',**out)
#@ flay
# the hand without its skin. BodyParts3D has the hand's muscles, tendons, arteries and bones in the scan's own pose: they are laid into MakeHuman's hand (whose fingers can hold an apple), joint on
# joint, and every point of its skin looks inwards at what it meets first: which, how deep. Fingers are drawn by hand along their own bones (BodyParts3D's are bare bones with threads on them)
from skinmap import *
from scipy.interpolate import RBFInterpolator
BONE=dict(m1='FJ3350',m2='FJ3352',m3='FJ3354',m4='FJ3356',m5='FJ3358',p1='FJ3327',p2='FJ3322',p3='FJ3325',p4='FJ3326',p5='FJ3323',i2='FJ3303',i3='FJ3306',i4='FJ3292',i5='FJ3304',d1='FJ3198',d2='FJ3193',d3='FJ3196',d4='FJ3197',d5='FJ3194',tr='FJ3388',td='FJ3389',cp='FJ3361',hm='FJ3367',ps='FJ3382',tq='FJ3390')
FLESH=dict(apb='FJ1483',opp='FJ1501',fpb='FJ1514',fpd='FJ1469',ado='FJ1481',adt='FJ1515',odm='FJ1482',fdm='FJ1470',adm='FJ1466',dio='FJ1509',pio='FJ1511',lum='FJ1510')
CORD=dict(edc='FJ1492',ei='FJ1493',edm='FJ1491',epl='FJ1495',epb='FJ1494',apl='FJ1484',ecl='FJ1490',ecb='FJ1489',ecu='FJ1472',fdp='FJ1497',fdsa='FJ1475',fdsb='FJ1499',fpl='FJ1498',fcr='FJ1496')
def nearest_mid(a,b):   # the joint between two bones: the middle of where they come closest
    from scipy.spatial import cKDTree
    d,i=cKDTree(b).query(a); k=np.argsort(d)[:25]; return (a[k].mean(0)+b[i[k]].mean(0))/2
def bp_joints():
    o=lambda n: obj(BONE[n])[0]; J=np.zeros((5,3,3)); tip=np.zeros((5,3))
    for i in range(1,5): n=str(i+1); J[i]=[nearest_mid(o('m'+n),o('p'+n)),nearest_mid(o('p'+n),o('i'+n)),nearest_mid(o('i'+n),o('d'+n))]
    J[0]=[nearest_mid(o('tr'),o('m1')),nearest_mid(o('m1'),o('p1')),nearest_mid(o('p1'),o('d1'))]
    for i in range(5): d=o('d%d'%(i+1)); x=unit(d.mean(0)-J[i,2]); s=(d-J[i,2])@x; tip[i]=J[i,2]+x*(s.max()+3.2)
    return J,tip
def warp(H):
    J,tip=bp_joints(); A=[];B=[]
    for i in range(5):
        P=np.vstack([J[i],tip[i]]); Q=np.vstack([H.J[i],H.tip[i]])
        # the backs of the fingers: MakeHuman's own; BodyParts3D's from the plane its chain bends in (the thumb's from its flat last bone)
        if i: ax=unit(np.cross(P[1]-P[0],P[3]-P[1])); bk=[]; 
        d=obj(BONE['d%d'%(i+1)])[0]; x3=unit(P[3]-P[2]); r=d-P[2]; r=r-np.outer(r@x3,x3); ev,U=np.linalg.eigh(np.cov(r.T)); th=U[:,1]; th=unit(th-(th@x3)*x3); 
        for a in range(4):
            xa=unit(P[min(a+1,3)]-P[max(a-1,0)]); xb=unit(Q[min(a+1,3)]-Q[max(a-1,0)]); hb=unit(H.back[i]-(H.back[i]@xb)*xb)
            if i==0: g=unit(th-(th@xa)*xa); g*=np.sign(g@H.back[0])
            else: g=np.cross(ax,xa); g=unit(g); g*=np.sign(g@H.back[i])
            A+=[P[a],P[a]+7*g,P[a]+7*np.cross(xa,g)]; B+=[Q[a],Q[a]+7*hb,Q[a]+7*np.cross(xb,hb)]
        if i==0: print('thumb axes ok')
    A=np.array(A);B=np.array(B); W0=H.W0; X,N,RA=H.X,H.N,H.RA
    fix=[W0+X*x+RA*y+N*z for x in (-60,-25,0) for y in (-26,0,26) for z in (-14,14)]
    A=np.vstack([A,fix]);B=np.vstack([B,fix]); print('joints apart (mm)',np.linalg.norm(H.J-J,axis=2).round(1).tolist(),'tips',np.linalg.norm(H.tip-tip,axis=1).round(1))
    f=RBFInterpolator(A,B-A,kernel='linear',smoothing=.0); return lambda p: p+f(p)

ART=dict(sua='FJ2300',a1='FJ2343',a2='FJ2344',a3='FJ2345')
RETI='FJ1471'
from trimesh.ray.ray_pyembree import RayMeshIntersector as RMI2
def pieces(H):
    w=warp(H); out=[]
    for kind,L in (('flesh',FLESH),('cord',CORD),('bone',BONE),('art',ART),('ret',dict(ret=RETI))):
        for k,o in L.items():
            v,f=obj(o)
            if k in ('dio','pio','lum'):
                m=trimesh.Trimesh(v,f,process=False); parts=[(x.vertices,x.faces) for x in m.split(only_watertight=False) if len(x.faces)>40]
            else: parts=[(v,f)]
            for a,b in parts:
                a=np.asarray(a); g=w(a); keep=(g-H.W0)@H.X>-75; b=np.asarray(b); b=b[keep[b].all(1)]
                if len(b): out.append(dict(kind=kind,name=k,v=g,f=b))
    return out
class Look:
    """what lies under every point of the skin"""
    def __init__(s,H):
        s.H=H; s.P=pieces(H); n=0; V=[];F=[];I=[]
        for i,p in enumerate(s.P): V.append(p['v']); F.append(p['f']+n); I.append(np.full(len(p['f']),i)); n+=len(p['v'])
        s.V=np.vstack(V); s.F=np.vstack(F); s.I=np.concatenate(I); s.R=RMI2(trimesh.Trimesh(s.V,s.F,process=False)); s.kind=np.array([p['kind'] for p in s.P]); s.name=np.array([p['name'] for p in s.P])
        # each muscle's own two ends
        for p in s.P:
            if p['kind']!='flesh': continue
            v=p['v']; c=v.mean(0); U=np.linalg.svd(v-c,full_matrices=False)[2]; a=U[0]; a=a*np.sign(a@H.X) if abs(a@H.X)>.3 else a*np.sign(a@H.RA); t=(v-c)@a; lo,hi=np.percentile(t,[6,94]); p['ax']=a; p['A']=v[t<lo].mean(0); p['B']=v[t>hi].mean(0); p['mid']=c
    def cast(s,p,n,out=2.,far=13.):
        o=p+n*out; loc,ray,tr=s.R.intersects_location(o,-n,multiple_hits=False); d=np.full(len(p),1e3); i=np.full(len(p),-1); d[ray]=np.linalg.norm(loc-o[ray],axis=1)-out; i[ray]=s.I[tr]; i[d>far]=-1; d[d>far]=1e3; return d,i
def dirs(L,p,i):
    """the way the fibres run at each point, from what it lies on"""
    H=L.H; D=np.tile(H.X,(len(p),1))
    from scipy.spatial import cKDTree
    for k,q in enumerate(L.P):
        m=np.flatnonzero(i==k)
        if not len(m): continue
        x=p[m]
        if q['kind']=='flesh':
            t=np.clip(((x-q['A'])@(q['B']-q['A']))/((q['B']-q['A'])@(q['B']-q['A'])),0,1)[:,None]; a=q['B']-x; b=x-q['A']; a/=np.linalg.norm(a,axis=1,keepdims=True)+1e-6; b/=np.linalg.norm(b,axis=1,keepdims=True)+1e-6; e=a*t+b*(1-t)
            if q['name'] in ('adt','ado'): e=.75*a+.25*q['ax'] if q['name']=='adt' else e
            if q['name']=='dio': ax=unit(q['B']-q['A']); lat=(x-q['mid'])-((x-q['mid'])@ax)[:,None]*ax; lat/=np.linalg.norm(lat,axis=1,keepdims=True)+1.5; e=ax-.62*lat
            D[m]=e
        elif q['kind'] in ('cord','art'):
            v=q['v'][np.unique(q['f'])]; T=cKDTree(v); _,j=T.query(x,k=24); g=v[j]-v[j].mean(1,keepdims=True); C=np.einsum('nki,nkj->nij',g,g); ev,U=np.linalg.eigh(C); e=U[:,:,2]; e*=np.sign(e@H.X)[:,None]+(np.sign(e@H.X)==0)[:,None]; D[m]=e
        elif q['kind']=='ret': D[m]=H.RA
    return D/np.linalg.norm(D,axis=1,keepdims=True)
def lic(p,d,f,half,s=0,n=9): return sum(vnoise((p+d*x)*f,s) for x in np.linspace(-half,half,n))/n
mixc=lambda a,b,t: np.asarray(a)*(1-np.asarray(t)[:,None])+np.asarray(b)*np.asarray(t)[:,None]

FLESH0,FLESH1=np.array([.165,.0245,.0185]),np.array([.420,.0860,.0590]); CORD0,CORD1=np.array([.50,.425,.325]),np.array([.78,.72,.61]); FILM=np.array([.50,.325,.265]); FAT0,FAT1=np.array([.44,.205,.095]),np.array([.70,.455,.205]); DEEP=np.array([.150,.052,.036]); IVORY=np.array([.60,.49,.355])
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def pw(x,P): P=np.array(P,float); return np.interp(x,P[:,0],P[:,1])
def frames(H,p,own):
    """along a finger from its first joint (mm), round it from its back (0 the back, pi the pad; over 0 to one side), its lengths"""
    S=np.zeros(len(p)); PH=np.zeros(len(p)); RR=np.zeros(len(p)); LL=np.zeros((5,3))
    for i in range(5):
        J=np.vstack([H.J[i],H.tip[i]]); m=np.flatnonzero(own==i); l=np.linalg.norm(np.diff(J,axis=0),axis=1); LL[i]=l; c=np.r_[0,np.cumsum(l)]; q=p[m]; best=np.full(len(m),1e9)
        # (its back turns evenly from one bone to the next)
        fr=[]; 
        for j in range(3): x=unit(J[j+1]-J[j]); bk=unit(H.back[i]-(H.back[i]@x)*x); fr.append((x,bk,np.cross(x,bk)))
        cs=np.zeros(len(m)); X_=np.zeros((len(m),3)); 
        for j in range(3):
            x=fr[j][0]; t=(q-J[j])@x; tt=np.clip(t,-40 if j==0 else 0,l[j] if j<2 else l[j]+20); g=J[j]+tt[:,None]*x; d=np.linalg.norm(q-g,axis=1); k=d<best; best=np.where(k,d,best); cs=np.where(k,c[j]+tt,cs); X_=np.where(k[:,None],q-g,X_)
        B=np.stack([np.interp(cs,[c[0],(c[0]+c[1])/2,(c[1]+c[2])/2,(c[2]+c[3])/2],[f[1][a] for f in (fr[0],fr[0],fr[1],fr[2])]) for a in range(3)],1); D=np.stack([np.interp(cs,[c[0],(c[0]+c[1])/2,(c[1]+c[2])/2,(c[2]+c[3])/2],[f[2][a] for f in (fr[0],fr[0],fr[1],fr[2])]) for a in range(3)],1)
        S[m]=cs; PH[m]=np.arctan2((X_*D).sum(1),(X_*B).sum(1)); RR[m]=best
    return S,PH,RR,LL
def along(H,p,own):
    D=np.zeros((len(p),3)); 
    for i in range(5):
        J=np.vstack([H.J[i],H.tip[i]]); m=own==i; mids=(J[1:]+J[:-1])/2; x=np.array([unit(J[j+1]-J[j]) for j in range(3)]); d=np.linalg.norm(p[m][:,None]-mids[None],axis=2); w_=np.exp(-(d/11)**2)+1e-9; D[m]=w_@x
    return D/(np.linalg.norm(D,axis=1,keepdims=True)+1e-12)
SHIFT=2.0
def flay(p,n,w2,H,L,NAIL,fine=True):
    """p on the hand's skin at rest, n its normal: how far under the skin the thing lies that is seen (mm), its fine relief (mm), its colour (linear), how much of it is wet tendon, nail"""
    M=len(p); X_,RA,PN=H.X,H.RA,H.N; q=p-H.W0; X=q@X_; Y=q@RA; dor=sst(np.clip(-(n@PN),-1,1),-.25,.35); finger=w2[:,1:].reshape(M,5,3).sum(2); own=np.argmax(finger,1); has=finger.max(1)
    wob=fbm(p/5.,3)-.5; wob2=fbm(p/2.1,8)-.5; lob=cells(p/2.6+.5*wob[:,None],31); lob2=cells(p/1.25+.3*wob[:,None],37)
    fat=mixc(FAT0,FAT1,np.clip(.15+.75*fbm(p/3.,41)+.35*sst(lob,.0,.35)-.2,0,1)); fat*=(1-.45*sst(lob,.13,.0))[:,None]
    # ------------------------------------------------ the palm and the back: what BodyParts3D has there
    d,i=L.cast(p-PN*SHIFT,n,out=6.,far=17.); kind=np.where(i>=0,L.kind[np.maximum(i,0)],'none'); name=np.where(i>=0,L.name[np.maximum(i,0)],'none')
    D=dirs(L,p-PN*SHIFT-n*np.minimum(d,20)[:,None],i); D-=(D*n).sum(1,keepdims=True)*n; D/=np.linalg.norm(D,axis=1,keepdims=True)+1e-9
    fib=np.clip((lic(p,D,1.9,3.4,51)-.5)*2.6+.5,0,1); fib2=np.clip((lic(p,D,.62,4.5,53,11)-.5)*3.2+.5,0,1); big=fbm(p/7.,57); gro=g(fib2-.5,.085)*sst(vnoise(p/4.,59),.25,.6); gro2=g(fib-.5,.10)
    flesh=mixc(FLESH0,FLESH1,sst(.45*fib2+.30*fib+.35*big,.30,.78)); flesh*=(1-.62*gro)[:,None]*(1-.25*gro2)[:,None]; flesh=mixc(flesh,[.52,.315,.235],.12*gro*sst(big,.45,.7)); flesh*=.92
    cord=mixc(CORD0,CORD1,.55*fib+.45*fib2)*(1-.24*gro)[:,None]*(1-.12*gro2)[:,None]
    is_=lambda *k: np.isin(kind,k)
    col=np.where(is_('flesh')[:,None],flesh,np.where(is_('cord','ret')[:,None],cord,np.where(is_('bone')[:,None],mixc(DEEP,[.40,.185,.130],.25+.5*fib),np.where(is_('art')[:,None],np.array([.42,.022,.016]),mixc(DEEP,fat*np.array([.95,.80,.78]),.22+.35*big))))); 
    hp=-.30*gro*is_('flesh')-.10*gro2*is_('flesh','cord','ret')+.10*(fib-.5)*is_('cord','ret'); dp=np.where(i>=0,d,9.); ten=is_('cord','ret').astype(float)
    # a thin film of tissue over all of it, thicker here and there; it dulls the edges between one thing and the next
    veil=np.clip(.05+.55*sst(big,.56,.84),0,.5)*(1-ten*.6); col=mixc(col,mixc([.30,.085,.060],[.50,.255,.18],fib),veil*.45)
    # over the back of the wrist, and before it, the band that holds the tendons down: fibres across, pearl on what bulges under it
    A_=unit(RA*.93+X_*.30); A_=A_-(n@A_)[:,None]*n; A_/=np.linalg.norm(A_,axis=1,keepdims=True); f1=np.clip((lic(p,A_,1.5,4.5,61)-.5)*2.8+.5,0,1); f2=np.clip((lic(p,A_,.55,6,63,11)-.5)*3.4+.5,0,1); edge=5.5*(f2-.5)+3.5*wob; ret=np.maximum(dor*sst(X+edge,2,-5),(1-dor)*sst(X+edge,-3,-12)); band=mixc(mixc([.42,.235,.165],[.60,.435,.330],f1),CORD1*.94,np.clip(.30+.55*f2-.5*g(f2-.4,.07),0,1)); 
    # ------------------------------------------------ the fingers
    S,PH,RR,LL=frames(H,p,own); a=np.abs(PH); L1=LL[own,0]; L2=LL[own,1]; L3=LL[own,2]; T1=own==0; E=L1+L2; FD=along(H,p,own); FD-=(FD*n).sum(1,keepdims=True)*n; FD/=np.linalg.norm(FD,axis=1,keepdims=True)+1e-9; CR=np.cross(n,FD)
    # (the thumb's first bone lies in the palm: its finger begins at its second joint)
    s0=np.where(T1,L1,0.); s=S-s0; l1=np.where(T1,L2,L1); l2=np.where(T1,0.,L2); e=l1+l2; end=e+L3; l2=np.maximum(l2,.5); u=np.clip(s/np.maximum(l1,1),0,3); 
    lf=np.clip((lic(p,FD,1.6,4.,71)-.5)*2.7+.5,0,1); lf2=np.clip((lic(p,FD,.55,5.,73,11)-.5)*3.3+.5,0,1); cf=np.clip((lic(p,CR,1.3,3.,75)-.5)*2.8+.5,0,1); cf2=np.clip((lic(p,CR,.5,3.6,77,11)-.5)*3.3+.5,0,1)
    wet_=np.clip(.55*lf+.45*lf2+.5*wob,0,1); side=mixc(mixc([.190,.050,.034],[.40,.155,.105],wet_),fat*.92,np.clip(1.5*fbm(p/4.5,43)-.62,0,.75)); C=side.copy(); h=.13*(lf-.5)-.07*sst(lob,.12,0)+.10*wob2; t_=np.zeros(M); dd=np.full(M,2.25)
    # its back: the tendon's sheet, wide over the knuckle, a middle slip and two side ones that come together before the nail
    hood=np.where(T1,pw(s/np.maximum(l1,1),[(-.5,.55),(0,1.0),(.35,.85),(.8,.62),(1,.60),(1.25,.48),(1.5,.40)]),np.where(s<l1,pw(u,[(-.45,.34),(-.18,.55),(0,1.30),(.22,1.22),(.55,.98),(.85,.80),(1,.78)]),pw((s-l1)/np.maximum(l2,1),[(0,.78),(.25,.72),(.6,.52),(1,.44),(1.35,.36)]))); ho=sst(a+.10*wob+.10*(lf2-.5),hood+.10,hood-.10)*sst(s,-14,-7)*sst(s,e+.36*L3,e+.24*L3); cross=sst(np.abs(s/np.maximum(l1,1)-.08),.45,.18)*(~T1)
    sheet_=mixc(CORD0*.86,CORD1*.97,np.where(cross>.5,.5*cf+.5*cf2,.5*lf+.5*lf2)); sheet_*= (1-.26*g(np.where(cross>.5,cf2,lf2)-.45,.08))[:,None]; thin_=sst(a,.22*hood,.80*hood)*.45*(1-.5*cross); sheet_=mixc(sheet_,FILM*.95,thin_*(.5+.5*lf)); C=mixc(C,sheet_,ho); t_=np.maximum(t_,ho); h=h*(1-ho)+ho*.10*(lf-.5); dd=dd*(1-ho)+1.45*ho
    mid_=ho*g(a/np.where(s<l1,pw(u,[(-.4,.24),(0,.30),(1,.36)]),.34),1.)*np.where(T1,1.,sst(s,l1+.30*l2,l1+.02*l2)); lat=np.where(s<l1,pw(u,[(-.1,1.45),(.25,1.05),(.9,.72)]),pw((s-l1)/np.maximum(l2,1),[(-.1,.74),(.12,.70),(.62,.20),(1,.0)])); latb=ho*g((a-lat)/.15,1.)*sst(u,.05,.30)*(~T1); term=ho*g(a/.26,1.)*sst(s,l1+.45*l2,l1+.8*l2)*(~T1); h+=.62*mid_+.55*latb*(1-.4*mid_)+.40*term; bright=np.clip(.9*mid_+.8*latb+.7*term,0,1); C=mixc(C,mixc(CORD0*1.05,CORD1*1.04,.5*lf+.5*lf2)*(1-.2*g(lf2-.45,.07))[:,None],.75*bright)
    # its front: the tendons in their sheath, held by rings
    pa=np.pi-a; shw=np.where(T1,.55,.66); sh=sst(pa+.08*wob,shw+.12,shw-.10)*sst(s,-9,-3)*sst(s,e+.34*L3,e+.16*L3); ring=np.where(T1,g((s-.10*l1)/(.16*l1),1.)+g((s-.85*l1)/(.10*l1),1.),sst(np.abs(u-.36),.27,.20)+.8*sst(np.abs(u-1.0),.07,.04)+sst(np.abs((s-l1)/np.maximum(l2,1)-.50),.24,.17)+.8*sst(np.abs(u+.02),.09,.05)); ring=np.clip(ring,0,1)
    tube_=mixc(mixc([.50,.30,.225],[.74,.60,.48],.5*lf+.5*lf2),mixc(CORD0*.95,CORD1,.5*cf+.5*cf2)*(1-.25*g(cf2-.45,.07))[:,None],ring); C=mixc(C,tube_,sh); t_=np.maximum(t_,sh); h=h*(1-sh)+sh*(.30*ring+.35*np.cos(np.clip(pa/shw,0,1)*1.5)+.12*(np.where(ring>.5,cf2,lf2)-.5)); dd=dd*(1-sh)+1.8*sh
    # on each side, before the middle, the finger's artery and its nerve
    for off,wd,cc,hh in ((2.02,.62,(.42,.030,.022),.42),(1.70,.60,(.70,.60,.42),.42)):
        o=(a-off-.10*np.sin(s*.33+own*2)-.10*wob)*np.maximum(RR,4); v_=g(o/wd,1.)*sst(s,-6,2)*sst(s,e+.55*L3,e+.25*L3)*(1-ho)*(1-.8*sh); C=mixc(C,np.array(cc)*(.8+.4*lf2)[:,None],np.clip(1.25*v_,0,1)); h+=hh*v_
    # the end: the soft pad keeps its shape; the nail stays
    pad=sst(s,e+.12*L3,e+.42*L3)*sst(a,.75,1.35); padc=mixc([.50,.185,.125],[.74,.43,.31],np.clip(.70*fbm(p/2.6,81)+.30*sst(lob2,0,.30)+.08,0,1)); padc*=(1-.10*sst(lob2,.10,0))[:,None]; C=mixc(C,padc,pad); h=h*(1-pad)+pad*(-.05*sst(lob2,.12,0)+.05*wob2); dd=dd*(1-pad)+.15*pad; t_*=1-pad; tipc=sst(s,e+.35*L3,e+.7*L3)*(1-pad); C=mixc(C,mixc([.50,.20,.14],[.74,.45,.33],np.clip(.5*fbm(p/2.,83)+.5*lf,0,1)),.8*tipc); dd=dd*(1-tipc)+.9*tipc
    nail=np.zeros(M)
    for k in range(5):
        J=H.J[k]; tip=H.tip[k]; m=(own==k)&(has>.3); x=unit(tip-J[2]); bk=unit(H.back[k]-(H.back[k]@x)*x); sd=np.cross(x,bk); o=p-J[2]; a1=o@x; y=o@sd; z=o@bk; xc,yc,hl,hw=NAIL[k]; ee=(np.abs((a1-xc)/hl)**2.7+np.abs((y-yc)/hw)**2.7)**(1/2.7); on=m&(z>-1.5)&(a1>0)&(n@bk>-.15); dn=(ee-1)*min(hl,hw); nl=on*sst(dn,.30,-.25); nail=np.maximum(nail,nl); dd=np.where(on,dd*sst(dn,-.2,1.6),dd); h=np.where(on,h*(1-nl)-.35*g(dn-.45,.45),h); up_=(a1-xc)/hl; C=np.where((nl>0)[:,None],mixc(C,mixc([.62,.335,.265],[.80,.66,.53],np.clip(.75*sst(up_+.10*np.abs((y-yc)/hw)**2,.78,.90)+.30*g(up_+1.02,.28),0,1)),nl),C)
    # ------------------------------------------------ fingers and palm in one
    fw=sst(has+.10*wob,.45,.80)*np.where(T1,sst(s,-9,1),sst(s,-11+3*dor,-1+3*dor)); dp_=np.maximum(dp,.3); dp_=6.2*(1-np.exp(-dp_/6.2)); dp_=dp_*(1-ret)+ret*(.62*np.minimum(dp_,3.6)+.55)
    col=mixc(col,band,ret*(.18+.34*f2)); hp=hp*(1-ret)+ret*(.16*(f1-.5)-.16*g(f2-.4,.07)); ten=np.maximum(ten*(1-ret),ret*.8)
    return dp_*(1-fw)+dd*fw,hp*(1-fw)+h*fw,mixc(col,C,fw),ten*(1-fw)+t_*fw,nail,dict(i=i,fw=fw,own=own,ret=ret)
def share(w,H):
    w2=np.zeros((len(w),16)); w2[:,0]=w[:,:7].sum(1)
    for a,b in enumerate(H.F): w2[:,1+a]=w[:,H.names.index(b)]
    return w2/w2.sum(1,keepdims=True)
def under(v,F,w2,H,L,NAIL,it=(3,2)):
    """the depth, evened out so that it can be laid on the points of the skin"""
    n=norms_(v,F); d,h,*_=flay(v,n,w2,H,L,NAIL); Lp=lap(len(v),F); d=d-h
    for _ in range(it[0]): d=.4*d+.6*(Lp@d)
    return d
def norms_(v,F):
    n=np.cross(v[F[:,1]]-v[F[:,0]],v[F[:,2]]-v[F[:,0]]); o=np.zeros_like(v)
    for k in range(3): np.add.at(o,F[:,k],n)
    return o/(np.linalg.norm(o,axis=1,keepdims=True)+1e-12)
def fine_mesh(v,q,w,al,times=1):
    A=np.c_[v,w,al]
    for _ in range(times): A,q=catmull(A,q)
    return A[:,:3],q,np.maximum(A[:,3:-1],0),A[:,-1]
def lit(P,eye,at,**k):   # a clay picture with its own colours, brightened as the story's lens would
    P=[(p[0],p[1],255*np.sqrt(np.clip(np.asarray(p[2])*1.5,0,1))) for p in P]; return render(P,eye,at,**k)
SLOPE=.30   # mm of relief a pixel at the ends of the scale
def picture(r,H,fine=1):
    """the picture of the hand (colour; relief on top of what its points already show; which of it is tendon, which nail), and the depth for its points"""
    from scipy.ndimage import distance_transform_edt,gaussian_filter,binary_erosion
    P,c,k,v,q,w,mm=places(r); Fa=tri(q); F=tri(q[k]); Fc=tri(c[k]); Lp=lap(len(v),Fa); NAIL=nails(v,Fa,H,Lp); w2=share(w,H); L=Look(H); d=under(v,Fa,w2,H,L,NAIL); n=norms_(v,Fa); n_=N*fine
    I=np.full((n_,n_),-1); B=np.zeros((n_,n_,3)); raster(P,Fc,n_,I,B); m=I>=0; f=F[I[m]]; b=B[m][...,None]; at=lambda a: (a[f]*b).sum(1); nn=at(n); nn/=np.linalg.norm(nn,axis=1,keepdims=True); pp=at(v); ww=at(w2); d0=(d[f]*b[...,0]).sum(1); O=[]
    for a in range(0,len(pp),400000): dd,h,C,ten,nail,_=flay(pp[a:a+400000],nn[a:a+400000],ww[a:a+400000],H,L,NAIL); O.append(np.c_[np.clip(d0[a:a+400000]-(dd-h),-1.1,1.1),C,ten,nail])
    O=np.vstack(O); ix=distance_transform_edt(~m,return_distances=False,return_indices=True); inn=binary_erosion(m,iterations=2*fine); jx=distance_transform_edt(~inn,return_distances=False,return_indices=True)
    def full(x): X=np.zeros((n_,n_)); X[m]=x; return X[ix[0],ix[1]]
    def small(X): return X if fine==1 else X.reshape(N,fine,N,fine).mean((1,3))
    W_=gaussian_filter(m.astype(float),.6*fine); Z=np.zeros((n_,n_)); Z[m]=O[:,0]; Hs=np.where(m,gaussian_filter(Z,.6*fine)/np.maximum(W_,1e-6),full(O[:,0])); over=lambda G: G[jx[0],jx[1]]
    gx=small(over((np.roll(Hs,-1,1)-np.roll(Hs,1,1))/2*fine)); gy=small(over((np.roll(Hs,-1,0)-np.roll(Hs,1,0))/2*fine)); col=np.dstack([small(full(O[:,1+a])) for a in range(3)])
    np.savez(W+'skinmap.npz',P=P,c=c,k=k,d=d); u8=lambda x: np.clip(np.round(x),0,255).astype(np.uint8); e=lambda g_: u8(127.5+127.5*np.sign(g_)*np.sqrt(np.clip(np.abs(g_)/SLOPE,0,1))); os.makedirs(W+'raw',exist_ok=True)
    Image.fromarray(np.hstack([e(gx),e(gy)])).save(W+'raw/hand-relief.webp',quality=70,method=6); Image.fromarray(u8(255*np.sqrt(np.clip(col,0,1)))).save(W+'raw/hand-tone.webp',quality=80,method=6); np.savez(W+'wet.npz',ten=small(full(O[:,4])),nail=small(full(O[:,5])))
    print('pictures',[os.path.getsize(W+'raw/hand-%s.webp'%x)//1024 for x in ('relief','tone')],'kB')
if __name__=='__main__':
    r=Rig()
    with contextlib.redirect_stdout(io.StringIO()): H=Hand()
    picture(r,H,int(os.environ.get('FINE','1')))
#@ parts
# every part of the figure at every key: muscles, the hand's skin with its cut edge, bones, apple (mm, BodyParts3D's frame)
from loft import *
from skin2 import *
from keys import *
from sim import BN,TB
from fore import ALL,FN,KK
import fast_simplification as fs, scipy.sparse as sp, pickle
r=Rig()
with contextlib.redirect_stdout(io.StringIO()): H=Hand()
G=np.load(W+'grasp_a.npz'); QG=G['x'][3:]; A3=G['A']; C3=G['c']
def press(q,deep=1.35):
    # each finger a little further in, until its pad would lie this deep in the apple: it gives way there, and is flat
    vd,fd,_,_=AP.mesh(); FA=AP.Field(vd,fd); q=q.copy()
    for i in range(5):
        j=3 if i==0 else 5+4*(i-1); lo,hi=0.,9.; q0=q[j]
        for _ in range(18): q[j]=q0+(lo+hi)/2; p=H.shape(q,H.pad[i]); dm=np.sort(FA((p-C3)@A3))[:4].mean(); lo,hi=(lo,(lo+hi)/2) if dm<-deep else ((lo+hi)/2,hi)
    print('pressed by',np.round(q-G['x'][3:],1)[[3,5,9,13,17]],'degrees'); return q
QG=press(QG); Q9=QG+.34*(OPEN-QG); Z=dict(np.load(W+'sim3.npz')); 
QH=dict(k0=OPEN,k1=OPEN*.75+QG*.25,k2=OPEN*.32+QG*.68,k3=QG,k4=QG,k5=QG,k6=QG,k7L=QG+(Q9-QG)/3,k8L=QG+(Q9-QG)*2/3,k9L=Q9)
KEY=[(k,KK[k],QH[k]) for k in KK]; TK=[r.fk(**k) for _,k,_ in KEY]; NK=len(KEY); PART={}
def rigid(b,k): return TK[k][TB[b]] if b in TB else (np.eye(3),np.zeros(3))
# where the skin of the hand ends: a hand's breadth of the wrist, cut across a little unevenly; over 0: cut away
AXF=unit(r.W0-r.el); _f=unit(r.N-(r.N@AXF)*AXF); _m=np.cross(AXF,_f)
def cutfield(p,r=None):
    q=p-r_.W0; a=-(q@AXF); o=q+a[:,None]*AXF-MIDW; phi=np.arctan2(o@_m,o@_f); return a-(15+2.6*np.cos(phi-.7)+1.5*np.cos(2*phi+.6)+.9*np.sin(5*phi+1.1)+.6*np.sin(9*phi)+.4*np.sin(14*phi+2.))
r_=r; MIDW=np.zeros(3)
def norms(v,F): 
    n=np.cross(v[F[:,1]]-v[F[:,0]],v[F[:,2]]-v[F[:,0]]); o=np.zeros_like(v)
    for k in range(3): np.add.at(o,F[:,k],n)
    return o/(np.linalg.norm(o,axis=1,keepdims=True)+1e-12)
# ------------------------------------------------------------ muscles
def muscles():
    P=[[] for _ in range(NK+1)]; F=[]; at=[]; n0=0; rest=Z['rest']
    for m,nm in enumerate(ALL):
        N,M,o,rr=[int(Z[k][m]) for k in ('NN','MM','off','rnd')]; g0=rest[o:o+N*M].reshape(N,M,3); c=g0.mean(1); s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(c,axis=0),axis=1))]; per=np.linalg.norm(np.roll(g0,-1,1)-g0,axis=2).sum(1)
        ten=Z['ten'][rr:rr+N].copy(); L=s[-1]
        ends={'dac':(10,26),'dcl':(8,26),'dsp':(16,26),'ssp':(7,30),'isp':(7,34),'tmi':(7,22),'ssc':(7,30),'tma':(11,26),'tla':(0,60),'tme':(0,50),'tlo':(34,60),'cor':(26,20),'bra':(0,34),'brd':(0,120),'ecl':(6,160),'prt':(6,30),'fcr':(10,130),
              'ecb':(14,120),'edc':(16,95),'edm':(16,95),'ecu':(16,70),'anc':(10,8),'apl':(5,75),'epb':(5,70),'epl':(5,80),'pal':(12,165),'fcu':(10,60),'fcv':(8,20),'fds':(10,70),'fdp':(6,60),'fpl':(5,60),'sup':(6,10)}
        if nm in ends: a,b=ends[nm]; ten=np.maximum(1-sst(s,a*.3,a*1.3+1e-3) if a else 0*s,sst(s,L-b*1.25,L-b*.3))
        g=[Z[k][o:o+N*M].reshape(N,M,3) for k,_,_ in KEY]+[Z['weak'][o:o+N*M].reshape(N,M,3)]; g=[thin_ends(q,nm,True) if nm not in FN else q.copy() for q in g]
        i=np.arange(N-1)[:,None]*(M+1); j=np.arange(M)[None]; a=i+j; f=[np.stack([a,a+1,a+M+1],-1).reshape(-1,3),np.stack([a+1,a+M+2,a+M+1],-1).reshape(-1,3)]; e0=N*(M+1); jj=np.arange(M); f+= [np.stack([np.full(M,e0),jj+1,jj],1),np.stack([np.full(M,e0+1),(N-1)*(M+1)+jj,(N-1)*(M+1)+jj+1],1)]
        for k,q in enumerate(g): P[k]+= [np.concatenate([q,q[:,:1]],1).reshape(-1,3),q[0].mean(0)[None],q[-1].mean(0)[None]]
        F.append(np.vstack(f)+n0); V=np.tile(np.arange(M+1)/M,N); at.append(np.vstack([np.stack([np.repeat(s[:N],M+1),V,np.repeat(ten[:N],M+1),np.full(N*(M+1),m),np.repeat(per[:N],M+1)],1),[[s[0],0,ten[0],m,per[0]],[s[N-1],0,ten[N-1],m,per[N-1]]]])); n0+=e0+2
    PART['muscle']=dict(P=np.array([np.vstack(p) for p in P[:-1]]),weak=np.vstack(P[-1]),F=np.vstack(F),at=np.vstack(at))
def thin_ends(q,nm,whole):
    q=q.copy(); N,M,_=q.shape; it={'ssc':14,'ssp':8,'isp':8,'dsp':3,'tma':16}.get(nm,0)
    for _ in range(it):
        e=q.copy(); e[1:-1]+=.22*(q[2:]+q[:-2]-2*q[1:-1]); e+=.10*(np.roll(q,1,1)+np.roll(q,-1,1)-2*q)*(np.linspace(0,1,N)[:,None,None]*0+1); 
        a0=np.linalg.norm(q-q.mean(1,keepdims=True),axis=2).mean(1); a1=np.linalg.norm(e-e.mean(1,keepdims=True),axis=2).mean(1); q=e.mean(1,keepdims=True)+(e-e.mean(1,keepdims=True))*(a0/a1)[:,None,None]
    for end,fac in ((0,(.80,.94)),(-1,(.80,.94))):
        if end==-1 and not whole: continue
        for h,f in enumerate(fac):
            r=h if end==0 else N-1-h
            if N<10: continue
            c=q[r].mean(0); w,V=np.linalg.eigh(np.cov((q[r]-c).T)); 
            if w[2]<=0: continue
            thin=V[:,1]; d=(q[r]-c)@thin; q[r]-= (1-f)*d[:,None]*thin   # (the middle one of the three: the ring's thin way within its own plane)
    return q
def scene_of(Ps): 
    V=[];F=[];n=0
    for v,f in Ps: V.append(v);F.append(f+n);n+=len(v)
    return RMI(trimesh.Trimesh(np.vstack(V),np.vstack(F),process=False))
def near_wrist(k,T):
    m=PART['muscle']; q=m['P'][k]; F=m['F']; d=(q-ap(T['rad'],r.W0))@(T['rad'][0]@AXF); F=F[(d[F]>-95).all(1)]; B=bones(); return [(q,F)]+[(ap(T[TB[b]],B[b][0]),B[b][1]) for b in ('uln','rad')]
# ------------------------------------------------------------ skin
def rows(i,j,t,n): a=np.arange(len(i)); return sp.csr_matrix((np.r_[1-t,t],(np.r_[a,a],np.r_[i,j])),shape=(len(i),n))
TH=.20
def skin():
    s=Skin(r,H); n=len(s.v); DE=np.load(W+'skinmap.npz')['d']; L=lap(n,s.F); global MIDW; w_=s.v[np.abs((s.v-r.W0)@AXF+14)<3]; MIDW=w_.mean(0)-r.W0; MIDW=MIDW-(MIDW@AXF)*AXF; cut=s.cut=cutfield(s.v); M_=np.load(W+'skinmap.npz'); F0=s.F[(cut[s.F]<16).all(1)]; u=np.unique(F0); ix=np.full(n,-1); ix[u]=np.arange(len(u))
    v,f=fs.simplify(s.v[u].astype(np.float32),ix[F0].astype(np.int32),target_count=20500,agg=4); tm=trimesh.Trimesh(s.v,s.F,process=False); cp,d,ti=trimesh.proximity.closest_point(tm,v); bc=np.clip(trimesh.triangles.points_to_barycentric(s.v[s.F[ti]],cp),0,1); bc/=bc.sum(1,keepdims=True)
    S=sp.csr_matrix((bc.ravel(),(np.repeat(np.arange(len(v)),3),s.F[ti].ravel())),shape=(len(v),n)); off=((v-cp)*(np.asarray(S@norms(s.v,s.F)))).sum(1); print('dense skin',n,'thinned',v.shape,f.shape,'off by',np.abs(off).max().round(2)); c=np.asarray(S@cut).ravel()
    # points almost on the line go onto it, then the triangles across it are divided
    E=np.unique(np.sort(np.vstack([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]),1),axis=0); X=E[(c[E[:,0]]<0)!=(c[E[:,1]]<0)]; t=c[X[:,0]]/(c[X[:,0]]-c[X[:,1]]); S=S.tolil(); S0=S.tocsr(); done=set()
    for (i,j),q in sorted(zip(X.tolist(),t.tolist()),key=lambda z:min(z[1],1-z[1])):
        a,b,w=(i,j,q) if q<.5 else (j,i,1-q)
        if w<.27 and a not in done and c[a]!=0: S[a]=S0[a]*(1-w)+S0[b]*w; c[a]=0; off[a]=0; done.add(a)
    S=S.tocsr(); new={}; R=[]; Fo=[]
    def mid(i,j):
        k=(min(i,j),max(i,j))
        if k not in new: q=c[k[0]]/(c[k[0]]-c[k[1]]); new[k]=len(v)+len(new); R.append((k[0],k[1],q))
        return new[k]
    for T in f.tolist():
        q=[c[x] for x in T]; ins=[x<0 for x in q]; pos=[x>0 for x in q]
        if not any(pos): 
            if any(ins): Fo.append(T)
            continue
        if not any(ins): continue
        poly=[]
        for a in range(3):
            i,j=T[a],T[(a+1)%3]
            if c[i]<=0: poly.append(i)
            if (c[i]<0<c[j]) or (c[j]<0<c[i]): poly.append(mid(i,j))
        for a in range(1,len(poly)-1): Fo.append([poly[0],poly[a],poly[a+1]])
    R=np.array(R); S=sp.vstack([S,rows(R[:,0].astype(int),R[:,1].astype(int),R[:,2],len(v))@S]).tocsr(); off=np.r_[off,np.zeros(len(R))]; c=np.r_[c,np.zeros(len(R))]; Fo=np.array(Fo)
    from scipy.sparse.csgraph import connected_components
    lab=connected_components(sp.csr_matrix((np.ones(len(Fo)*2),(np.r_[Fo[:,0],Fo[:,1]],np.r_[Fo[:,1],Fo[:,2]])),shape=(len(c),)*2),directed=False)[1]; Fo=Fo[lab[Fo[:,0]]==np.bincount(lab[Fo[:,0]]).argmax()]
    de={(T[a],T[(a+1)%3]) for T in Fo.tolist() for a in range(3)}; nx={a:b for a,b in de if (b,a) not in de and abs(c[a])<1e-6 and abs(c[b])<1e-6}; st=next(iter(nx)); loop=[st]
    while nx[loop[-1]]!=st and len(loop)<5000: loop.append(nx[loop[-1]])
    print('edge of the skin',len(loop),'of',len(nx)); loop=np.array(loop); u,iv=np.unique(np.r_[Fo.ravel(),loop],return_inverse=True); Fo=iv[:Fo.size].reshape(-1,3); loop=iv[Fo.size:]; S=S[u]; off=off[u]; c=c[u]; nO=len(u); K=len(loop)
    # each corner's place in the skin's picture: on the island its triangle lies on
    k=M_['k']; Fd=tri(s.q[k]); Fu=tri(M_['c'][k]); UV=M_['P']; isl=(UV[Fu[:,0],1]>.70)&(UV[Fu[:,0],0]>.42); rest=np.asarray(S@s.v); cen=rest[Fo].mean(1); T_=trimesh.Trimesh(s.v,Fd,process=False); _,d,ti=trimesh.proximity.closest_point(T_,cen); side=isl[ti]; print('off the picture at most',d.max().round(2),'mm; triangles on the strip',side.sum()); uv=np.zeros((2,nO,2))
    for q in (0,1): t_=trimesh.Trimesh(s.v,Fd[isl==bool(q)],process=False); cp,_,ti=trimesh.proximity.closest_point(t_,rest); b=np.clip(trimesh.triangles.points_to_barycentric(s.v[t_.faces[ti]],cp),0,1); b/=b.sum(1,keepdims=True); uv[q]=(UV[Fu[isl==bool(q)][ti]]*b[...,None]).sum(1)
    # (a piece is open along its own seam too: a triangle across it reads all three corners from its own side, carried on past the edge)
    CU=uv[np.repeat(side.astype(int),3),Fo.ravel()].reshape(-1,3,2); cq,_,ti=trimesh.proximity.closest_point(T_,cen); b=np.clip(trimesh.triangles.points_to_barycentric(s.v[Fd[ti]],cq),0,1); own=(UV[Fu[ti]]*(b/b.sum(1,keepdims=True))[...,None]).sum(1); fu=UV[Fu].mean(1); fc=s.v[Fd].mean(1); bad=np.flatnonzero((np.linalg.norm(CU-own[:,None],axis=2)>.045).any(1))
    for t in bad:
        near=np.flatnonzero((np.linalg.norm(fu-own[t],axis=1)<.06)&(np.linalg.norm(fc-cen[t],axis=1)<16)); near=near[np.argsort(np.linalg.norm(fc[near]-cen[t],axis=1))[:40]]; X3=s.v[Fd[near]].reshape(-1,3); Y2=UV[Fu[near]].reshape(-1,2); m3=X3.mean(0); _,_,Vt=np.linalg.svd(X3-m3,full_matrices=False); A2=np.c_[(X3-m3)@Vt[:2].T,np.ones(len(X3))]; co=np.linalg.lstsq(A2,Y2,rcond=None)[0]; CU[t]=np.c_[(rest[Fo[t]]-m3)@Vt[:2].T,np.ones(3)]@co
    seen={}; FO=np.zeros_like(Fo); src=[]; UVo=[]
    for t in np.r_[np.setdiff1d(np.arange(len(Fo)),bad),bad]:
        for a in range(3):
            x=int(Fo[t,a]); l=seen.setdefault(x,[]); hit=[i for i in l if np.abs(UVo[i]-CU[t,a]).max()<.012]
            if not hit: hit=[len(src)]; l.append(len(src)); src.append(x); UVo.append(CU[t,a])
            FO[t,a]=hit[0]
    src=np.array(src); UVo=np.clip(np.array(UVo),.001,.999); nP=len(src); fst={}; print('triangles across a seam',len(bad),'| corners',nP,'of',nO,'points | widest triangle in the picture',np.abs(UVo[FO]-np.roll(UVo[FO],1,1)).max().round(3))
    for i,x in enumerate(src): fst.setdefault(int(x),i)
    lp=np.array([fst[int(x)] for x in loop]); an=np.arange(K)/K*2*np.pi; rn=np.random.default_rng(5); per=lambda m,p=0: sum(a*np.sin(m_*an+f_) for m_,a,f_ in zip(np.arange(3,3+m),rn.uniform(.3,1,m)/np.sqrt(m),rn.uniform(0,6.28,m))); W1=np.clip(1.05+.38*per(9)+.22*per(26),.55,1.9); LU=[.42*per(30)+.25*per(18) for _ in range(4)]; RAG=1.15*per(10)+.75*per(34)
    prof=[(.22,.02,2.42),(.45,.05,2.44),(.58,.10,2.46),(.66,.15,2.48),(.80,.20,2.5)]; fat=[(1.0,.22,2.5),(1.9,.28,2.5),(2.9,.36,2.5),(3.8,.45,2.5)]; fas=[4.3,6.0,7.8,9.8,12.2]; NR=len(prof)+len(fat)+len(fas)+1
    vd,fd,_,_=AP.mesh(); FA=AP.Field(vd,fd); P=[]; hw=s.w[:,2:].sum(1)>.02; need=.85-0*cut
    for k,(nm,_,q) in enumerate(KEY):
        T=TK[k]; p=s.pose(T,q); p=p-norms(p,s.F)*DE[:,None]; act=np.flatnonzero((cut>-62)&(cut<30)); R0=scene_of(near_wrist(k,T)); tot=0
        for it in range(4):
            nn=norms(p,s.F); d=np.zeros(n); o=p[act]+nn[act]*11; loc,ray,_=R0.intersects_location(o,-nn[act],multiple_hits=False); h=np.linalg.norm(loc-o[ray],axis=1); d[act[ray]]=np.maximum(11-h+need[act[ray]],0)*sst(-cut[act[ray]],34,18); x=d.copy()
            for _ in range((16,12,8,4)[it]): x=np.maximum(d,L@x)
            for _ in range((10,8,6,3)[it]): x=.5*x+.5*(L@x)
            p=p+nn*x[:,None]; tot=max(tot,x.max())
            if it==1:
                nn=norms(p,s.F); hit=np.zeros(n); loc,ray,_=R0.intersects_location(p[act],-nn[act],multiple_hits=False); h=np.linalg.norm(loc-p[act][ray],axis=1); hit[act]=9.; hit[act[ray]]=h; g=np.clip(hit-need,0,7.); y=np.where(cut>-62,g,0)
                for _ in range(12): y=.3*y+.7*(L@y)
                p=p-nn*(y*.95*sst(cut,-24,-5))[:,None]
        w=ap((T['han'][0],T['han'][1]),C3) if k>=3 else ap(TK[3]['han'],C3); A=(T['han'][0] if k>=3 else TK[3]['han'][0])@A3; ix=np.flatnonzero(hw&(np.linalg.norm(p-w,axis=1)<75))
        for it in range(5):
            y=(p[ix]-w)@A; dd=FA(y); g=np.stack([FA(y+e)-FA(y-e) for e in np.eye(3)],1); g/=np.linalg.norm(g,axis=1,keepdims=True)+1e-9; e=np.zeros(n); e[ix]=np.maximum(.12-dd,0); D=np.zeros((n,3)); D[ix]=(g*e[ix][:,None])@A.T; D=np.where(e[:,None]>0,D,.8*(L@D)); p=p+D
        dd=FA((p[ix]-w)@A); nn=norms(p,s.F); (np.savez(W+'skin3.npz',p=p,F=s.F,q=s.q) if k==3 else 0); o=np.asarray(S@p)+off[:,None]*np.asarray(S@nn); no=np.asarray(S@nn); no/=np.linalg.norm(no,axis=1,keepdims=True)
        b=o[loop]; nb=no[loop]
        for _ in range(8): nb=(np.roll(nb,1,0)+np.roll(nb,-1,0)+2*nb)/4
        nb/=np.linalg.norm(nb,axis=1,keepdims=True); ax_=-T['rad'][0]@AXF; e=ax_-(nb@ax_)[:,None]*nb; e/=np.linalg.norm(e,axis=1,keepdims=True)
        X_=np.array([3.0]+fas); z0=np.full((len(X_),K),-15.)
        for a,x in enumerate(X_): o_=b+e*x+nb*9; loc,ray,_=R0.intersects_location(o_,-nb,multiple_hits=False); z0[a,ray]=9-np.linalg.norm(loc-o_[ray],axis=1)
        z0=np.maximum(z0,-15.)+np.array([.8,.75,.65,.5,.35,.2])[:,None]; z=z0.copy()
        for _ in range(26): y=.25*(np.roll(z,1,1)+np.roll(z,-1,1))+.5*z; y[1:-1]=.5*y[1:-1]+.25*(y[2:]+y[:-2]); z=np.maximum(z0,y-.02)
        for _ in range(3): z=np.maximum(z0-.25,.5*z+.25*(np.roll(z,1,1)+np.roll(z,-1,1)))
        z=np.minimum(z,-TH-.05); ring=[b+e*x-nb*y for x,y,_ in prof]
        for h,(x,y,_) in enumerate(fat): dz=np.minimum(-(y+LU[h]*[.5,.8,.8,.5][h]),-TH+.35); u_=[0,.0,.25,.62][h]; dz=np.maximum(dz*(1-u_)+z[0]*u_,z[0]+.25); ring.append(b+e*(.88+(x-.88)*W1)[:,None]+nb*dz[:,None])
        for h,x in enumerate(fas): ring.append(b+e*(x+(W1-1)*4*(1-h/6)+RAG*(h/4)**2)[:,None]+nb*z[1+h][:,None])
        ring.append(b+e*(fas[-1]+1.6+RAG)[:,None]+nb*(z[-1]-1.8)[:,None]); print(nm,'skin off the flesh by up to',round(float(tot),1),'| fascia',np.round([z.min(),z.max()],1),'| hand and apple',round(float(dd.min(initial=99)),2),'touching',int((dd<.4).sum())); P.append(np.vstack([o[src]]+ring))
    F=[FO]; ids=[lp]+[nP+K*i+np.arange(K) for i in range(NR)]
    for a,b in zip(ids[:-1],ids[1:]): a2,b2=np.roll(a,-1),np.roll(b,-1); F+= [np.stack([a,b,a2],1),np.stack([a2,b,b2],1)]
    F=np.vstack(F); fl=[x[2] for x in prof]+[x[2] for x in fat]+list(np.linspace(2.5,3.12,len(fas)+1)); q=P[3]; m=norms(q,F[len(FO):]); cn=q[ids[NR//2]].mean(0)
    if (m[ids[-3]]*(q[ids[-3]]-cn)).sum()<0: F[len(FO):]=F[len(FO):][:,::-1]
    weld=np.array([fst[int(x)] for x in src]); weld=np.r_[weld,np.arange(nP,len(q))]; eu=UVo[lp]
    PART['skin']=dict(P=np.array(P),F=F,at=np.hstack([np.vstack([UVo]+[eu]*NR),np.r_[np.zeros(nP),np.repeat(fl,K)][:,None],np.r_[c[src],np.zeros(K*NR)][:,None],np.r_[np.zeros(nP),np.tile(an,NR)][:,None]]),weld=weld,nP=nP,FO=FO); print('skin',len(q),'points',len(F),'triangles; ring of',K)
# ------------------------------------------------------------ bones
SPINE=dict(C3='FJ3161',C4='FJ3164',C5='FJ3167',C6='FJ3170',C7='FJ3172',T1='FJ3158',d3='FJ3213',d4='FJ3218',d5='FJ3219',d6='FJ3220',d7='FJ3221')
def bone():
    P=[[] for _ in KEY];F=[];at=[];n0=0
    for i,(b,nt) in enumerate([('hum',3000),('sca',4000),('cla',1700),('uln',1800),('rad',1600)]+[(k,dict(d=240,r=1100,c=340,m=1700).get(k[0],1700)) for k in SPINE]):
        v,f=bones()[b] if i<5 else obj(SPINE[b]); w_=trimesh.Trimesh(v,f,process=True); v,f=trimesh.remesh.subdivide_loop(w_.vertices,w_.faces,iterations=2 if b in('man','car','rib') else 1)
        m=trimesh.Trimesh(v,f,process=False); v=np.array(trimesh.smoothing.filter_taubin(m,iterations=dict(cla=30,man=90,car=40,rib=30).get(b,12)).vertices); v,f=fs.simplify(v.astype(np.float32),f.astype(np.int32),target_count=nt,agg=7)
        for k in range(NK): P[k].append(ap(rigid(b,k),v))
        F.append(f+n0); at.append(np.stack([np.full(len(v),i),np.zeros(len(v))],1)); n0+=len(v)
    PART['bone']=dict(P=np.array([np.vstack(p) for p in P]),F=np.vstack(F),at=np.vstack(at))
def tube(c,rad,M,cap=True):
    c=np.asarray(c,float); t=np.gradient(c,axis=0); t/=np.linalg.norm(t,axis=1,keepdims=True); a=np.array([0,0,1.]) if abs(t[0][2])<.8 else np.array([1.,0,0]); u=unit(np.cross(t[0],a)); V=[]
    for i in range(len(c)): u=unit(u-(u@t[i])*t[i]); w=np.cross(t[i],u); an=np.arange(M)/M*2*np.pi; V.append(c[i]+rad[i]*(np.cos(an)[:,None]*u+np.sin(an)[:,None]*w))
    return np.vstack(V)
def apple():
    ts=np.r_[np.linspace(0,.2,10)[1:],np.linspace(.2,.8,20)[1:],np.linspace(.8,1,10)[1:-1]]; v,f,t,a=AP.mesh(M=52,ts=ts); s=np.linspace(0,1,9); c=np.stack([2.2*s**2+.4*s,-3.6*s**2,17.2+15.5*s-1.5*s**2],1); st=tube(c,1.35+1.2*(1-s)**4+1.0*s**5,8); F2=np.vstack([gridfaces(9,8)]+[np.stack([np.full(8,72),64+np.arange(8),64+(np.arange(8)+1)%8],1)]); st=np.vstack([st,c[-1:]+[[.1,-.1,.35]]])
    q=norms(st,F2); F2=F2[:,::-1] if ((st[32:40]-c[4])*q[32:40]).sum()<0 else F2; V=np.vstack([v,st]); F=np.vstack([f,F2+len(v)]); al=np.arctan2(V[:,1],V[:,0]); at=np.stack([np.r_[t,np.full(len(st),2.)],np.r_[a,np.zeros(len(st))]],1)
    P=[ap(TK[max(k,3)]['han'],V@A3.T+C3) for k in range(NK)]; PART['apple']=dict(P=np.array(P),F=F,at=at,V=V)
if __name__=='__main__':
    muscles(); skin(); bone(); apple(); pickle.dump(PART,open(W+'parts.pkl','wb'))
    for n,p in PART.items(): print(n,p['P'].shape,len(p['F']))
#@ contact
# where hand and apple touch: how much of the sky each point of either loses to the other within a finger's width, in the closed grip; with the hand's tendons and nails in one picture of four fields
from skinuv import *
from skinmap import N
import pickle
from scipy.ndimage import distance_transform_edt,gaussian_filter
def rays(n):
    i=np.arange(n)+.5; r=np.sqrt(i/n); a=i*2.399963; return np.stack([r*np.cos(a),r*np.sin(a),np.sqrt(1-r*r)],1)   # (even over a cosine's sky)
def sky(R,p,n,reach,m=72):
    a=np.where(np.abs(n[:,2:3])<.8,[[0,0,1.]],[[1.,0,0]]); u=np.cross(n,a); u/=np.linalg.norm(u,axis=1,keepdims=True); w=np.cross(n,u); o=np.zeros(len(p))
    for d in rays(m): D=u*d[0]+w*d[1]+n*d[2]; loc,ray,_=R.intersects_location(p+n*.05,D,multiple_hits=False); t=np.linalg.norm(loc-p[ray],axis=1); o[ray]+=np.clip(1-t/reach,0,1)**.7
    return 1-o/m
if __name__=='__main__':
    S=pickle.load(open(W+'parts.pkl','rb')); Z=np.load(W+'skin3.npz'); M_=np.load(W+'skinmap.npz'); wet=np.load(W+'wet.npz'); hp,hF,q=Z['p'],Z['F'],Z['q']; A=S['apple']; ap3,aF,loc=A['P'][3],A['F'],A['V']; n_=N//2
    tm=trimesh.Trimesh(hp,hF,process=False); hn=np.array(tm.vertex_normals); am=trimesh.Trimesh(ap3,aF,process=False)
    k=M_['k']; I=np.full((n_,n_),-1); B=np.zeros((n_,n_,3)); raster(M_['P'],tri(M_['c'][k]),n_,I,B); m=I>=0; f=tri(q[k])[I[m]]; b=B[m][...,None]; p=(hp[f]*b).sum(1); n=(hn[f]*b).sum(1); n/=np.linalg.norm(n,axis=1,keepdims=True)
    near=np.linalg.norm(p-ap3.mean(0),axis=1)<62; s=np.ones(len(p)); s[near]=sky(RMI(am),p[near],n[near],11.); X=np.ones((n_,n_)); X[m]=s; ix=distance_transform_edt(~m,return_distances=False,return_indices=True); hand=gaussian_filter(X[ix[0],ix[1]],.6)
    # the apple: longitude across, the angle from its stem down
    th=(np.arange(n_)+.5)/n_*np.pi; ph=((np.arange(n_)+.5)/n_-.5)*2*np.pi; TH_,PH_=np.meshgrid(th,ph,indexing='ij'); D=np.stack([np.sin(TH_)*np.cos(PH_),np.sin(TH_)*np.sin(PH_),np.cos(TH_)],-1).reshape(-1,3); k0=loc[:,2]<34.9; body=trimesh.Trimesh(loc,aF,process=False); body=max(body.split(only_watertight=False),key=lambda x: len(x.faces)); l,ray,tr=RMI(body).intersects_location(np.zeros_like(D),D,multiple_hits=False); P=D*30.; P[ray]=l; Nn=D.copy(); Nn[ray]=body.face_normals[tr]
    R,t=np.linalg.lstsq(np.c_[loc,np.ones(len(loc))],ap3,rcond=None)[0][:3].T,np.linalg.lstsq(np.c_[loc,np.ones(len(loc))],ap3,rcond=None)[0][3]; a=sky(RMI(tm),P@R.T+t,Nn@R.T,13.).reshape(n_,n_); a=np.hstack([a,a,a]); a=gaussian_filter(a,1.)[:,n_:2*n_]
    half=lambda x: np.asarray(Image.fromarray((255*np.clip(x,0,1)).astype(np.uint8)).resize((n_,n_),Image.BOX)); u8=lambda x: np.clip(np.round(255*x),0,255).astype(np.uint8); im=np.vstack([np.hstack([half(wet['ten']),half(wet['nail'])]),np.hstack([u8(hand),u8(a)])]); Image.fromarray(im).save(W+'raw/hand-wet.webp',quality=75,method=6); print('hand',hand.min().round(2),'apple',a.min().round(2),(a<.6).mean().round(3),os.path.getsize(W+'raw/hand-wet.webp')//1024,'kB')
#@ parts2
# the nerve, the cord and the stand; what lies too deep is covered; then the light at every key
from parts import *
from scipy.interpolate import CubicSpline
import pickle
MD,BK,LT,FRN=np.array([1.,0,0]),np.array([0,1.,0]),np.array([-1.,0,0]),np.array([0,-1.,0]); UPZ=np.array([0,0,1.])
def mgrid(nm,k): m=ALL.index(nm); N,M,o=[int(Z[q][m]) for q in ('NN','MM','off')]; return Z[k][o:o+N*M].reshape(N,M,3)
def ref(nm,u,d):   # the point of a muscle's skin at u along it that looks most in direction d, at rest: (ring, side)
    g=mgrid(nm,'k3'); N,M,_=g.shape; i=int(round(u*(N-1))); T=TK[3]['hum'][0]; q=g[i]-g[i].mean(0); n=np.cross(np.roll(q,-1,0)-np.roll(q,1,0),(g[min(i+1,N-1)]-g[max(i-1,0)]).mean(0)); n/=np.linalg.norm(n,axis=1,keepdims=True); n*=np.sign((n*q).sum()); return nm,i,int(np.argmax(n@(T@unit(np.asarray(d,float)))))
def at(rf,off,k):
    nm,i,j=rf; g=mgrid(nm,k); N,M,_=g.shape; a=g[min(i+1,N-1),j]-g[max(i-1,0),j]; b=g[i,(j+1)%M]-g[i,(j-1)%M]; n=unit(np.cross(a,b)); n*=np.sign(n@(g[i,j]-g[i].mean(0))); return g[i,j]+n*off
def nerve():
    fx=lambda *p: ('fix',np.array(p,float)); mu=lambda nm,u,d,o: (ref(nm,u,d),o); gv=MD*.85+BK*.52
    # three roots: out of the cord, a swelling where they leave the spine, between the two horns of the vertebra's side, together under the collar bone
    root=lambda z,ex: [fx(-3.5,-65.5,z+7),fx(-10.5,-66.5,z+3.5),fx(-18.5,-69,z+1.),ex]
    C5,C6,C7=root(1403.5,fx(-28.5,-72.5,1401)),root(1391.5,fx(-29.5,-70.5,1388.5)),root(1378,fx(-30.5,-68,1374)); J=[fx(-60,-83,1366),fx(-84,-90,1346),fx(-108,-92,1330),fx(-130,-96,1306),fx(-137,-93,1286)]
    trunk=J+[mu('cor',.30,MD+FRN*.2,1.6),mu('cor',.42,MD+BK*.35,-2.5),mu('cor',.58,MD+BK*.9,-1.5),mu('bis',.43,MD*.7+BK*.7,1.7),mu('bis',.485,gv,1.6),mu('bis',.54,gv,1.6),mu('bis',.60,gv,-1.),mu('bis',.65,MD*.4+BK,-6.)]
    # (the biceps' own: one stout branch round the inner side of the belly to its front, where it dives into the flesh and forks out of sight)
    B=[('C5',C5+[fx(-42,-79,1387)]+J[:3],1.75,2.0,0),('C6',C6+[fx(-43,-80,1376)]+J[:3],1.75,2.0,0),('trunk',trunk,2.9,2.0,2),
       ('bis1',[trunk[8],mu('bis',.48,MD*.9+BK*.45,1.9),mu('bis',.53,MD+BK*.10,1.8),mu('bis',.58,MD+FRN*.35,1.6),mu('bis',.625,MD+FRN*.85,1.3),mu('bis',.665,MD+FRN*1.25,.5),mu('bis',.70,MD+FRN*1.5,-3.8)],2.6,1.9,8),
       ('bis2',[mu('bis',.68,MD+FRN*1.35,-2.6),mu('bis',.70,MD+FRN*1.1,-3.2),mu('bis',.73,MD+FRN*1.0,-3.6)],1.0,.7,-1),
       ('bis3',[mu('bis',.68,MD+FRN*1.35,-2.6),mu('bis',.70,MD+FRN*1.7,-3.2),mu('bis',.73,MD+FRN*1.9,-3.6)],1.0,.7,-1),
       ('bil1',[mu('bis',.68,MD+FRN*1.35,-2.6),mu('bis',.69,MD+FRN*2.2,-3.2),mu('bis',.71,MD+FRN*3.,-3.6)],1.0,.7,-1),
       ('bil2',[mu('bis',.68,MD+FRN*1.35,-2.6),mu('bis',.71,MD+FRN*1.5,-3.2),mu('bis',.74,MD+FRN*1.5,-3.6)],1.0,.7,-1),
       ('C7',C7+[fx(-46,-79,1362),fx(-74,-90,1346),fx(-108,-92.5,1329.5),J[3]],1.75,2.0,0),
       ('bra1',[trunk[10],mu('bra',.36,MD+BK*.1,.9),mu('bra',.42,MD+BK*.1,.6),mu('bra',.47,MD+BK*.1,-2.8)],1.2,.7,11)]
    ev=lambda c,k: c[1] if c[0]=='fix' else at(c[0],c[1],k); P=[[] for _ in KEY];F=[];A=[];n0=0; mus=PART['muscle']; far={}; start={}; info={}
    TR=[cKDTree(mus['P'][k]) for k in range(NK)]; NRM=[norms(mus['P'][k],mus['F']) for k in range(NK)]; BO=[RMI(trimesh.Trimesh(PART['bone']['P'][k],PART['bone']['F'],process=False)) for k in range(NK)]
    for name,ctl,r0,r1,_ in B:
        c3=np.array([ev(c,'k3') for c in ctl]); s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(c3,axis=0),axis=1)**.8)]; L=np.linalg.norm(np.diff(c3,axis=0),axis=1).sum(); n=max(8,int(L/3.6)); t=np.linspace(0,s[-1],n); M=8 if r0>1.5 else 6
        dive=CubicSpline(s,[0 if c[0]=='fix' else min(c[1],0) for c in ctl])(t)<-.3
        for k,(kn,_,_) in enumerate(KEY):
            C=CubicSpline(s,np.array([ev(c,kn) for c in ctl]))(t); rad=r0+(r1-r0)*t/s[-1]+(1.15*np.exp(-((np.linalg.norm(C-ctl[2][1],axis=1)-.5)/4.2)**2) if name[0]=='C' else 0)
            if name=='trunk':
                for _ in range(16): C[1:-1]=.5*C[1:-1]+.25*(C[2:]+C[:-2])
            for _ in range(5):
                d,i=TR[k].query(C); nn=NRM[k][i]; sd=((C-mus['P'][k][i])*nn).sum(1); e=np.where(~dive&(d<14),np.maximum(rad*.75-sd,0),0); e[0]=e[-1]=0; C=C+nn*np.minimum(e,4)[:,None]; q=C.copy(); q[1:-1]=.7*C[1:-1]+.15*(C[2:]+C[:-2]); C=q
            q=tube(C,rad*np.r_[np.ones(n-1),.3],M); P[k]+= [q,C[-1:]]
            if k==3: C3K=C; dn=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]
        j0=0. if name in("C5","C6","C7") else start.get(tuple(np.round(c3[0],1)),None)
        if j0 is None:
            allp=np.vstack([x for x,_ in info.values()]); alld=np.concatenate([y for _,y in info.values()]); j0=alld[np.argmin(np.linalg.norm(allp-c3[0],axis=1))]
        dn=dn+j0; info[name]=(C3K,dn); f=gridfaces(n,M); e=n*M; f=np.vstack([f,np.stack([np.full(M,e),(n-1)*M+np.arange(M),(n-1)*M+(np.arange(M)+1)%M],1)]); 
        q=norms(P[3][-2],f[f.max(1)<e]); 
        if ((q[:M]*(P[3][-2][:M]-C3K[0])).sum())<0: f=f[:,::-1]
        F.append(f+n0); A.append(np.stack([np.r_[np.repeat(dn,M),dn[-1]],np.full(e+1,[b[0] for b in B].index(name)),np.r_[np.repeat(dive,M),dive[-1]]],1)); n0+=e+1; print(name,'length',round(float(L)),'starts at',round(float(j0)),'points',n)
        if name in('C5','C6'): start[tuple(np.round(ev(J[0],'k3'),1))]=info['C5'][1][np.argmin(np.linalg.norm(info['C5'][0]-J[0][1],axis=1))]
    PART['nerve']=dict(P=np.array([np.vstack(p) for p in P]),F=np.vstack(F),at=np.vstack(A)); return info
def cord():
    # the cord in its canal, cut across where the neck ends
    c=np.array([(0,-65.2,1449),(0,-65.2,1440),(0,-66,1430),(0,-67,1418),(0,-67.4,1406),(0,-66.8,1396),(0,-65.6,1386),(0,-63.6,1374),(0,-60.4,1360),(0,-58.4,1348)],float); t=np.linspace(0,1,len(c)); C=CubicSpline(t,c)(np.linspace(0,1,26)); n,M=len(C),20; a=np.arange(M)/M*2*np.pi; V=[C[i]+np.c_[6.3*np.cos(a)*(1+.04*np.cos(2*a)),4.5*np.sin(a),0*a] for i in range(n)]
    # its face: rings towards the middle, so that the picture on it has points to hold it
    for q in (.985,.7,.35): V.append(C[0]+np.c_[6.3*q*np.cos(a),4.5*q*np.sin(a),0*a+(.12 if q<.9 else .1)])
    V.append(C[:1]+[[0,0,.12]]); V=np.vstack(V); F=[gridfaces(n,M)]; o=n*M; j=np.arange(M); j2=(j+1)%M
    for h,(p,q) in enumerate(((0,o),(o,o+M),(o+M,o+2*M))): F+=[np.stack([p+j,q+j,p+j2],1),np.stack([p+j2,q+j,q+j2],1)]
    F.append(np.stack([o+2*M+j,np.full(M,o+3*M),o+2*M+j2],1)); F=np.vstack(F); m=trimesh.Trimesh(V,F,process=False); print('cord volume',m.volume.round()); up=norms(V,F)[-1]
    if ((norms(V,F)[5*M:6*M]*(V[5*M:6*M]-C[5])).sum())<0: F[:len(gridfaces(n,M))]=F[:len(gridfaces(n,M))][:,::-1]
    g=len(gridfaces(n,M)); f=F[g:]; 
    if np.cross(V[f[:,1]]-V[f[:,0]],V[f[:,2]]-V[f[:,0]])[:,2].sum()<0: F[g:]=f[:,::-1]
    face=np.r_[np.zeros(o),np.ones(3*M+1)]; loc=(V-C[0])[:,:2]/[6.3,4.5]; return V,F,face,loc
def lathe(prof,M,c): p=np.array(prof,float); a=np.arange(M)/M*2*np.pi; v=np.stack([p[:,0:1]*np.cos(a),p[:,0:1]*np.sin(a),np.repeat(p[:,1:],M,1)],-1).reshape(-1,3)+c; return v,gridfaces(len(p),M)
def rod(P,rad,M=10,n=28):
    s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.array(P,float),axis=0),axis=1))]; C=CubicSpline(s,np.array(P,float))(np.linspace(0,s[-1],n)); v=tube(C,np.full(n,rad),M); f=gridfaces(n,M); j=np.arange(M); f=np.vstack([f,np.stack([np.full(M,n*M),(j+1)%M,j],1),np.stack([np.full(M,n*M+1),(n-1)*M+j,(n-1)*M+(j+1)%M],1)]); return np.vstack([v,C[:1],C[-1:]]),f
HEARTAT=None
def mount():
    # a low round base of blackened bronze, a slim post under the spine, from it one arm to the shoulder blade and one to the heart; the apple on a small dish on a stem
    global HEARTAT
    w=ap(TK[3]['han'],C3); ax=A3.T@TK[3]['han'][0].T; av=PART['apple']['V']@ax+w; foot=av[:,2].min(); H_=134.; top=foot-H_; bv=PART['bone']['P'][3]; bi=PART['bone']['at'][:,0]; sv=bv[bi==1]; tip=sv[np.argmin(sv[:,2])]; T1=bv[bi==5+list(SPINE).index('T1')]; low=T1[T1[:,2]<np.quantile(T1[:,2],.25)]; body_=low[np.abs(low[:,0])<14]; pt=np.array([0,np.quantile(body_[:,1],.45),body_[:,2].min()+3]); pc=np.array([w[0]+1,w[1]+1])
    P_=np.array(PLACE['L']['at']); hb=(np.array([0,.16,-.32])-P_)@basis('L')/SC; hm=GHmm+np.array([hb[0],-hb[2],hb[1]]); HEARTAT=hm; print('apple foot',foot.round(1),'post',pt.round(1),'blade tip',tip.round(1),'heart at',hm.round(1),'dish',pc.round(1)); V=[];F=[];A=[];n0=0
    def add(v,f,kind,loc=None):
        nonlocal n0; q=trimesh.Trimesh(v,f,process=False); f=f[:,::-1] if q.volume<0 else f; V.append(v);F.append(f+n0);A.append(np.c_[np.full(len(v),kind),v-[ce[0],ce[1],top] if loc is None else loc]);n0+=len(v)
    ce=np.array([(pt[0]+pc[0])/2-6,(pt[1]+pc[1])/2-2]); R_=np.linalg.norm(pt[:2]-pc)/2+62; print('base',ce.round(),'radius',R_.round(),'=',round(R_*SC,2))
    v,f=lathe([(0,0),(R_*.5,0),(R_-9,0),(R_-6,-.35),(R_-2.5,-1.8),(R_-.6,-4.2),(R_,-7),(R_-.6,-10),(R_-3,-12.6),(R_-6,-14),(R_-6.4,-17),(0,-17)],96,np.array([ce[0],ce[1],top])); add(v,f,1)
    v,f=lathe([(0,0),(13,0),(13.6,.6),(13.6,2.),(12.5,3.),(6,4),(4.8,6.5),(4.4,12)]+[(4.3,q) for q in np.linspace(24,pt[2]-top-14,9)]+[(4.6,pt[2]-top-9),(7.5,pt[2]-top-4.5),(9.5,pt[2]-top-1.),(9.0,pt[2]-top+.2),(0,pt[2]-top+.2)],16,np.array([pt[0],pt[1],top])); add(v,f,2)
    v,f=lathe([(0,0),(12,0),(12.6,.6),(12.6,2.),(11,3.),(5,4.2),(3.8,7),(3.2,16)]+[(3.1,q) for q in np.linspace(30,H_-26,6)]+[(3.4,H_-14),(5.5,H_-8),(12,H_-4.6),(21,H_-2.6),(26,H_-.1),(27.4,H_+1.6),(27.6,H_+2.4),(26.8,H_+2.6),(25,H_+1.),(16,H_-1.2),(0,H_-2)],28,np.array([pc[0],pc[1],top])); add(v,f,0)
    zb=tip[2]+16; back=np.array([tip[0]+4,tip[1]+6,zb]); v,f=rod([(pt[0],pt[1],zb-26),(pt[0]-8,pt[1]+14,zb-20),((pt[0]+back[0])/2-2,max(pt[1],back[1])+16,zb-6),back+[8,7,-2],back+[-2,-2,1]],2.3); add(v,f,2)
    ce_=bv[bi==2]; me=ce_[ce_[:,0]>np.quantile(ce_[:,0],.93)]; q0=me.mean(0); u0=me[np.argmin(me[:,2])]; print('collar bone end',q0.round(1),u0.round(1)); v,f=rod([(pt[0],pt[1],u0[2]-34),(pt[0]*.6+u0[0]*.4,(pt[1]*.55+u0[1]*.45),u0[2]-30),(u0[0]+1,u0[1]+1,u0[2]-14),(u0[0]-1,u0[1]+1.5,u0[2]+2.5)],2.0,8,16); add(v,f,2)
    hs=.19/SC; v,f=rod([(pt[0],pt[1],hm[2]-6),(pt[0]-2,pt[1]-12,hm[2]-6),(hm[0]*.6+pt[0]*.4,(pt[1]+hm[1])/2,hm[2]-3),(hm[0],hm[1]+.12*hs,hm[2])],1.9,8,18); add(v,f,3)
    P=np.vstack(V); PART['stand']=dict(P=np.repeat(P[None],NK,0),F=np.vstack(F),at=np.vstack(A)); fz=top-17; nr,ns=36,64; RF=2.2/SC; cf=np.array([ce[0],ce[1],fz]); ri=RF*(np.arange(nr+1)/nr)**1.35; an=np.arange(ns)/ns*2*np.pi
    X,Y=ri[:,None]*np.cos(an),ri[:,None]*np.sin(an); v=np.stack([cf[0]+X,cf[1]-Y,np.full_like(X,fz)],-1).reshape(-1,3); i,j=np.meshgrid(np.arange(nr),np.arange(ns),indexing='ij'); b_=i*ns+j;c_=i*ns+(j+1)%ns; f=np.vstack([np.stack([b_,c_,b_+ns],-1).reshape(-1,3),np.stack([c_,c_+ns,b_+ns],-1).reshape(-1,3)]); PART['floor']=dict(P=np.repeat(v[None],NK,0),F=f[:,::-1] if norms(v,f)[:,2].mean()<0 else f,at=np.zeros((len(v),1)),center=cf)
def rooted():
    # the muscles of the blade stay on their own side of it, and where a muscle begins or ends on bone its last ring goes into the bone, steeply: a clean edge, no grazing
    m=PART['muscle']; b=PART['bone']; at=m['at']; bi=b['at'][:,0].astype(int); sv=b['P'][3][bi==1]; T3=TK[3][TB['sca']]; 
    # the blade: the part of the bone below its spine; its thin way is its normal
    loc=(sv-T3[1])@T3[0]; low=loc[loc[:,2]<np.quantile(loc[:,2],.62)]; w,V=np.linalg.eigh(np.cov((low-low.mean(0)).T)); nl=V[:,0]
    if (T3[0]@nl)[1]<0: nl=-nl   # to the back (y grows to the back)
    say=[]
    for k in range(NK+1):
        Q=m['P'][k] if k<NK else m['weak']; kk=k if k<NK else 4; T=TK[kk][TB['sca']]; nb=T[0]@nl; Fb=b['F']; keep=bi[Fb[:,0]]==1; sca=RMI(trimesh.Trimesh(b['P'][kk],Fb[keep],process=False)); whole=trimesh.Trimesh(b['P'][kk],Fb,process=False); nrm=norms(Q,m['F'])
        for nm,sg in (('isp',1),('ssc',-1)):
            ix=np.flatnonzero(at[:,3]==ALL.index(nm)); d=nb*sg; o=Q[ix]+d*60; lo,ray,tr_=sca.intersects_location(o,np.repeat(-d[None],len(ix),0),multiple_hits=False); top=np.full(len(ix),-1e9); top[ray]=((lo-Q[ix][ray])@d); far=np.linalg.norm(lo-Q[ix][ray],axis=1); ok=np.zeros(len(ix),bool); ok[ray]=(far<7)&((sca.mesh.face_normals[tr_]@d)>.55); out=nrm[ix]@d>0
            up=np.where(ok,np.maximum(top+np.where(out,1.0,-.8),0),0); Q[ix]+=up[:,None]*d; say.append((up>0).sum())
        for i,nm in enumerate(ALL):
            ix=np.flatnonzero(at[:,3]==i); M1=np.flatnonzero(np.diff(at[ix,0])>1e-6)[0]+1; N=(len(ix)-2)//M1
            if N<8: continue
            for e,(ring,cap) in enumerate(((ix[:M1],ix[-2]),(ix[(N-1)*M1:N*M1],ix[-1]))):
                cp,d,ti=trimesh.proximity.closest_point(whole,Q[ring]); 
                if np.median(d)>7: continue
                if e==1 and nm in('dac','dcl','dsp'): pass
                n_=whole.face_normals[ti]; D=np.where((d<16)[:,None],cp-n_*1.6-Q[ring],0)[:-1]
                for _ in range(60 if nm in('tma','dsp','tme') else 10): D=.5*D+.25*(np.roll(D,1,0)+np.roll(D,-1,0))
                Q[ring[:-1]]+=D;
                if nm in('tma','tme','dsp'):   # (wide ends that the bone had creased: evened out round the ring, less further along)
                    for h in range(1,9):
                        rr=ix[(N-1-h)*M1:(N-h)*M1] if e==1 else ix[h*M1:(h+1)*M1]; x=Q[rr[:-1]]; g0=x.mean(0); s0=np.linalg.norm(x-g0,axis=1).mean()
                        for _ in range(22-2*h): x=.5*x+.25*(np.roll(x,1,0)+np.roll(x,-1,0))
                        x=x.mean(0)+(x-x.mean(0))*(s0/np.linalg.norm(x-x.mean(0),axis=1).mean()); Q[rr[:-1]]=x; Q[rr[-1]]=x[0]
                Q[ring[-1]]=Q[ring[0]]; Q[cap]=Q[ring[:-1]].mean(0)-0*n_.mean(0)
    print('blade muscles brought to their side:',say[:6],'...')
def cover():
    # bone that just shows through flesh lying on it: the flesh goes over it
    m=PART['muscle']; b=PART['bone']; E=np.vstack([m['F'][:,[0,1]],m['F'][:,[1,2]],m['F'][:,[2,0]]]); L=lap(len(m['at']),m['F'])
    for k in range(NK):
        v=m['P'][k]; tot=0; R0=RMI(trimesh.Trimesh(b['P'][k],b['F'],process=False))
        fn=R0.mesh.face_normals
        for it in range(4):
            n=norms(v,m['F']); d=np.zeros(len(v))
            loc,ray,tri=R0.intersects_location(v+n*1e-3,n,multiple_hits=False); h=np.linalg.norm(loc-v[ray],axis=1); inside=(fn[tri]*n[ray]).sum(1)>0; d[ray]=np.where(inside&(h<5),h+.45,0)
            loc,ray,tri=R0.intersects_location(v,-n,multiple_hits=False); h=np.linalg.norm(loc-v[ray],axis=1); on=(fn[tri]*n[ray]).sum(1)>0; d[ray]=np.maximum(d[ray],np.where(on&(h<.45),.45-h,0)); d[m['at'][:,2]>.75]*=.4; x=d.copy()
            for _ in range(6): x=np.maximum(d,.9*(L@x))
            v=v+n*np.minimum(x,2.5)[:,None]; tot=max(tot,(d>0).sum())
        m['P'][k]=v; print(KEY[k][0],'flesh lifted off the bone at',int(tot),'points',end='; ')
    print()
ORIG=dict(ecb=(-238,-61,1060),edc=(-238.5,-58.5,1053),edm=(-236,-57,1048),ecu=(-234,-55.5,1046),anc=(-231,-53.5,1048),sup=(-236,-62,1046))
def origins():
    # the muscles that begin at the outer knuckle of the upper arm bone and the triceps' heads that end on the elbow's tip: those rings anew in every pose, a tapering tendon to a fixed place on the bone
    m=PART['muscle']; b=PART['bone']; at=m['at']; bi=b['at'][:,0]; fore_=b['F'][np.isin(bi[b['F'][:,0]],[0,3,4])]; say=[]
    def grid(nm,Q): ix=np.flatnonzero(at[:,3]==ALL.index(nm)); M1=np.flatnonzero(np.diff(at[ix,0])>1e-6)[0]+1; N=(len(ix)-2)//M1; return ix,M1,N,Q[ix[:N*M1]].reshape(N,M1,3)
    jobs=[(nm,0,'hum',np.array(p,float),.75,1.9,(8,8,8,8,10,13,15,15,15,15)) for nm,p in ORIG.items()]; R3,t3=TK[3][TB['uln']]
    for nm in ('tlo','tla','tme'): _,_,_,g=grid(nm,m['P'][3]); jobs.append((nm,1,'uln',(g[-1,:-1].mean(0)-t3)@R3,.25,5.5 if nm!='tme' else 3.5,(7,)*10))
    for nm,end,bn,p,up,small,JJ in jobs:
        i_=dict(hum=0,uln=3)[bn]; R3,t3=TK[3][TB[bn]]; T0=trimesh.Trimesh((b['P'][3]-t3)@R3,b['F'][bi[b['F'][:,0]]==i_],process=False); cp,d,ti=trimesh.proximity.closest_point(T0,p[None]); n0=T0.face_normals[ti[0]]
        for k in range(NK+1):
            kk=k if k<NK else 4; J=JJ[kk]; Q=m['P'][k] if k<NK else m['weak']; R_,t_=TK[kk][TB[bn]]; whole=trimesh.Trimesh(b['P'][kk],fore_,process=False); ix,M1,N,g=grid(nm,Q); g=(g[::-1] if end else g).copy(); c=g[:,:-1].mean(1); a=(cp[0]-n0*(1.5 if not end else 2.2))@R_.T+t_; nw=n0@R_.T
            e=c[J]; tj=c[J+1]-c[J-1]; tj/=np.linalg.norm(tj); D=np.linalg.norm(e-a); u=np.arange(J+1)/J; h=lambda a_,b_,c_,d_: a_[None]*(2*u**3-3*u**2+1)[:,None]+b_[None]*(u**3-2*u**2+u)[:,None]+c_[None]*(3*u**2-2*u**3)[:,None]+d_[None]*(u**3-u**2)[:,None]
            C=h(a,(unit(e-a)*.8+nw*up)*D*.9,e,tj*D*.9); tn=np.gradient(C,axis=0); tn/=np.linalg.norm(tn,axis=1,keepdims=True); o=g[J]-e; r0=np.linalg.norm(o[:-1],axis=1).mean(); f0=min(small/r0,1); fac=np.clip(f0+(1-f0)*sst(u,-.08,min(1.,9/J)),0,1)
            for j in range(J):
                ax=np.cross(tj,tn[j]); sn=np.linalg.norm(ax); q=o.copy()
                if sn>1e-6: ax/=sn; an=np.arctan2(sn,tj@tn[j]); q=o*np.cos(an)+np.cross(ax,o)*np.sin(an)+np.outer(o@ax,ax)*(1-np.cos(an))
                g[j]=C[j]+q*fac[j]
            # clear of the bones, a ring as a whole (not the first, which goes in)
            for _ in range(4):
                x=g[1:J+6,:-1].reshape(-1,3); cq,d,ti_=trimesh.proximity.closest_point(whole,x); n=whole.face_normals[ti_]; sd=((x-cq)*n).sum(1); w=np.where((d<9),np.maximum(.35-sd,0),0).reshape(-1,M1-1); q=w.argmax(1); w_=w.max(1); w_[0]*=.3; nn=n.reshape(-1,M1-1,3)[np.arange(len(q)),q]; s_=nn*np.minimum(w_,5)[:,None]; z=np.vstack([np.zeros((1,3)),s_,np.zeros((3,3))])
                for _ in range(3): z[1:-1]=.6*z[1:-1]+.2*(z[2:]+z[:-2])
                g[1:J+6]+=z[1:J+6][:,None]
            if end: g=g[::-1]
            Q[ix[:N*M1]]=g.reshape(-1,3); Q[ix[-1 if end else -2]]=g[-1 if end else 0][:-1].mean(0)
            if k in(3,6): say.append((nm,k,round(float(r0),1),round(float(D))))
    print('ends at the elbow anew:',say)
def fan():
    # the muscle under the shoulder blade: its bundles are a fan, from the blade's inner border together to the head of the upper arm bone, with pale septa between its parts
    m=PART['muscle']; at=m['at']; ix=np.flatnonzero(at[:,3]==ALL.index('ssc')); M1=np.flatnonzero(np.diff(at[ix,0])>1e-6)[0]+1; N=(len(ix)-2)//M1; Q=m['P'][3][ix]; g=Q[:N*M1].reshape(N,M1,3); a=g[-1,:-1].mean(0); b=g[4:10,:-1].reshape(-1,3).mean(0); u=unit(b-a); q=Q-Q.mean(0); w,V=np.linalg.eigh(np.cov(q[:N*M1].T)); n=V[:,0]; u=unit(u-(u@n)*n); v=np.cross(n,u); v*=np.sign(v[2]); o=a-u*16
    d=Q-o; x,y=d@u,d@v; th=np.arctan2(y,x); r=np.hypot(x,y); cnt=max(6,round(at[ix,4].max()/3.1)); al=r-16; th=th+.007*np.sin(r/14.+2.3*th)+.05*np.sin(th*5+.6)*sst(r,40,110); print('fan',np.degrees([th.min(),th.max()]).round(),'reach',r.max().round())
    at[ix,1]=np.clip((th+1.6)*74/2.9/cnt,0,None); at[ix,0]=np.clip(150-r,0,None)
    for t0,k in ((-.62,.50),(-.27,.62),(.06,.55),(.34,.45)): at[ix,2]=np.maximum(at[ix,2],k*np.exp(-((th-t0)*r/2.6)**2)*sst(r,40,70)*(1-.6*sst(r,95,110)))
def tuck():
    # inside the sleeve flesh and bone keep clear of its inner wall, more so further in: nothing comes through between two poses
    s=PART['skin']; nO=s['nP']; Fo=s['FO']; cut=s['at'][:nO,3]; say=[]
    for k in range(NK+1):
        kk=k if k<NK else 4; o=s['P'][kk][:nO]; T=trimesh.Trimesh(o,Fo,process=False); no=norms(o,Fo); lo,hi=o.min(0)-3,o.max(0)+3; rim=cKDTree(o[cut>-1])
        for nm in ('muscle','bone'):
            m=PART[nm]; 
            if k==NK and nm=='bone': continue
            Q=m['P'][k] if k<NK else m['weak']; use=np.zeros(len(Q),bool); use[np.unique(m['F'])]=True; ix=np.flatnonzero(use&(Q>lo).all(1)&(Q<hi).all(1))
            for _ in range(3):
                cp,d,t=trimesh.proximity.closest_point(T,Q[ix]); w=np.clip(trimesh.triangles.points_to_barycentric(o[Fo[t]],cp),0,1); n=(no[Fo[t]]*w[...,None]).sum(1); n/=np.linalg.norm(n,axis=1,keepdims=True); c=(cut[Fo[t]]*w).sum(1); sd=((Q[ix]-cp)*n).sum(1); need=4.3*(1-sst(c,-19,-7)); mv=np.where((c<-7)&(d<9)&(rim.query(cp)[0]>5),np.maximum(sd+need,0),0); Q[ix]-=n*mv[:,None]
                if _==0: say.append((nm[0],int((mv>.01).sum()),round(float(mv.max()),1)))
    print('tucked into the sleeve:',say)
if __name__=='__main__':
    PART.update(pickle.load(open(W+'parts.pkl','rb'))); cover(); rooted(); origins(); fan(); tuck(); inf=nerve(); v,f,face,loc=cord(); ne=PART['nerve']; n0=ne['P'].shape[1]; ne['P']=np.concatenate([ne['P'],np.repeat(v[None],NK,0)],1); ne['F']=np.vstack([ne['F'],f+n0]); ne['loc']=np.vstack([np.zeros((n0,2)),loc]); ne['at']=np.vstack([ne['at'],np.c_[1399-v[:,2],np.where(face>0,14,15),0*face]])
    mount(); pickle.dump((PART,inf,HEARTAT),open(W+'parts2.pkl','wb'))
    for n,p in PART.items(): print(n,p['P'].shape,len(p['F']))
#@ bake
# light at every key (how open a point lies, how much of the softbox it sees), what is never seen left out, and all of it packed small
from keys import *
import pickle,json,time
import numba as nb
from skin1 import sst
NAMES=['muscle','skin','nerve','bone','apple','stand','floor']; KN=['k0','k1','k2','k3','k4','k5','k6','k7','k8','k9']   # (the first three move point by point, the next three as they are)
def norms(v,F):
    n=np.cross(v[F[:,1]]-v[F[:,0]],v[F[:,2]]-v[F[:,0]]); o=np.zeros_like(v)
    for k in range(3): np.add.at(o,F[:,k],n)
    return o/(np.linalg.norm(o,axis=1,keepdims=True)+1e-12)
def weldmap(P):   # points at one place at every key count as one for their normal
    q=np.round(P[[0,3,6]].transpose(1,0,2).reshape(P.shape[1],-1),3); return np.unique(q,axis=0,return_inverse=True)[1].ravel()
def wnorms(v,F,w): o=np.zeros((w.max()+1,3)); n=np.cross(v[F[:,1]]-v[F[:,0]],v[F[:,2]]-v[F[:,0]]); [np.add.at(o,w[F[:,k]],n) for k in range(3)]; o=o[w]; return o/(np.linalg.norm(o,axis=1,keepdims=True)+1e-12)
def hemi(n):
    i=np.arange(n); r=np.sqrt((i+.5)/n); a=i*2.399963; return np.stack([r*np.cos(a),r*np.sin(a),np.sqrt(1-r*r)],1)
@nb.njit(cache=True,fastmath=True)
def seen(v,F,p,n,nf,d,u,w,px,out):
    # which points (p, their normals n) see out in direction d: a depth picture of the triangles from there, px mm a pixel; out: 0 to 1
    X=np.empty(len(v),np.float32);Y=np.empty(len(v),np.float32);Zz=np.empty(len(v),np.float32); x0=1e9;x1=-1e9;y0=1e9;y1=-1e9
    for i in range(len(v)):
        X[i]=(v[i,0]*u[0]+v[i,1]*u[1]+v[i,2]*u[2])/px; Y[i]=(v[i,0]*w[0]+v[i,1]*w[1]+v[i,2]*w[2])/px; Zz[i]=v[i,0]*d[0]+v[i,1]*d[1]+v[i,2]*d[2]; x0=min(x0,X[i]);x1=max(x1,X[i]);y0=min(y0,Y[i]);y1=max(y1,Y[i])
    nx=int(x1-x0)+4;ny=int(y1-y0)+4; D=np.full((ny,nx),-1e9,np.float32); x0-=2;y0-=2
    for t in range(nf):
        a,b,c=F[t,0],F[t,1],F[t,2]; ax=X[a]-x0;ay=Y[a]-y0;bx=X[b]-x0;by=Y[b]-y0;cx=X[c]-x0;cy=Y[c]-y0; ar=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax)
        if abs(ar)<1e-6: continue
        i0=int(np.ceil(min(ax,bx,cx)));i1=int(np.floor(max(ax,bx,cx)));j0=int(np.ceil(min(ay,by,cy)));j1=int(np.floor(max(ay,by,cy)))
        for j in range(j0,j1+1):
            for i in range(i0,i1+1):
                e0=((bx-i)*(cy-j)-(by-j)*(cx-i))/ar; e1=((cx-i)*(ay-j)-(cy-j)*(ax-i))/ar; e2=1-e0-e1
                if e0>=-1e-4 and e1>=-1e-4 and e2>=-1e-4:
                    z=e0*Zz[a]+e1*Zz[b]+e2*Zz[c]
                    if z>D[j,i]: D[j,i]=z
    for i in range(len(p)):
        c=n[i,0]*d[0]+n[i,1]*d[1]+n[i,2]*d[2]
        if c<=-.2: out[i]=0; continue
        q0=p[i,0]+n[i,0]*.8;q1=p[i,1]+n[i,1]*.8;q2=p[i,2]+n[i,2]*.8; x=(q0*u[0]+q1*u[1]+q2*u[2])/px-x0; y=(q0*w[0]+q1*w[1]+q2*w[2])/px-y0; z=q0*d[0]+q1*d[1]+q2*d[2]; c=max(c,.12); bias=.5+px*.9*min(np.sqrt(1-min(c*c,1.))/c,5.)
        ix=int(np.floor(x));iy=int(np.floor(y)); fx=x-ix;fy=y-iy
        if ix<0 or iy<0 or ix>=nx-1 or iy>=ny-1: out[i]=1; continue
        r=0.
        for jj in range(2):
            for ii in range(2): r+=(fx if ii else 1-fx)*(fy if jj else 1-fy)*(D[iy+jj,ix+ii]<z+bias)
        out[i]=r
def light(PART,ND=150,NS=36,px=1.1):
    V=[PART[n]['P'] for n in NAMES]; F=[];n0=0;B={};nf=0
    for n,p in zip(NAMES,V): B[n]=(n0,n0+p.shape[1]); F.append(PART[n]['F']+n0); n0+=p.shape[1]
    nf=sum(len(f) for f in F[:-1]); F=np.vstack(F).astype(np.int32); W_={'muscle':weldmap(PART['muscle']['P']),'skin':PART['skin']['weld']}; NK=len(KN); OP=np.zeros((NK,n0),np.float32); SL=OP.copy(); NN=np.zeros((NK,n0,3),np.float32); out=np.zeros(n0,np.float32)
    K_=np.array([-.62,.66,.58]); K_/=np.linalg.norm(K_); up=np.array([.3,1,0]); vv=up-(up@K_)*K_; vv/=np.linalg.norm(vv); uu=np.cross(vv,K_); i=np.arange(NS); a=(i+.5)/NS*2-1; b=((i*.6180339)%1)*2-1; box=K_+a[:,None]*.40*uu+b[:,None]*.54*vv; box/=np.linalg.norm(box,axis=1,keepdims=True)
    tomm=lambda d,w: (lambda q: np.stack([q[...,0],-q[...,2],q[...,1]],-1))(d@basis(w)); i=np.arange(ND); y=1-(2*i+1)/ND; rr=np.sqrt(1-y*y); a=i*2.399963; S=np.stack([rr*np.cos(a),rr*np.sin(a),y],1); fr=lambda d: (lambda u: (u,np.cross(d,u)))((lambda t: t/np.linalg.norm(t))(np.cross(d,[0,0,1.] if abs(d[2])<.9 else [1.,0,0]))); t0=time.time()
    for k in range(NK):
        v=np.vstack([p[k] for p in V]); N=[wnorms(PART[n]['P'][k],PART[n]['F'],W_[n]) if n in W_ else norms(PART[n]['P'][k],PART[n]['F']) for n in NAMES]; N=np.nan_to_num(np.vstack(N)); NN[k]=N; s=np.zeros(n0);ws=np.zeros(n0)
        for d in S:
            u,w=fr(d); seen(v,F,v,N,nf,d,u,w,px,out); c=np.maximum(N@d,0)*(1. if d[2]>0 else .55); s+=out*c; ws+=c
        OP[k]=s/np.maximum(ws,1e-6)
        m=np.zeros(n0)
        for d in tomm(box,'L'): u,w=fr(d); seen(v,F,v,N,nf,d,u,w,px,out); m+=out
        SL[k]=m/NS
        print(KN[k],round(time.time()-t0),end=' ',flush=True)
    print(); return OP,SL,NN,F,B
if __name__=='__main__':
    PART,inf,_=pickle.load(open(W+'parts2.pkl','rb')); OP,SL,NN,F,B=light(PART); np.savez(W+'light.npz',OP=OP,SL=SL)
    for n in NAMES: a,b=B[n]; print(n,'open: mean',OP[:,a:b].mean().round(2),'hidden for good',((OP[:,a:b].max(0)<.012).mean()).round(3))
#@ pack
# everything packed small for arm.mjs: numbers on a grid of Q mm, each point foretold from three before it, each key from the key before it; what only turns and moves as a whole is stored
# once, with its way in every key
from bake import *
from fore import ALL
import gzip
from parts import SPINE,TK,TB
Q=.07; GHm=GHmm; BR=np.array([[1.,0,0],[0,0,1],[0,-1,0]])
def tobody(p): p=p-GHm; return np.stack([p[...,0],p[...,2],-p[...,1]],-1)
SEQ=[(3,-1),(2,3),(1,2),(0,1),(4,3),(5,4),(6,5),(7,6),(8,7),(9,8)]   # (key, foretold from)
MOVE=['muscle','skin','nerve']; FIX=['bone','apple','stand']; NK=len(KN)
def zz(a): a=a.astype(np.int32); z=np.where(a>=0,2*a,-2*a-1); assert z.max(initial=0)<65536; z=z.astype(np.uint16); return np.concatenate([(z&255).astype(np.uint8).ravel(),(z>>8).astype(np.uint8).ravel()])
def tuned(F,n):   # the points in the order in which the triangles first name them: neighbours lie next to one another
    u,i=np.unique(F.ravel(),return_index=True); return u[np.argsort(i)]
def rel(k,b):   # key k's place of a bone against key 3's, in the body's frame (mm): x' = R x + t
    A,B=[(lambda T: (T[0],T[1]))(TK[q][b]) if b else (np.eye(3),np.zeros(3)) for q in (k,3)]; R=A[0]@B[0].T; t=A[1]-R@B[1]; Rb=BR@R@BR.T; tb=BR@(R@GHm+t-GHm); return Rb,tb
def pack(PART,OP,SL,B,inf):
    out={};meta=dict(q=Q,parts={},keys=KN,seq=SEQ,move=MOVE); allP=[];keepv=[];n0=0
    for n in NAMES[:-1]:
        p=PART[n]; a,b=B[n]; F=p['F']; vis=OP[:,a:b].max(0); lim=dict(muscle=.02,bone=.03,skin=.004,nerve=-1 if n=='nerve' else 0,apple=-1,stand=.01)[n]; keep=(vis[F]>lim).any(1)
        if n=='nerve': keep=(vis[F]>.004).any(1)|(p['at'][F[:,0],1]>13)
        F=F[keep]; u=np.unique(F); ix=np.zeros(F.max()+1,int); ix[u]=np.arange(len(u)); F=ix[F]; print(n,'triangles',len(p['F']),'->',len(F),'points',b-a,'->',len(u)); allP.append((n,u,F,a,n0)); meta['parts'][n]=dict(from_=n0,n=len(u),tris=len(F)); n0+=len(u); keepv.append(u+a)
    X=np.concatenate([tobody(PART[n]['P'][:,u]) for n,u,_,_,_ in allP],1); lo=X.min((0,1))-1.; I=np.round((X-lo)/Q).astype(np.int32); print('points',n0,'triangles',sum(len(F) for _,_,F,_,_ in allP),'span',(I.max((0,1)))); meta['lo']=lo.tolist(); assert I.max()<65535
    nm_=meta['parts']['nerve']; nM=nm_['from_']+nm_['n']; meta['moving']=nM
    # the foretelling: a + b - c over the edge of a triangle that is already there, else a neighbour, else the one before
    pa=np.maximum(np.arange(n0)-1,0); pb=pa.copy(); pc=pa.copy()
    for n,u,F,a,o in allP:
        opp={}; T=(F+o).tolist(); cand={}
        for t in T:
            for q in range(3):
                x,y,z=t[q],t[(q+1)%3],t[(q+2)%3]; opp.setdefault((min(x,y),max(x,y)),[]).append(z); m=max(x,y)
                if m not in cand or min(x,y)>cand[m]: cand[m]=min(x,y)
        for v,w in cand.items(): pa[v]=pb[v]=pc[v]=w
        for t in T:
            v=max(t); x,y=[w for w in t if w!=v] if len(set(t))==3 else (None,None)
            if x is None: continue
            for c in opp[(min(x,y),max(x,y))]:
                if c<v: pa[v],pb[v],pc[v]=x,y,c; break
    ix=np.arange(n0); out['pred']=zz(np.stack([ix-pa,ix-pb,ix-pc])); RS={}; res=[]
    for k,b in SEQ:
        R=I[k]-(I[k][pa]+I[k][pb]-I[k][pc]); R[0]=I[k][0]; RS[k]=R; res.append((R[:nM]-RS[b][:nM] if b>=0 else R).T)   # (key 3: every point; the others: only what moves point by point)
    m=allP[0]; nm=len(m[1]); w=tobody(PART['muscle']['weak'][m[1]]); lim=PART['muscle']['at'][m[1],3]<2; IW=I[4][:nm].copy(); IW[lim]=np.round((w[lim]-lo)/Q); R=IW-(IW[pa[:nm]]+IW[pb[:nm]]-IW[pc[:nm]]); R[0]=IW[0]; res_w=(R-RS[4][:nm]).T
    out['pos3']=zz(res[0]); out['pos']=zz(np.concatenate([r.ravel() for r in res[1:]])); out['weak']=zz(res_w)
    ids=np.concatenate([(F+o).ravel() for _,_,F,_,o in allP]); hi=np.maximum.accumulate(np.r_[-1,ids[:-1]]); out['tri']=zz(hi+1-ids); kv=np.concatenate(keepv)
    def shade(S,keys,bits,pr,ref):
        o=[]; D={}
        for k in keys:
            v=np.round(np.clip(S[k],0,1)**.5*(2**bits-1)).astype(np.int32); d=v-v[pr] if pr is not None else np.diff(np.r_[0,v]); d[0]=v[0]; D[k]=d; b=ref(k); o.append(d-D[b] if b in D else d)
        a=np.concatenate(o); return np.where(a>=0,2*a,-2*a-1).astype(np.uint8)
    bk={k:b for k,b in SEQ}; od=[k for k,_ in SEQ]; out['open']=shade(OP[:,kv],od,6,pa,bk.get); out['sun']=shade(SL[:,kv],od,5,pa,bk.get); a,b=B['floor']; out['floorO']=shade(OP[:,a:b],od,7,None,bk.get); out['floorS']=shade(SL[:,a:b],od,6,None,bk.get)
    # what the materials need of each point
    of=lambda n: [q for q in allP if q[0]==n][0][1]; A=lambda n: PART[n]['at'][of(n)]; m=A('muscle'); full=PART['muscle']['at']; cnt=[int(max(6,round(full[full[:,3]==i,4].max()/3.1))) for i in range(len(ALL))]; meta['bundles']=cnt; U16=lambda x: np.clip(np.round(x),0,65535).astype(np.uint16)
    dl=lambda x: zz(np.diff(np.r_[0,x.astype(np.int32)])[None]); out['mS']=dl(U16(m[:,0]*20)); out['mV']=dl(U16(m[:,1]*np.array(cnt)[m[:,3].astype(int)]*256)); out['mT']=np.round(m[:,2]*255).astype(np.uint8); out['mI']=m[:,3].astype(np.uint8)
    wm=weldmap(PART['muscle']['P'][:,of('muscle')]); ws=PART['skin']['weld'][of('skin')]; w=np.r_[wm,wm.max()+1+np.unique(ws,return_inverse=True)[1].ravel()]; first=np.full(w.max()+1,-1)
    for i,x in enumerate(w):
        if first[x]<0: first[x]=i
    out['weld']=zz((np.arange(len(w))-first[w])[None]); s=A('skin'); out['sU']=dl(U16(s[:,0]*30000)); out['sV']=dl(U16(s[:,1]*30000)); out['sF']=np.round(s[:,2]*80).astype(np.uint8); out['sC']=np.clip(np.round(-s[:,3]*2),0,255).astype(np.uint8); out['bI']=A('bone')[:,0].astype(np.uint8)
    al=PART['apple']['V'][of('apple')]; ap_=A('apple'); out['aP']=np.round(al*400).astype(np.int16).T.copy(); out['aK']=(ap_[:,0]>1.5).astype(np.uint8); ne=A('nerve'); out['nD']=U16((ne[:,0]+100)*100); out['nB']=(ne[:,1]+16*ne[:,2]).astype(np.uint8); lc=PART['nerve']['loc'][of('nerve')]; out['nL']=np.round(lc*120).astype(np.int8).T.copy().view(np.uint8); wo=A('stand'); out['wK']=wo[:,0].astype(np.uint8); out['wP']=np.round(wo[:,1:]*40).astype(np.int16).T.copy()
    # the bones' ways: hum, uln, rad (1 to 3; 0: still); the apple's with the hand (4), lying until it is held
    bi=A('bone')[:,0].astype(int); grp=np.concatenate([np.array([1,0,0,2,3]+[0]*len(SPINE))[bi],np.full(len(of('apple')),4),np.zeros(len(of('stand')),int)]); out['gI']=grp.astype(np.uint8); W_=[]
    for k in range(NK):
        row=[]
        for b in ('hum','uln','rad','han'): R,t=rel(max(k,3) if b=='han' else k,b); row+= [*R.ravel(),*t]
        W_.append([round(float(x),7) for x in row])
        q=X[3][nM:]; y=q.copy()
        for g_,o in ((1,0),(2,12),(3,24),(4,36)): i=grp==g_; R=np.array(row[o:o+9]).reshape(3,3); y[i]=q[i]@R.T+row[o+9:o+12]
        print(KN[k],'rigid within %.2f mm'%np.abs(y-X[k][nM:]).max(),end='; ')
    meta['ways']=W_; print()
    meta['nerve']=float(max(d.max() for k,(c,d) in inf.items())); meta['trunk']=[[round(float(x),1) for x in inf['trunk'][1][[0,-1]]],[round(float(x),1) for x in inf['bis1'][1][[0,-1]]],[round(float(x),1) for x in inf['bil2'][1][[0,-1]]]]; meta['floor']=dict(at=tobody(PART['floor']['center']).tolist(),nr=36,ns=64,r=2.2); meta['muscles']=ALL; meta['spine']=list(SPINE)
    meta['place']=dict(front=PLACE['L']['front'],at=PLACE['L']['at']); meta['sc']=SC; bl=[]
    for i in (0,1):
        q=PART['muscle']['at']; o_=q[:,3]==i; sq=np.quantile(q[o_&(q[:,2]<.4),0],(0,.5,1)); bl.append([[tobody(PART['muscle']['P'][k][o_&(np.abs(q[:,0]-x)<5)].mean(0)).round(1).tolist() for x in sq] for k in range(NK)])
    meta['belly']=bl; meta['apple']=[tobody(PART['apple']['P'][k][:1800].mean(0)).round(1).tolist() for k in range(NK)]; return out,meta
if __name__=='__main__':
    PART,inf,_=pickle.load(open(W+'parts2.pkl','rb')); L=np.load(W+'light.npz'); n0=0;B={}
    for n in NAMES: B[n]=(n0,n0+PART[n]['P'].shape[1]); n0=B[n][1]
    out,meta=pack(PART,L['OP'],L['SL'],B,inf); D=W+'raw/'; tot=0; names={}
    for k,a in out.items(): t={'uint8':'u8','uint16':'u16','int16':'s16'}[str(a.dtype)]; a.tofile(D+k+'.'+t); names[k]=t; z=len(gzip.compress(a.tobytes(),9)); tot+=z; print(k,a.size,round(z/1024),'kB',end='; ')
    meta['arrays']=names; meta['images']={'relief':'hand-relief.webp','tone':'hand-tone.webp','wet':'hand-wet.webp'}; json.dump(meta,open(D+'meta.json','w')); print('\ntogether',round(tot/1024),'kB and the pictures')
#@ bust
# The head and the brain of the opening, out of BodyParts3D: the skin's outer wall as a solid, its eyes closed and its features smoothed until it is nobody's, the skull cap off, the cavity open;
# cut away below, where the neck's spine comes out. And the brain's folds above the cut. In mm of the body (BodyParts3D's own axes: x to its left, y to its back, z up)
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lab import *
from scipy import ndimage as nd
from skimage import measure
H=1.25; LO=np.array([-100.,-215.,1378.]); HI=np.array([100.,60.,1660.]); n=np.ceil((HI-LO)/H).astype(int)
def mask(parts):
    g=np.zeros(n,bool)
    for v,f in parts:
        m=trimesh.Trimesh(v,f,process=False); t=m.triangles; t=t[((t>LO-4)&(t<HI+4)).all((1,2))]; a=np.linalg.norm(np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]),axis=1)/2; k=np.maximum(3,np.ceil(a/(H*H)*4)).astype(int); r=np.random.default_rng(3); ix=np.repeat(np.arange(len(t)),k); u=r.random((len(ix),2)); s=u.sum(1)>1; u[s]=1-u[s]; q=t[ix,0]+(t[ix,1]-t[ix,0])*u[:,:1]+(t[ix,2]-t[ix,0])*u[:,1:]; i=np.floor((q-LO)/H).astype(int); i=i[((i>=0)&(i<n)).all(1)]; g[tuple(i.T)]=True
    return g
ball=lambda r: (lambda a: (a**2).sum(0)<=(r/H)**2)(np.indices([2*int(r/H+1)+1]*3)-int(r/H+1))
def dist(m): return (nd.distance_transform_edt(m)-nd.distance_transform_edt(~m)-.0)*H   # (positive inside)
X,Y,Z=[LO[k]+H*(np.arange(n[k])+.5) for k in range(3)]; X,Y,Z=np.meshgrid(X,Y,Z,indexing='ij')
skin=mask([obj('FJ2810')]); wall=nd.binary_dilation(skin,ball(1.3)); lid=wall.copy(); lid[:,:,:2]=True; far=wall|nd.binary_closing(nd.binary_dilation(wall,ball(9)),ball(1.3))&False
# the outside: what the open air reaches when every opening narrower than a finger is shut
shut=dist(~wall)>9; lab,_=nd.label(shut); air=lab==lab[0,0,-1]; air=nd.distance_transform_edt(~air)*H<9.2; solid=~air; solid[:,:,0]=solid[:,:,1]
d=dist(solid); print('solid',solid.sum()*H**3/1e6,'l')
# smoother where a face would be someone's
f=np.clip((-Y-95)/45,0,1)*np.clip((1590-Z)/30,0,1); a=nd.gaussian_filter(nd.gaussian_filter(d,1.5/H),2.4/H); b=nd.gaussian_filter(d,5.5/H); d=a*(1-.75*f)+b*.75*f
BR=[obj('FJ%d'%i) for i in (1732,1733,1744,1745,1787,1788,1791,1792,1797,1798,1800,1801,1833,1834,1835,1836,1837,1838,1839,1840,1746,1747,1789,1790,1793,1794,1758,1806)]
bm=nd.binary_fill_holes(nd.binary_closing(np.pad(mask(BR),12),ball(9)))[12:-12,12:-12,12:-12]; bd=nd.gaussian_filter(dist(bm),2/H)
CUT=lambda y,z: z-(1577+(-y-60)*.10)            # the skull cap's cut: a little higher in front
NECK=lambda y,z: z-(1436+(y+62)*.52)           # below: from under the chin up to the back of the head
cap=-CUT(Y,Z); neck=NECK(Y,Z); smin=lambda a,b,k: (lambda h: b*(1-h)+a*h-k*h*(1-h))(np.clip(.5+.5*(b-a)/k,0,1))
s=smin(d,cap,1.2); s=smin(s,-(bd+3.2),1.5); s=smin(s,neck,5.)
v,F_,_,_=measure.marching_cubes(np.pad(s,1,constant_values=-5).astype(np.float32),0,spacing=(H,H,H)); v=v+LO-H+H*.5; F_=F_[:,::-1]
m=trimesh.Trimesh(v,F_,process=True); m=max(m.split(only_watertight=False),key=lambda q: len(q.faces)); m.fix_normals(); print('bust',m.bounds.round(),len(m.faces),m.is_watertight)
dv=nd.map_coordinates(d,((m.vertices-LO)/H-.5).T,order=1,mode='nearest'); c=-CUT(m.vertices[:,1],m.vertices[:,2]); bone=np.clip((dv-3.4)/1.,0,1)*np.clip((3.0-c)/1.5,0,1)*(1-np.clip((9.5-0*dv-dv)/-1.,0,1))
P=[];Q=[];o=0;own=[]
for i,(v,f) in enumerate(BR):
    k=(CUT(v[f][:,:,1],v[f][:,:,2])>-9).any(1); f=f[k]
    if not len(f): continue
    u,ix=np.unique(f,return_inverse=True); P.append(v[u]); Q.append(ix.reshape(-1,3)+o); own.append(np.full(len(u),i)); o+=len(u)
P=np.vstack(P);Q=np.vstack(Q);own=np.concatenate(own); print('brain',P.min(0).round(),P.max(0).round(),len(Q))
g,_=obj('FJ1800'); knob=g[np.argmin(((g-[37,-68,1622])**2).sum(1))]; print('hand knob',knob)
# the arteries that lie on it
AV=[];AF=[];o=0
for k in ('FJ1664','FJ1665','FJ1666','FJ1667','FJ1668','FJ1670','FJ1673','FJ1681','FJ1697','FJ1698','FJ1716','FJ1722','FJ1724'):
    for e in ('','M'):
        v,f=obj(k+e); f=f[(CUT(v[f][:,:,1],v[f][:,:,2])>-6).any(1)]
        if len(f): u,ix=np.unique(f,return_inverse=True); AV.append(v[u]); AF.append(ix.reshape(-1,3)+o); o+=len(u)
AV=np.vstack(AV);AF=np.vstack(AF); print('arteries',len(AF))
# the light's way: the hand's place in the left motor strip, down between the kernels, the stem, over to the right side where the stem ends, and into the cord (parts2.py, cord: its top is at z 1449)
way=np.array([knob+[-1,0,-3],[32,-72,1600],[24,-79,1577],[18,-84,1557],[12,-89,1539],[6.5,-90,1520],[4.5,-82,1497],[2.0,-73,1479],[-1.5,-67.5,1466],[-2.6,-65.4,1455],[-2.6,-65.2,1440]],float)
from scipy.interpolate import CubicSpline
t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(way,axis=0),axis=1)**.6)]; way=CubicSpline(t,way)(np.linspace(0,t[-1],41))
for k,x in dict(v=m.vertices,bone=bone,bv=P,av=AV,way=way).items(): np.asarray(x,np.float32).tofile(W+'raw/bust-%s.f32'%k)
for k,x in dict(f=m.faces,bf=Q,af=AF).items(): np.asarray(x,np.uint32).tofile(W+'raw/bust-%s.u32'%k)
if __name__=='__main__':
    c=np.array([0,-80,1520.]); L=[(m.vertices,m.faces,(120,112,104)),(P,Q,(220,165,150)),(AV,AF,(200,40,40))]+[(a,b,(220,210,190)) for a,b in (obj(x) for x in ('FJ3161','FJ3164','FJ3167','FJ3170','FJ3172'))]
    sheet([render(L,c+np.array(e)*800,c,fov=24,size=(520,560)) for e in ((0,-1,0),(-1,0,.0),(-.75,-.55,.4),(-.6,.75,.35))],4,os.environ['B2']+'/bust.jpg')
