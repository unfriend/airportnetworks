import math,sys,gzip
import numpy as np
D='./'
def atoms(f):
    r=[]
    for l in open(D+f):
        if l[:6] in('ATOM  ','HETATM') and l[16] in ' A':
            r.append((l[12:16].strip(),l[17:20].strip(),l[21],int(l[22:26]),np.array([float(l[30:38]),float(l[38:46]),float(l[46:54])])))
        if l.startswith('ENDMDL'): break
    return r
A=atoms('1BNA.pdb'); d={(a[2],a[3],a[0]):a[4] for a in A if a[1].startswith('D')}
# axis from C1' midpoints
mid=[];c1=[]
for i in range(1,13):
    p=d[('A',i,"C1'")];q=d[('B',25-i,"C1'")];mid.append((p+q)/2);c1.append(np.linalg.norm(p-q))
print("1BNA C1'-C1' mean %.2f A"%np.mean(c1))
# helical axis: fit by minimising variance of P radii
P=[d[k] for k in d if k[2]=='P']
P=np.array(P)
from itertools import product
best=None
m=np.array(mid);c=m.mean(0);u=np.linalg.svd(m-c)[2][0]
def cost(x):
    v=u+ x[0]*e1+x[1]*e2; v/=np.linalg.norm(v); o=c+x[2]*e1+x[3]*e2
    w=P-o; r=np.linalg.norm(w-np.outer(w@v,v),axis=1); return r.std(),r.mean(),v,o
e1=np.cross(u,[1,0,0]);e1/=np.linalg.norm(e1);e2=np.cross(u,e1)
x=np.zeros(4);s=np.array([.1,.1,1,1.]);cur=cost(x)[0]
for it in range(4000):
    y=x+s*np.random.default_rng(it).normal(size=4);k=cost(y)[0]
    if k<cur:x,cur=y,k
    if it%500==499:s*=.5
sd,rm,v,o=cost(x);print('P radius mean %.2f sd %.2f A'%(rm,sd))
def cyl(p):
    w=p-o;z=w@v;a=w-z*v;return np.linalg.norm(a),math.degrees(math.atan2(a@e2,a@e1)),z
if (d[('A',12,'P')]-d[('A',2,'P')])@v<0: v=-v
e2=np.cross(v,e1); e1=np.cross(e2,v)
for nm in ['P',"C1'","C4'","O3'"]:
    rs=[];of=[];dz=[]
    for i in range(2,12):
        a=cyl(d[('A',i,nm)]);b=cyl(d[('B',25-i,nm)]);rs+= [a[0],b[0]];of.append((b[1]-a[1])%360);dz.append(b[2]-a[2])
    print(nm,'radius %.2f, strand B minus A angle same pair: mean %.0f sd %.0f deg, dz %.2f A'%(np.mean(rs),np.mean(of),np.std(of),np.mean(dz)))
tw=[(cyl(d[('A',i+1,"C1'")])[1]-cyl(d[('A',i,"C1'")])[1])%360 for i in range(1,12)];ri=[(cyl(d[('A',i+1,"C1'")])[2]-cyl(d[('A',i,"C1'")])[2]) for i in range(1,12)]
print('twist mean %.1f, rise %.2f'%(np.mean(tw),np.mean(ri)))
print('max atom radius %.1f'%max(cyl(a[4])[0] for a in A if a[1].startswith('D')))
# base extents: ring slab
for nm,res in (('purine',('DA','DG')),('pyrimidine',('DC','DT'))):
    L=[]
    for ch,rn in {(a[2],a[3]) for a in A if a[1] in res}:
        pts=np.array([a[4] for a in A if a[2]==ch and a[3]==rn and "'" not in a[0] and 'P' not in a[0]])
        q=pts-pts.mean(0);w=np.linalg.svd(q)[2];L.append(np.ptp(q@w.T,axis=0))
    print(nm,'atom-centre extents (long, wide, thick) A',np.round(np.mean(L,0),1))
