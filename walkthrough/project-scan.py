from PIL import Image,ImageDraw
from pathlib import Path
v=[];uv=[];faces=[];material=0
textures=[Image.open('../obj/textures/'+p).convert('RGB') for p in ['1b26de70591c0e849761c89a897b4be6.jpg','dfe167268d3c83a0c757642bac7f5195.jpg','047d0fecf875916be8c06eb246fcb140.jpg']]
for l in open('../obj/12_6_2026.obj'):
 s=l.split()
 if not s:continue
 if s[0]=='v':v.append(tuple(map(float,s[1:4])))
 elif s[0]=='vt':uv.append(tuple(map(float,s[1:3])))
 elif s[0]=='usemtl':material=int(s[1].split('_')[-1])-1
 elif s[0]=='f':
  ix=[p.split('/') for p in s[1:4]];ps=[v[int(p[0])-1] for p in ix];ts=[uv[int(p[1])-1] for p in ix];c=tuple(sum(p[i] for p in ps)/3 for i in range(3))
  if -2.4<c[0]<2.3 and -3.4<c[2]<-.9:
   tex=textures[material];u=sum(t[0] for t in ts)/3;w=sum(t[1] for t in ts)/3;color=tex.getpixel((int(u*(tex.width-1))%tex.width,int((1-w)*(tex.height-1))%tex.height));faces.append((ps,c,color))
for name,ax,ay,depth,limits,cut in [('top',0,2,1,(-2.4,2.3,-3.4,-.9),lambda c:c[1]<.7),('back',0,1,2,(-2.4,2.3,-1,2.5),lambda c:c[2]<-2.8),('right',2,1,0,(-3.4,-.9,-1,2.5),lambda c:c[0]>1.8),('left',2,1,0,(-3.4,-.9,-1,2.5),lambda c:c[0]<-1.9)]:
 lo,hi,bot,top=limits;scale=230;im=Image.new('RGB',(int((hi-lo)*scale)+70,int((top-bot)*scale)+70),'#eee');d=ImageDraw.Draw(im)
 def xy(a,b):return (35+(a-lo)*scale,35+(top-b)*scale)
 for ps,c,col in sorted([f for f in faces if cut(f[1])],key=lambda f:f[1][depth],reverse=(name=='back')):d.polygon([xy(p[ax],p[ay]) for p in ps],fill=col)
 for a in range(int(lo*2),int(hi*2)+1):
  a=a/2;d.line([xy(a,bot),xy(a,top)],fill='#ffbbbb',width=1);d.text(xy(a,top),str(a),fill='black')
 for b in range(int(bot*2),int(top*2)+1):
  b=b/2;d.line([xy(lo,b),xy(hi,b)],fill='#ffbbbb',width=1);d.text(xy(lo,b),str(b),fill='black')
 im.save('scan-'+name+'.jpg')
