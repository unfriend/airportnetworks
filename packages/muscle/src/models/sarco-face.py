# The cut end of a real muscle fibre out of an electron micrograph: the outline of every myofibril, mitochondrion and of the nucleus (cells.json), and the picture tinted by what lies where (face.webp):
# what src/models/sarco.mjs starts from. The picture: OpenOrganelle jrc_mus-skel-muscle-1 (mouse skeletal muscle, FIB-SEM; HHMI Janelia; CC BY 4.0), slices 635 to 637 at 16 nm a pixel, a corner of 1120 x 1120.
#   MUSCLE_SRC=<downloads> node packages/muscle/src/models/sarco.mjs --fetch      fetches the three slices into <downloads>/sarco/
#   python3 -I packages/muscle/src/models/sarco-face.py <downloads>/sarco         (numpy, scipy, scikit-image, pillow; half a minute)
import sys, json, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ni
from skimage import measure, morphology as mo, segmentation as sg
src = out = sys.argv[1]
# three slices, 16 nm apart, taken together; the microscope's stripes and its slow shading taken out
a=np.mean([np.fromfile(f'{src}/s1_{z}.raw',np.uint8).reshape(1120,1120).astype(np.float32) for z in (635,636,637)],0); N=1120
col=np.median(a[150:900],0); a=a-(col-ni.gaussian_filter1d(col,25))[None,:]
small=a[::8,::8]; bg=ni.zoom(ni.gaussian_filter(ni.percentile_filter(small,50,size=25),4),8,order=1)[:N,:N]
CX,CY,PX=565,570,.016
# the fibre's outline: the real border right and below (picked by hand on the picture), a rounded one where the real fibre goes on
pick=[(1075,300),(1072,420),(1066,560),(1056,680),(1048,800),(1040,880),(1016,960),(985,1010),(920,1042),(850,1064),(780,1082),(700,1092),(600,1093),(480,1092),(400,1082),(330,1066)]
ang=[];rad=[]
for x,y in pick: ang.append(np.arctan2(y-CY,x-CX)); rad.append(np.hypot(x-CX,y-CY))
for t,r in [(2.45,530),(2.75,512),(3.14,508),(3.5,498),(3.9,512),(4.3,505),(4.71,498),(5.1,512),(5.45,522)]: ang.append(t if t<np.pi else t-2*np.pi); rad.append(r)
o=np.argsort(ang); ang=np.array(ang)[o]; rad=np.array(rad)[o]
TH=np.linspace(-np.pi,np.pi,721)[:-1]; RHO=np.interp(TH,np.r_[ang[-3:]-2*np.pi,ang,ang[:3]+2*np.pi],np.r_[rad[-3:],rad,rad[:3]]); RHO=ni.gaussian_filter1d(RHO,8,mode='wrap')
yy,xx=np.mgrid[0:N,0:N]; pol=np.arctan2(yy-CY,xx-CX); dist=np.hypot(xx-CX,yy-CY); lim=np.interp(pol,TH,RHO,period=2*np.pi); inside=dist<lim-9
# the nucleus, its outline picked by hand
nuc_p=[(713,988),(735,966),(772,948),(797,915),(850,890),(905,858),(955,828),(1003,818),(1006,850),(990,900),(972,950),(955,995),(905,1002),(850,1022),(800,1034),(745,1018)]
im=Image.new('L',(N,N)); ImageDraw.Draw(im).polygon(nuc_p,fill=255); nuc=ni.gaussian_filter(np.array(im)/255.,4)>.5
# what is dark is a mitochondrion; pale seams part the myofibrils
g=ni.gaussian_filter(a,1.2)-bg
dark=ni.gaussian_filter(a,2.2)-bg<-15.5; dark&=~ni.binary_dilation(nuc,iterations=6)
dark=mo.opening(dark,mo.disk(4)); dark=ni.binary_fill_holes(mo.closing(dark,mo.disk(3))); dl=measure.label(dark); keep=np.bincount(dl.ravel())>330; keep[0]=False; dark=keep[dl]
hat=mo.white_tophat(np.clip(g-4,0,None),mo.disk(7)); seam=ni.gaussian_filter(np.clip(hat-7,0,30),2.4)
std=np.sqrt(np.clip(ni.gaussian_filter(g*g,4)-ni.gaussian_filter(g,4)**2,0,None))
s=seam/seam.max()*1.4+np.clip(std-5,0,20)/20; s[ni.binary_dilation(dark,iterations=2)]=1; s[ni.binary_dilation(nuc,iterations=5)]=1; s[~inside]=1; s=ni.gaussian_filter(s,2)
D=ni.gaussian_filter(ni.distance_transform_edt(s<.17),3); mk=measure.label(mo.h_maxima(D,2.4)); lab=sg.watershed(s*60-D,mk)
block=ni.binary_dilation(dark,iterations=3)|ni.binary_dilation(nuc,iterations=5)|~inside
def poly(mask,blur,tol,least=6):
  m=ni.gaussian_filter(np.pad(mask.astype(np.float32),2),blur); c=measure.find_contours(m,.5)
  if not c: return None
  c=max(c,key=len)-2; p=measure.approximate_polygon(c,tol)[:-1]
  return p if len(p)>=least else None
