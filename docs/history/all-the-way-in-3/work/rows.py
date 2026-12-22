import numpy as np
F=dict(wet=225,gloss=165,dry=130,ground=110,leaf=105,water=160,glass=105,lacq=185,haze=45,cap=45)
W,G,D,R,L,Q,X,H,C=F['wet'],F['gloss'],F['dry'],F['ground'],F['leaf'],F['lacq'],F['glass'],F['haze'],F['cap']
rows=[('16 Earth',52,9,.8,.15,.45*G+.12*X),
('24 river',112,11,1.1,0,.62*1.1*R+.06*1.3*L+.05*160+.35*H),
('49 city',142,18,1.3,0,.55*1.15*R+.30*1.25*D+.15*H),
('56 city to park *',150,22,1.4,0,.50*1.15*R+.28*1.25*D+.18*1.3*L+.1*H),
('62 park',146,21,1.4,0,.60*1.1*R+.32*1.5*L+.1*H),
('72 meadow',122,22,1.4,0,.55*1.1*R+.16*1.6*L+.12*1.5*L+.05*D+.15*H),
('82 person',128,20,1.5,0,.07*1.2*W+.14*1.1*D+.15*1.4*L+.5*1.1*R+.1*H),
('90 glass',123,21,1.6,.6,.32*1.3*W+.16*1.1*D+.4*1.1*R),
('93 window opens *',140,24,1.6,.4,.36*1.35*W+.18*1.1*D+.35*1.1*R),
('96 window',95,15,1.5,0,.40*1.3*W+.2*1.1*D+.35*1.1*R),
('103 cliff',56,10,1.4,0,.70*1.25*W+.2*H),
('112 dome',44,8,1.3,0,.55*1.1*W+.25*1.2*W+.2*H),
('121 honeycomb *',58,8,1.3,0,.45*1.1*W+.30*R+.15*W+.2*H),
('134 lobules',60,9,1.3,0,.63*1.15*W+.25*R+.1*H),
('142 cells *',105,13,1.5,0,.63*1.25*W+.25*R+.05*1.5*W+.1*H),
('153 one cell',100,13,1.5,0,.62*1.25*W+.25*R+.08*1.5*W+.1*H),
('163 inside *',134,21,2.0,0,.50*R+.40*1.4*(W+C)+.25*1.2*W),
('173 crowded',146,21,2.0,0,.35*R+.33*1.4*(W+C)+.18*1.3*(W+C)+.13*1.2*(Q+C)),
('181 dome opens *',152,23,2.0,0,.30*R+.30*1.4*(W+C)+.15*1.3*(W+C)+.15*1.3*(Q+C)+.22*1.3*(G+C)),
('193 clouds',120,18,1.8,0,.35*R+.45*1.4*(G+C)+.14*1.3*(Q+C)+.12*1.3*(W+C)),
('208 beads *',120,15,1.6,0,.35*1.4*(Q+C)+.10*(G+C)+.10*1.3*(Q+C)+.5*H),
('223 bare thread',128,11,1.4,0,.35*1.4*Q+.08*Q+.6*H),
('230 thread to helix *',139,12,1.3,0,.35*1.3*Q+.10*1.3*Q+.6*H),
('255 letters',70,8,1.0,0,.30*1.2*Q+.05*Q+.7*H)]
for n,t,d,l,g,o in rows:
    ms=.26*l+.0095*o+.3*t/100+.6*g
    print(f'{n:22} {t}k {d} ops {o:.0f} layers {l} glass {g} ms {ms:.1f}')
# the well over our cell: how much of its bottom the seat sees over the near wall
print('well: Z, unit um, depth in units, cell across z in units, share of the bottom in sight')
for Z in (-4.07,-4.15,-4.25,-4.35,-4.45,-4.5,-4.6,-4.7,-4.8,-4.9,-4.95):
    u=10**Z/2*1e6;d=max(0,.4*u-2.27)/u;w=28.1/u;el=(.7/.36-.4)/(1.2/.36);print(Z,round(u,1),round(d,2),round(w,2),round(1-d/el/w,2))
tz=[(-4.63,163),(-4.78,167),(-4.90,170),(-5.02,173),(-5.18,177),(-5.355,181),(-5.45,183),(-5.64,187),(-5.88,192)]
def sec(Z): z,t=zip(*tz);return np.interp(-Z,[-a for a in z],t)
for n,y,D in (('bean',1.7,.8),('long',1.0,.7),('short',.4,.75)):
    print(n,[(q,round(float(sec(np.log10(2e-6*yy/.4))),0)) for q,yy in (('cut',y+D/2),('half',y),('gone',max(y-D/2,.05)))])
tex=dict(E0=11.2,E1_E4=4*5.59,C1C2P1=3*5.59,P2=1.4,grain=2.8+.35,person=2*1.4,lobule=2*5.59+1.4,cells=2.8,cell=5.59+1.4,nucleus=2.8,chromatin=2.8)
print('textures',{k:round(v,1) for k,v in tex.items()},round(sum(tex.values()),1))
dat=dict(earth=4.3,city=2.4,park=1.5,person=1.6,organs=1.2,tissue=2.4,cells=.7,cell=1.4,nucleus=1.4,dna=1.1);lim=dict(earth=5.7,city=3.2,park=2.0,person=2.1,organs=1.6,tissue=3.2,cells=.9,cell=1.9,nucleus=1.9,dna=1.5)
print('data',round(sum(dat.values()),1),round(sum(lim.values()),1))
print('parallax: one pixel of disparity at 1.39 m',1.39**2*np.radians(1/25)/.063*1000,'mm; at .56',.56**2*np.radians(1/25)/.063*1000)
print('our own cell cut low with its lid: share in sight over the next plate, 10 um of open channel between')
for Z in (-4.07,-4.15,-4.25,-4.35,-4.45,-4.5):
    u=10**Z/2*1e6;d=max(0,.4*u-2.27)/u;w=28.1/u;el=(.7/.36-.4)/(1.2/.36);print(Z,round(min(1,1-(d/el-10/u)/w),2))
