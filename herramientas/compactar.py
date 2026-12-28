"""Comprime data/ciudad.json (el que generan y leen las herramientas) y lo parte para el telefono:
data/centro.json (lo que se ve al entrar, con todo lo que no depende del lugar) y data/zonas/*.json (los demas barrios, segun donde se mire).
data/zonas.json lista las zonas y los nombres de barrio. Para sumar otra zona basta una linea en ZONAS; los limites van en multiplos de 300 m.
Las coordenadas pasan a decimetros enteros y diferencias entre puntos. Lo deshace src/datos.js. Correr despues de preparar.py y arboles.py."""
import json,pathlib,gzip
R=pathlib.Path(__file__).parent.parent
J=lambda f:json.load(open(R/f'data/{f}.json',encoding='utf8'))
def d(a):
  o=[];px=py=0
  for i in range(0,len(a),2):
    x,y=round(a[i]*10),round(a[i+1]*10);o+=[x-px,y-py];px,py=x,y
  return o
# centro: bulevar, estacion y paseo maritimo, en cuadros enteros de 300 m (el tamano de celda de src/ciudad.js)
ZONAS=[('norte',lambda x,y:600<=y<1500),('norte-lejos',lambda x,y:y>=1500),('sur',lambda x,y:-1500<=y<-600),('sur-lejos',lambda x,y:y<-1500),('este',lambda x,y:True)]
zona=lambda x,y:0 if -900<x<900 and -600<y<600 else 1+next(i for i,(n,f) in enumerate(ZONAS) if f(x,y))
def medio(a):xs,ys=a[0::2],a[1::2];return(min(xs)+max(xs))/2,(min(ys)+max(ys))/2
def cen(a):return sum(a[0::2])/(len(a)//2),sum(a[1::2])/(len(a)//2)
c=J('ciudad');P=[{} for _ in range(len(ZONAS)+1)];A=P[0]
def parte(k,l,donde):
  for X in P:X[k]=[]
  for v in l:P[zona(*donde(v))][k].append(v)
for k,v in c.items():
  if k=='edificios':parte(k,v,lambda e:cen(e[3]));[X.__setitem__(k,[[e[0],e[1],e[2],d(e[3])] for e in X[k]]) for X in P]
  elif k in('verde','arena','vereda','suelo','senda','calzada'):parte(k,v,lambda an:medio(an[0]));[X.__setitem__(k,[[d(a) for a in an] for an in X[k]]) for X in P]
  elif k=='puertas':parte(k,v,lambda p:p)if v and len(v[0])==2 else parte(k,v,lambda p:p[:2])
  elif k in('estac','luces'):
    t=[v[i:i+3] for i in range(0,len(v),3)];parte(k,t,lambda p:p[:2])
    for X in P:X[k]=[n for p in X[k] for n in p]
  elif k=='calles':A[k]=[[e[0],d(e[1]),*e[2:]] for e in v]
  elif k in('vias','mar','costa'):A[k]=[d(a) for a in v]
  elif k=='canal':A[k]=[[f,d(a)] for f,a in v]
  else:A[k]=v
for X in P:X['arboles']=[]
for l in J('arboles'):
  o=[[] for _ in P];p=[(0,0)]*len(P);x=y=0
  for i in range(0,len(l),3):
    x+=l[i];y+=l[i+1];s=zona(x/10,y/10);o[s]+=[x-p[s][0],y-p[s][1],l[i+2]];p[s]=(x,y)
  for X,l in zip(P,o):X['arboles'].append(l)
caja=[]
for k,(n,X) in enumerate(zip(['centro']+['zonas/'+z[0] for z in ZONAS],P)):
  (R/'data/zonas').mkdir(exist_ok=True)
  if k:
    q=[cen(e[3]) for e in c['edificios'] if zona(*cen(e[3]))==k];caja.append([n[6:],*[round(f(v[i] for v in q)) for f,i in((min,0),(min,1),(max,0),(max,1))]])
  s=json.dumps(X,ensure_ascii=False,separators=(',',':'));open(R/f'data/{n}.json','w',encoding='utf8',newline='\n').write(s)
  print(n,len(X['edificios']),'edificios',len(s.encode()),'bytes, comprimido',len(gzip.compress(s.encode()))//1024,'KB',{k:len(json.dumps(v))//1024 for k,v in X.items() if len(json.dumps(v))>30000})

# barrios: nombres y puntos de OpenStreetMap (fuentes/barrios.json)
B=[]
for e in json.load(open(R/'fuentes/barrios.json',encoding='utf8'))['elements']:
  t=e.get('tags',{});q=e.get('center',e)
  if t.get('place')=='suburb' and t.get('name'):B.append([t['name'],(t.get('name:fr') or t.get('name:en') or t['name']).replace('Giv‘at','Givat').replace("Giv'at",'Givat'),round((q['lon']-35.0945)*93353),round((q['lat']-33.0065)*110900)])
B.sort(key=lambda b:b[1]);json.dump({'zonas':caja,'barrios':B},open(R/'data/zonas.json','w',encoding='utf8',newline='\n'),ensure_ascii=False,separators=(',',':'));print(len(caja),'zonas',len(B),'barrios')
