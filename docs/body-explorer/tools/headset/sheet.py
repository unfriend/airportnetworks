import sys
from PIL import Image
d,out,n=sys.argv[1],sys.argv[2],int(sys.argv[3]); w=int(sys.argv[4]) if len(sys.argv)>4 else 616
rows=(n+2)//3; o=Image.new('RGB',(3*(w+4),rows*(w+34)),'#222')
for i in range(n):
  try: a=Image.open('%s/%d.jpg'%(d,i+1))
  except Exception as e: print(i+1,e); continue
  a=a.resize((w,int(w*a.size[1]/a.size[0])),3); o.paste(a,((i%3)*(w+4),(i//3)*(w+34)))
o.save(out,quality=88)
