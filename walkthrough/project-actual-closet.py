from PIL import Image,ImageDraw
v=[];uv=[];faces=[];material=0
textures=[Image.open('../obj/textures/'+p).convert('RGB') for p in ['1b26de70591c0e849761c89a897b4be6.jpg','dfe167268d3c83a0c757642bac7f5195.jpg','047d0fecf875916be8c06eb246fcb140.jpg']]
for line in open('../obj/12_6_2026.obj'):
 s=line.split()
 if not s:continue
 if s[0]=='v':v.append(tuple(map(float,s[1:4])))
 elif s[0]=='vt':uv.append(tuple(map(float,s[1:3])))
 elif s[0]=='usemtl':material=int(s[1].split('_')[-1])-1
 elif s[0]=='f':
  ix=[p.split('/') for p in s[1:4]];ps=[v[int(p[0])-1] for p in ix];c=tuple(sum(p[i] for p in ps)/3 for i in range(3))
  if -4.15<c[0]<-2.08 and -.40<c[2]<1.85:
   ts=[uv[int(p[1])-1] for p in ix];tex=textures[material];u=sum(t[0] for t in ts)/3;w=sum(t[1] for t in ts)/3;color=tex.getpixel((int(u*(tex.width-1))%tex.width,int((1-w)*(tex.height-1))%tex.height));faces.append((ps,c,color))
for name,ax,ay,depth,limits,cut,reverse in [('top',0,2,1,(-4.3,.2,-2.2,2),lambda c:c[1]<.85,False),('left',2,1,0,(-2.2,2,-.9,1.8),lambda c:c[0]>-2.7,False),('back',0,1,2,(-4.3,.2,-.9,1.8),lambda c:c[2]<-.7,False)]:
 lo,hi,bot,top=limits;scale=240;im=Image.new('RGB',(int((hi-lo)*scale)+60,int((top-bot)*scale)+60),'#eee');d=ImageDraw.Draw(im)
 def xy(a,b):return (30+(a-lo)*scale,30+(top-b)*scale)
 for ps,c,col in sorted([f for f in faces if cut(f[1])],key=lambda f:f[1][depth],reverse=reverse):d.polygon([xy(p[ax],p[ay]) for p in ps],fill=col)
 for n in range(int(lo*4),int(hi*4)+1):
  a=n/4;d.line([xy(a,bot),xy(a,top)],fill='#ffbbbb');d.text(xy(a,top),str(a),fill='black')
 for n in range(int(bot*4),int(top*4)+1):
  b=n/4;d.line([xy(lo,b),xy(hi,b)],fill='#ffbbbb');d.text(xy(lo,b),str(b),fill='black')
 im.save('actual-closet-'+name+'.jpg')
