"""Arboles de adorno (OpenStreetMap no tiene arboles sueltos en Nahariya): data/arboles.json.
Son DECORATIVOS, no un inventario. Se plantan solo en suelo libre: ni calles, ni veredas, ni edificios, ni vias, ni agua, ni frente a vidrieras.
Tipos: 0 copa redonda, 1 eucalipto (orillas del Ga'aton, como en la realidad), 2 palmera (paseo maritimo), 3 cipres. Correr despues de preparar.py y antes de compactar.py."""
import json,math,random,pathlib
from PIL import Image,ImageDraw
R=pathlib.Path(__file__).parent.parent
J=lambda f:json.load(open(R/f'data/{f}.json',encoding='utf8'))
c=J('ciudad');LU=J('lugares');EM=J('emblemas');rn=random.Random(26)
X0,Y1=-2300,2620;W,H=4260,5040
P=lambda a:[(a[i]-X0,Y1-a[i+1]) for i in range(0,len(a),2)]
def capa():return Image.new('L',(W,H),0)
no=capa();d=ImageDraw.Draw(no)
for k in('calzada','vereda','senda'):
  for an in c[k]:
    d.polygon(P(an[0]),fill=1)
    if k=='calzada':d.line(P(an[0]+an[0][:2]),fill=1,width=3)
# los huecos (manzanas) de calzada y vereda se vuelven a abrir
for k in('calzada','vereda','senda'):
  for an in c[k]:
    for h in an[1:]:
      if len(h)>7:d.polygon(P(h),fill=0)
for k in('calzada','vereda','senda'): # y se cierra lo que haya quedado abierto de mas
  for an in c[k]:
    if len(an)==1:d.polygon(P(an[0]),fill=1)
for w,a,*_ in c['calles']:d.line(P(a),fill=1,width=round(w+5 if w>=5 else w+2))
for a in c['mar']:d.polygon(P(a),fill=1)
for e in c['edificios']:d.polygon(P(e[3]),fill=1);d.line(P(e[3]+e[3][:2]),fill=1,width=5)
for a in c['vias']:d.line(P(a),fill=1,width=16)
for f,a in c['canal']:d.line(P(a),fill=1,width=13 if f else 9)
for l in LU:
  if l[8]:
    x,y,a=l[8];u,v=x+math.sin(a)*5-X0,Y1-(y-math.cos(a)*5);d.ellipse((u-6,v-6,u+6,v+6),fill=1)
for e in EM.values():
  for x,y,r in e.get('libre',[]):d.ellipse((x-X0-r,Y1-y-r,x-X0+r,Y1-y+r),fill=1)
ar=capa();q=ImageDraw.Draw(ar);[q.polygon(P(an[0]),fill=1) for an in c['arena']]
ve=capa();q=ImageDraw.Draw(ve);[q.polygon(P(an[0]),fill=1) for an in c['verde']]
no_,ar_,ve_=no.load(),ar.load(),ve.load();T=[[],[],[],[]];oc={}
def cabe(x,y,m,arena=False,forzar=False):
  u,v=int(x-X0),int(Y1-y)
  if not(2<u<W-2 and 2<v<H-2):return False
  if not forzar and any(no_[u+i,v+j] for i in(-1,0,1) for j in(-1,0,1)):return False
  if not arena and ar_[u,v]:return False
  g=int(x//8),int(y//8)
  return all(math.dist((x,y),p)>m for i in(-1,0,1) for j in(-1,0,1) for p in oc.get((g[0]+i,g[1]+j),[]))
def pon(t,x,y,s):T[t].append((x,y,s));oc.setdefault((int(x//8),int(y//8)),[]).append((x,y))
def cada(a,paso,ini=0):
  s=ini
  for i in range(0,len(a)-2,2):
    ax,ay,bx,by=a[i:i+4];L=math.dist((ax,ay),(bx,by)) or 1e-9
    while s<L:yield ax+(bx-ax)*s/L,ay+(by-ay)*s/L,(bx-ax)/L,(by-ay)/L;s+=paso
    s-=L
# orillas del Ga'aton: sobre la vereda de la ribera, lejos de puentes, farolas y bancas. El primer punto de fijo es donde empieza el paseo a pie
fijo=[(1.6,.7,7)]+[(p[0],p[1],9) for p in c['puentes']]+[(p[0],p[1],2.4) for p in c['farolas']+c['bancas']]
cal=[(w,a) for w,a,*_ in c['calles']]
def enCalle(x,y):
  for w,a in cal:
    for i in range(0,len(a)-2,2):
      ax,ay,bx,by=a[i:i+4]
      if min(ax,bx)-9<x<max(ax,bx)+9 and min(ay,by)-9<y<max(ay,by)+9:
        L=(bx-ax)**2+(by-ay)**2 or 1;t=max(0,min(1,((x-ax)*(bx-ax)+(y-ay)*(by-ay))/L))
        if math.dist((x,y),(ax+(bx-ax)*t,ay+(by-ay)*t))<w/2+.5:return True
  return False
for f,a in c['canal']:
  if f:
    for sd in(1,-1):
      for x,y,ux,uy in cada(a,12,3 if sd>0 else 9):
        X,Y=x-uy*sd*5.2,y+ux*sd*5.2
        if all(math.dist((X,Y),(p[0],p[1]))>p[2] for p in fijo) and not enCalle(X,Y) and cabe(X,Y,6,forzar=True):pon(1,X,Y,.8+rn.random()*.35)
# palmeras: paseo maritimo
for a in EM['muelle']['paseos']:
  for sd in(1,-1):
    for x,y,ux,uy in cada(a,13,4 if sd>0 else 10):
      X,Y=x-uy*sd*4.6,y+ux*sd*4.6
      if cabe(X,Y,6,True):pon(2,X,Y,.8+rn.random()*.4)
for x,y in EM['lieberman']['cipreses']:pon(3,x,y,.9+rn.random()*.25)
centro=lambda x,y:-760<x<720 and -480<y<560
for _ in range(400000):
  x,y=X0+rn.random()*W,Y1-rn.random()*H;v=ve_[int(x-X0)-(int(x-X0)>=W),min(H-1,int(Y1-y))]
  if rn.random()>(.75 if centro(x,y) else .13)*(1 if v else .55):continue
  if cabe(x,y,7 if centro(x,y) else 9):
    z=rn.random();costa=x<-380 and -900<y<900;pon(2 if z<(.4 if costa else .07) else 3 if z>.93 else 0,x,y,.7+rn.random()*.55)
r=[]
for t in T:
  t.sort(key=lambda p:(p[0]//600,p[1]//600,p[0]));o=[];px=py=0
  for x,y,s in t:x,y=round(x*10),round(y*10);o+=[x-px,y-py,round(s*20)];px,py=x,y
  r.append(o)
open(R/'data/arboles.json','w',newline='\n').write(json.dumps(r,separators=(',',':')));print('arboles',[len(t) for t in T],'en el centro',sum(centro(x,y) for t in T for x,y,_ in t))