um=lambda p:[[round(float((y-CY)*PX),3),round(float((x-CX)*PX),3)] for y,x in p]   # [y, z]: the picture turned half round, seen from the fibre's end (+x)
cells=[]; cls=np.zeros((N,N),np.uint8)
for r in measure.regionprops(lab):
  sl=tuple(slice(max(0,q.start-8),min(N,q.stop+8)) for q in r.slice); m=(lab[sl]==r.label)&~block[sl]; m=mo.opening(m,mo.disk(4)); l=measure.label(m)
  if l.max()==0: continue
  n=np.bincount(l.ravel()); n[0]=0; m=l==n.argmax(); A=n.max()*PX*PX
  if A<.13: continue
  m=mo.erosion(m,mo.disk(1.5)); p=poly(m,3.2,.9)
  if p is None: continue
  p=p+[sl[0].start,sl[1].start]; cells.append(dict(p=um(p),a=round(float(A),3))); cls[sl][m]=1
# (looked through one by one on the picture: these the watershed took for myofibrils are mitochondria; 64 is the strand that comes out, put first; 233 and 223 are scraps)
WRONG=[123,140,158,188,204,208,218,225,227,228,230,235,236,238,239,240,241,242,243,244,245]
mito=[dict(p=cells[i]['p'],a=cells[i]['a']) for i in WRONG]
for i in WRONG:
  q=[(z/PX+CX,y/PX+CY) for y,z in cells[i]['p']]; im=Image.fromarray(cls); ImageDraw.Draw(im).polygon(q,fill=2); cls=np.array(im)
strand=cells[64]; cells=[c for i,c in enumerate(cells) if i not in WRONG and i not in (64,233,223)]; cells.insert(0,strand)
dl=measure.label(dark&inside)
for r in measure.regionprops(dl):
  if r.area<300: continue
  sl=tuple(slice(max(0,q.start-8),min(N,q.stop+8)) for q in r.slice); m=dl[sl]==r.label; p=poly(m,2.4,.8)
  if p is None: continue
  mito.append(dict(p=um(p+[sl[0].start,sl[1].start]),a=round(float(r.area*PX*PX),3))); cls[sl][m]=2
cls[nuc]=3
# from +y: angle about the axis in (y, z)
A2=np.linspace(0,2*np.pi,97)[:-1]; outl=[round(float(np.interp(np.arctan2(np.cos(t),np.sin(t)),TH,RHO,period=2*np.pi)*PX),4) for t in A2]   # rho(angle from +y towards +z)
json.dump(dict(px=PX,cx=CX,cy=CY,outline=outl,cells=cells,mito=mito,nucleus=um(np.array([(y,x) for x,y in nuc_p]))),open(out+'/cells.json','w'),separators=(',',':'))
# the picture itself, tinted by what lies there (square-root colour)
t=np.clip((a-bg+38)/76,0,1); t=ni.gaussian_filter(t,.7)
L=lambda h: np.array([(lambda v:(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4))(int(h[i:i+2],16)/255) for i in (1,3,5)])
def ramp(h0,h1,g=1.): return L(h0)[None,None,:]*(1-t[...,None]**g)+L(h1)[None,None,:]*t[...,None]**g
soft=lambda m: ni.gaussian_filter(m.astype(np.float32),1.1)[...,None]
P=ramp('#1d0a0d','#d9c0b4',1.35); M=ramp('#4b1613','#a94f3f'); m1=soft(cls==1); P=P*(1-m1)+M*m1; m2=soft(cls==2); P=P*(1-m2)+ramp('#1f1018','#7d5463')*m2; m3=soft(cls==3); P=P*(1-m3)+ramp('#1c1226','#b49bb8')*m3
Image.fromarray((np.sqrt(np.clip(P,0,1))*255+.5).astype(np.uint8)).resize((1024,1024),Image.LANCZOS).save(out+'/face.webp',quality=80,method=6)
print(len(cells),'myofibrils',round(sum(c['a'] for c in cells),1),'um2; mean',round(np.mean([c['a'] for c in cells]),2),'; ',len(mito),'mitochondria')
