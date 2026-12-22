import numpy as np,math,sys
rg=np.random.default_rng(5)
F=np.array([.2304,.6184,0])*12.5;B=np.array([12.5,12.5,14.07]);nc=np.array([0,.42*12.5,0])
kinds=[(1.1,.75,.30),(1.8,.80,.45),(2.5,.70,.25)]
vol=lambda L,D:math.pi*D*D/4*(L-D)+math.pi*D**3/6
print('volumes',[round(vol(L,D),3) for L,D,_ in kinds],'mean',round(sum(vol(L,D)*p for L,D,p in kinds),3))
y0,y1=F[1]-4.2,min(12.5,F[1]+3.4)
def segd(p1,q1,P2,Q2):
    d1=q1-p1;d2=Q2-P2;r=p1-P2;a=d1@d1;e=(d2*d2).sum(1);f=(d2*r).sum(1);c=r@d1;b=d2@d1;den=np.maximum(a*e-b*b,1e-9)
    s=np.clip((b*f-c*e)/den,0,1);t=(b*s+f)/e;t0=np.clip(t,0,1);s=np.where(t!=t0,np.clip((t0*b-c)/a,0,1),s);return np.linalg.norm(p1+np.outer(s,d1)-(P2+t0[:,None]*d2),axis=1)
box=(2*B[0])*(y1-y0)*(2*B[2])
# nucleus' part of that slice
ys=np.linspace(y0,y1,2000);nuc=np.trapezoid(math.pi*np.clip(16-(ys-nc[1])**2,0,None),ys)
target=float(sys.argv[1]);P=np.zeros((0,3));Q=np.zeros((0,3));R=np.zeros(0);LL=[];V=0;tries=0
while V<target*box and tries<900000:
    tries+=1;L,D,_=kinds[rg.choice(3,p=[k[2] for k in kinds])];h=(L-D)/2
    c=np.array([rg.uniform(-B[0]+.5,B[0]-.5),rg.uniform(y0,y1),rg.uniform(-B[2]+.5,B[2]-.5)]);u=rg.normal(size=3);u[1]*=.45;u/=np.linalg.norm(u);a,b=c-u*h,c+u*h
    if (np.abs(np.array([a,b]))>B-.5).any(): continue
    if min(np.linalg.norm(c+u*k-nc) for k in (-h,0,h))<4+D/2+.1: continue
    if len(R) and (segd(a,b,P,Q)<R+D/2+.02).any(): continue
    P=np.vstack([P,a]);Q=np.vstack([Q,b]);R=np.append(R,D/2);LL.append(L);V+=vol(L,D)
print('box %.0f um3, nucleus in it %.0f'%(box,nuc),'loaves',len(R),'tries',tries,'share of the box %.3f, of what the nucleus leaves %.3f'%(V/box,V/(box-nuc)),'for the whole cell at this share: %d'%(V/box*2*B[0]*2*B[1]*2*B[2]/ (V/len(R))))
lo=np.minimum(P[:,1],Q[:,1])-R-F[1];hi=np.maximum(P[:,1],Q[:,1])+R-F[1];mid=(P+Q)/2-F;LL=np.array(LL)

def to(Z):
    R=[(-4.0,14),(-5.0,14),(-5.6,9.5),(-6.0,11),(-7.3,14)]
    for (a,x),(b,y) in zip(R,R[1:]):
        if Z>=b:
            q=(a-Z)/(a-b);q=q*q*(3-2*q);return x*(y/x)**q
nr=np.hypot(mid[:,0]+F[0]-0,mid[:,2])   # from the nucleus' axis
yn=mid[:,1]+F[1]-nc[1]
gap=np.sqrt(nr**2+yn**2)-4
keepER=~((gap<1.9)&((np.degrees(np.arctan2(-mid[:,2],mid[:,0]+F[0]))>-15)|(np.degrees(np.arctan2(-mid[:,2],mid[:,0]+F[0]))<-170)))
for t,Z in [(157,-4.33),(160,-4.50),(163,-4.63),(167,-4.78),(170,-4.90),(173,-5.02),(177,-5.18),(181,-5.355),(183,-5.45),(185,-5.55),(187,-5.64),(189,-5.74),(192,-5.88)]:
    u=10**Z/2*1e6;cut=min(2.27,.4*u);depth=min(1.6,1.1*u);fl=cut-depth
    ins=(lo<cut)&(hi>fl+.1)&(np.hypot(mid[:,0],mid[:,2])<to(Z)*u)&keepER;top=ins&(hi>cut)
    d=np.linalg.norm(mid/u-np.array([0,.7/.36,1.2/.36]),axis=1)*.36
    px=2*np.degrees(np.arctan(LL/u*.36/2/d))*25
    p=np.sort(px[ins])[::-1];n=len(p);tri=0
    lim=[(4,3600,220),(24,700,130),(130,180,60)];k=0;out=[]
    for m,tr,mn in lim:
        j=0
        while k<n and j<m and p[k]>=mn: k+=1;j+=1
        tri+=j*tr;out.append(j)
    r=n-k;tri+=r*72;out.append(r)
    print(t,'u %.2f cut %+.2f floor %+.2f'%(u,cut,fl),'in slab',n,'cut open',top.sum(),'levels',out,'tris %.0fk'%(tri/1e3),'px of the largest at the base level %.0f'%(p[k] if k<n else 0))
