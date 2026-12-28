"""Comprime data/ciudad.json (el que generan y leen las herramientas) y lo parte en dos para el telefono:
data/centro.json (lo que se ve al entrar, con todo lo que no depende del lugar) y data/resto.json (los demas barrios).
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
cerca=lambda x,y:-900<x<900 and -600<y<600
def medio(a):xs,ys=a[0::2],a[1::2];return(min(xs)+max(xs))/2,(min(ys)+max(ys))/2
def cen(a):return sum(a[0::2])/(len(a)//2),sum(a[1::2])/(len(a)//2)
c=J('ciudad');A={};B={}
def parte(k,l,donde):A[k]=[v for v in l if cerca(*donde(v))];B[k]=[v for v in l if not cerca(*donde(v))]
for k,v in c.items():
  if k=='edificios':parte(k,v,lambda e:cen(e[3]));[X.__setitem__(k,[[e[0],e[1],e[2],d(e[3])] for e in X[k]]) for X in(A,B)]
  elif k in('verde','arena','vereda','suelo','senda','calzada'):parte(k,v,lambda an:medio(an[0]));[X.__setitem__(k,[[d(a) for a in an] for an in X[k]]) for X in(A,B)]
  elif k=='puertas':parte(k,v,lambda p:p)if v and len(v[0])==2 else parte(k,v,lambda p:p[:2])
  elif k in('estac','luces'):
    t=[v[i:i+3] for i in range(0,len(v),3)];parte(k,t,lambda p:p[:2])
    for X in(A,B):X[k]=[n for p in X[k] for n in p]
  elif k=='calles':A[k]=[[e[0],d(e[1]),*e[2:]] for e in v]
  elif k in('vias','mar','costa'):A[k]=[d(a) for a in v]
  elif k=='canal':A[k]=[[f,d(a)] for f,a in v]
  else:A[k]=v
A['arboles'],B['arboles']=[],[]
for l in J('arboles'):
  o={0:[],1:[]};p={0:(0,0),1:(0,0)};x=y=0
  for i in range(0,len(l),3):
    x+=l[i];y+=l[i+1];s=0 if cerca(x/10,y/10) else 1;o[s]+=[x-p[s][0],y-p[s][1],l[i+2]];p[s]=(x,y)
  A['arboles'].append(o[0]);B['arboles'].append(o[1])
for n,X in(('centro',A),('resto',B)):
  s=json.dumps(X,ensure_ascii=False,separators=(',',':'));open(R/f'data/{n}.json','w',encoding='utf8',newline='\n').write(s)
  print(n,len(X['edificios']),'edificios',len(s.encode()),'bytes, comprimido',len(gzip.compress(s.encode()))//1024,'KB',{k:len(json.dumps(v))//1024 for k,v in X.items() if len(json.dumps(v))>30000})
