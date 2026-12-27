import os,urllib.request,sys,concurrent.futures as cf
R='https://raw.githubusercontent.com/makehumancommunity/makehuman/master/makehuman/data/'
T=sys.argv[1].rstrip('/')+'/makehuman-master/makehuman/data/'   # python3 makehuman-get.py <folder>: that folder is HALL_SRC
L=['3dobjs/base.obj']
for sx in('female','male'):
    for r in('african','asian','caucasian'):L.append(f'targets/macrodetails/{r}-{sx}-young.target');L.append(f'targets/macrodetails/{r}-{sx}-old.target')
    for ag in('young','old'):
        for mu in('averagemuscle','maxmuscle'):
            for we in('averageweight','maxweight','minweight'):
                n=f'{sx}-{ag}-{mu}-{we}';L+= [f'targets/macrodetails/universal-{n}.target',f'targets/macrodetails/height/{n}-maxheight.target',f'targets/macrodetails/height/{n}-minheight.target',f'targets/macrodetails/proportions/{n}-idealproportions.target',f'targets/macrodetails/proportions/{n}-uncommonproportions.target']
def g(p):
    q=T+p
    if os.path.exists(q):return p,'have'
    os.makedirs(os.path.dirname(q),exist_ok=True)
    try:
        b=urllib.request.urlopen(R+p,timeout=25).read();open(q,'wb').write(b);return p,len(b)
    except Exception as e:return p,'ERR '+str(e)[:60]
with cf.ThreadPoolExecutor(12) as x:
    for p,r in x.map(g,L):
        if not isinstance(r,int) or 'base' in p:print(p,r)
print(len(L))
