# the giver's ground.bin with fewer triangles: the points that matter least go, round after round, and the rest are joined anew
# usage: python3 packages/future/src/models/planet-mesh.py packages/future/data/planet/ground.bin 60000   (needs numpy and scipy)
import os, sys, time, gzip
import numpy as np
from scipy.spatial import ConvexHull
SRC=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../airports3d/data/ground.bin'); OUT=sys.argv[1]; TRI=int(sys.argv[2]); T0=time.time()
b=open(SRC,'rb').read(); n,m=np.frombuffer(b,'<u4',2); r=np.frombuffer(b,'<u2',n*3,8).reshape(-1,3); a=r[:,:2].view('<i2')/32767; h=r[:,2]/65535*.06
x,z=a[:,0].copy(),a[:,1].copy(); y=1-abs(x)-abs(z); s=lambda v: np.where(v<0,-1,1); q=y<0; x[q],z[q]=((1-abs(z))*s(x))[q],((1-abs(x))*s(z))[q]
P=np.stack([x,y,z],-1); P/=np.linalg.norm(P,axis=1,keepdims=True)
t0=np.frombuffer(b,'<u2',m*3,8+n*6+(2 if n%2 else 0)).reshape(-1,3)
print('from',n,m,'sea points',int((h==0).sum()))
def tris(P):
    t=ConvexHull(P).simplices; a,b,c=P[t[:,0]],P[t[:,1]],P[t[:,2]]; f=np.einsum('ij,ij->i',np.cross(b-a,c-a),a+b+c)<0; t[f]=t[f][:,[0,2,1]]; return t
keep=np.arange(n); goal=TRI//2+2; k=0
while len(keep)>goal:
    p,hh=P[keep],h[keep]; t=tris(p); N=len(p)
    e=np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]); i,j=e[:,0],e[:,1]      # every edge once each way round
    # what stands there if the point goes: the plane that fits its ring best (tangent plane), weighted
    ex=np.stack([p[:,2],0*p[:,0],-p[:,0]],-1); ex/=np.maximum(np.linalg.norm(ex,axis=1,keepdims=True),1e-9); ny=np.cross(p,ex)
    d=p[j]-p[i]; u=np.einsum('ij,ij->i',d,ex[i]); v=np.einsum('ij,ij->i',d,ny[i]); w=1/(u*u+v*v+1e-12); w/=np.bincount(i,w,N)[i]; L=np.sqrt(u*u+v*v)
    M=np.zeros((N,3,3)); R=np.zeros((N,3)); c=np.stack([np.ones_like(u),u/L.mean(),v/L.mean()],-1)
    for A in range(3):
        R[:,A]=np.bincount(i,w*c[:,A]*hh[j],N)
        for B in range(3): M[:,A,B]=np.bincount(i,w*c[:,A]*c[:,B],N)
    M+=np.eye(3)*1e-5; f=np.linalg.solve(M,R[...,None])[:,0,0]
    err=np.abs(f-hh)+np.bincount(i,w*L*L,N)*.5*.5      # (and the globe's own curve, half as dear: the sea may be a little coarser, not much)
    o=np.argsort(err); dead=np.zeros(N,bool); lock=np.zeros(N,bool); st=np.argsort(i); ii=i[st]; jj=j[st]; at=np.searchsorted(ii,np.arange(N+1)); left=min(N-goal,N//12); 
    for g in o[:N//3]:
        if left<=0: break
        if lock[g]: continue
        dead[g]=True; lock[jj[at[g]:at[g+1]]]=True; left-=1; worst=err[g]
    keep=keep[~dead]; k+=1; print(f'{time.time()-T0:5.1f}s round',k,len(keep),'dearest gone',round(float(worst),6),flush=True)
p,hp=P[keep],h[keep]; t=tris(p)
# order: neighbours near each other in the file, for the graphics card's cache (as bake_mesh.py)
key=np.zeros(len(p),'i8'); g=((p+1)/2*1023).astype('i8')
for bb in range(10):
    for c in range(3): key|=((g[:,c]>>bb)&1)<<(3*bb+c)
o=np.argsort(key); inv=np.empty(len(p),'i8'); inv[o]=np.arange(len(p)); p=p[o]; hp=hp[o]; kk=keep[o]; t=inv[t]
mm=t.argmin(1); t=np.stack([t[np.arange(len(t)),(mm+q)%3] for q in range(3)],-1); t=t[np.lexsort((t[:,2],t[:,1],t[:,0]))]
rec=r[kk]; raw=np.array([len(p),len(t)],'<u4').tobytes()+rec.tobytes()+(b'\0\0' if len(p)%2 else b'')+t.astype('<u2').tobytes()
z=gzip.compress(raw,9,mtime=0); open(OUT,'wb').write(z); print('points',len(p),'triangles',len(t),'raw',len(raw),'zipped',len(z),'edge most',np.degrees(np.linalg.norm(p[t[:,0]]-p[t[:,1]],axis=1).max()).round(2),'deg')
