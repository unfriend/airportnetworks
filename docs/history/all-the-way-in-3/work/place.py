exec(open('geom.py').read().split("print('----')")[0].replace('print(','(lambda *a,**k:None)('))
import numpy as np,math
r=.34;Rc=60
def bare(s): a=s*r/Rc; return np.array([Rc*math.sin(a),-Rc*(1-math.cos(a)),0]),np.array([math.cos(a),-math.sin(a),0])
X=q/10. # nm, about superhelix centre axis o; local
C0=(X.mean(0))
tn=lambda i,j:(lambda w:w/np.linalg.norm(w))(X[j]-X[i])
def frame(t,d): d=d-(d@t)*t; d/=np.linalg.norm(d); return np.stack([t,d,np.cross(t,d)],1)
cen=o*0+ (q.mean(0)@v)*v/10
def place(E,T,dn):
    t0=tn(0,5); L=frame(t0,cen-X[0]); W=frame(T,dn); R=W@L.T
    return R,E-R@X[0]
seat=lambda u:np.array([0,.7/.36*u,1.2/.36*u])
U=10**-8.4/2*1e9
barepts=np.array([bare(s)[0] for s in range(-119,50)])
for deg in (-30,-60,-75,-90,-110,-130,110,130,160,180):
    a=math.radians(deg);dn=np.array([0,-math.cos(a),math.sin(a)]);out=[]
    for nm,s,sg in (('N1',50,1),('N0',-120,-1)):
        E,T=bare(s);R,t=place(E,T*sg,dn);Y=X@R.T+t;c=R@cen+t;A=R@v
        ex=Y[-1];d=Y[-1]-Y[-6];d/=np.linalg.norm(d);line=np.array([ex+d*k*.34 for k in range(0,61)])
        db=min(np.linalg.norm(line[:,None]-barepts[None],axis=2).min(1)); foc=np.linalg.norm(line,axis=1).min()
        out.append(f"{nm} C {np.round(c,1)} axis {np.round(A,2)} exit {np.round(ex,1)} dir {np.round(d,2)} exit-to-bare {db:.1f} nm, to focus {foc:.1f}, seat gap last frame {(np.linalg.norm(line-seat(U),axis=1).min()-1)/U*.36:.2f} m core {(np.linalg.norm(c-seat(U))-5.6)/U*.36:.2f}")
    print(deg,' | '.join(out))
