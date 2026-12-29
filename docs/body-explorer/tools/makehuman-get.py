import os,urllib.request,sys,concurrent.futures as cf
R='https://raw.githubusercontent.com/makehumancommunity/makehuman/master/makehuman/data/'
T=sys.argv[1].rstrip('/')+'/makehuman-master/makehuman/data/'   # python3 makehuman-get.py <folder>: that folder is HALL_SRC
L=['3dobjs/base.obj','rigs/default.mhskel','rigs/default_weights.mhw']   # (the bones and what hangs on each: hall_mh.py's rig)
for sx in('female','male'):
    for r in('african','asian','caucasian'):L.append(f'targets/macrodetails/{r}-{sx}-young.target');L.append(f'targets/macrodetails/{r}-{sx}-old.target')
    for ag in('young','old'):
        for mu in('averagemuscle','maxmuscle'):
            for we in('averageweight','maxweight','minweight'):
                n=f'{sx}-{ag}-{mu}-{we}';L+= [f'targets/macrodetails/universal-{n}.target',f'targets/macrodetails/height/{n}-maxheight.target',f'targets/macrodetails/height/{n}-minheight.target',f'targets/macrodetails/proportions/{n}-idealproportions.target',f'targets/macrodetails/proportions/{n}-uncommonproportions.target']
# every shape the figures' own code names ('measure/measure-shoulder-dist-decr', 'eyes/*-eye-bag-incr': both sides), read from that code, so that this list cannot fall behind it
import re,glob
H=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../packages/')
for f in glob.glob(H+'inside/src/models/shell*.py')+[H+'infection/src/models/hall_mh.py']:
    for n in re.findall(r"'((?:eye|mouth|nose|eyebrows|neutral|jaw|cheek|lip)[a-z]*-[a-z-]+)'",open(f).read()):   # (a mood's units, named without their folder: hall_mh.py's express)
        for r in ('african','asian','caucasian'):
            if f'targets/expression/units/{r}/{n}.target' not in L:L.append(f'targets/expression/units/{r}/{n}.target')
    for n in re.findall(r"'([a-z]+/[a-z0-9*][\w*/.-]*)'",open(f).read()):
        if n.startswith('rigs/'):continue
        for q in ([n.replace('*','l'),n.replace('*','r')] if '*' in n else [n]):
            if 'targets/'+q+'.target' not in L:L.append('targets/'+q+'.target')
def g(p):
    q=T+p
    if os.path.exists(q):return p,'have'
    os.makedirs(os.path.dirname(q),exist_ok=True)
    try:
        b=urllib.request.urlopen(R+p,timeout=25).read();open(q,'wb').write(b);return p,len(b)
    except Exception as e:return p,'ERR '+str(e)[:60]
with cf.ThreadPoolExecutor(12) as x:
    for p,r in x.map(g,L):
        if str(r).startswith('ERR'):print(p,r)
print(len(L))