# nucleosome
B=atoms('1KX5.pdb');dna=[a for a in B if a[1] in('DA','DC','DG','DT')];
c1={(a[2],a[3]):a[4] for a in dna if a[0]=="C1'"};I=sorted(k[1] for k in c1 if k[0]=='I');print('1KX5 DNA I',I[0],I[-1],len(I))
ax=[(c1[('I',i)]+c1[('J',-i)])/2 for i in I if ('J',-i) in c1];ax=np.array(ax);print('pairs',len(ax))
c=ax.mean(0);w,V=np.linalg.eigh(np.cov((ax-c).T));n=V[:,0]
def cost2(x):
    v=n+x[0]*V[:,1]+x[1]*V[:,2];v/=np.linalg.norm(v);o=c+x[2]*V[:,1]+x[3]*V[:,2];q=ax-o;r=np.linalg.norm(q-np.outer(q@v,v),axis=1);return r.std(),r.mean(),v,o
x=np.zeros(4);s=np.array([.05,.05,2,2.]);cur=cost2(x)[0]
for it in range(5000):
    y=x+s*np.random.default_rng(it).normal(size=4);k=cost2(y)[0]
    if k<cur:x,cur=y,k
    if it%500==499:s*=.6
sd,rm,v,o=cost2(x);f1=V[:,1]-(V[:,1]@v)*v;f1/=np.linalg.norm(f1);f2=np.cross(v,f1)
q=ax-o;an=np.unwrap(np.arctan2(q@f2,q@f1));z=q@v
print('superhelix radius %.1f A sd %.1f, turns %.2f, z drift %.1f A, pitch %.1f, handed %s'%(rm,sd,abs(an[-1]-an[0])/2/math.pi,z[-1]-z[0],abs((z[-1]-z[0])/((an[-1]-an[0])/2/math.pi)),'left' if (an[-1]-an[0])*(z[-1]-z[0])<0 else 'right'))
al=np.array([a[4] for a in dna]);print('DNA outer radius %.1f, height %.1f'%(max(np.linalg.norm(((p-o)-((p-o)@v)*v)) for p in al),np.ptp((al-o)@v)))
pr=[a for a in B if a[2] in 'ABCDEFGH' and a[0]=='CA'];
R=np.array([np.linalg.norm((a[4]-o)-((a[4]-o)@v)*v) for a in pr]);H=np.array([(a[4]-o)@v for a in pr]);print('CA',len(pr),'beyond DNA outer radius:',int((R>52).sum()),'max',R.max().round(1))
print('protein atoms',sum(1 for a in B if a[2] in 'ABCDEFGH' and a[1]!='HOH'),'DNA atoms',len(dna))
u_=[np.array(ax[1]-ax[0]),np.array(ax[-1]-ax[-2])];print('end separation %.1f A, angle between out-going ends %.0f'%(np.linalg.norm(ax[-1]-ax[0]),math.degrees(math.acos((-(ax[3]-ax[0])@(ax[-1]-ax[-4]))/np.linalg.norm(ax[3]-ax[0])/np.linalg.norm(ax[-1]-ax[-4])))))
print('----')
for h in (73,67,64,60):
    k=[j for j in range(len(ax)) if abs(j-73)<=h];print(2*h+1,'letters: turns %.2f'%(abs(an[k[-1]]-an[k[0]])/2/math.pi), 'radius at end %.1f'%np.hypot(q[k[0]]@f1,q[k[0]]@f2))
# local frame: x radial at entry (outwards), z axis
r0=q[0]-(q[0]@v)*v;r0/=np.linalg.norm(r0);t0=np.cross(v,r0)
tan=lambda i,j:(lambda w:w/np.linalg.norm(w))(ax[j]-ax[i])
for nm,p,t in (('entry',q[0],tan(0,8)),('exit',q[-1],tan(-9,-1))):
    print(nm,'pos (radial, tangential, axial) A',np.round([p@r0,p@t0,p@v],1),'dir',np.round([t@r0,t@t0,t@v],2))
# dna per histone chain colours, tails length out of DNA
for ch in 'ABCDEFGH':
    cs=[a for a in pr if a[2]==ch];rr=[np.linalg.norm((a[4]-o)-((a[4]-o)@v)*v) for a in cs];hh=[abs((a[4]-o)@v) for a in cs]
    out=[a[3] for a,r_,h_ in zip(cs,rr,hh) if r_>50 or h_>32];print(ch,len(cs),'residues outside the disc:',len(out),out[:3],'..',out[-3:])
