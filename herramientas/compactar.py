"""Comprime data/ciudad.json (el que generan y leen las herramientas) en data/ciudad.geo.json (el que baja la pagina).
Cada contorno pasa a decimetros enteros y diferencias entre puntos. Lo deshace src/datos.js. Correr despues de preparar.py."""
import json,pathlib,gzip
R=pathlib.Path(__file__).parent.parent
def d(a):
  o=[];px=py=0
  for i in range(0,len(a),2):
    x,y=round(a[i]*10),round(a[i+1]*10);o+=[x-px,y-py];px,py=x,y
  return o
c=json.load(open(R/'data/ciudad.json',encoding='utf8'));r={}
for k,v in c.items():
  if k=='edificios':r[k]=[[e[0],e[1],e[2],d(e[3])] for e in v]
  elif k=='calles':r[k]=[[e[0],d(e[1]),*e[2:]] for e in v]
  elif k in('vias','mar','costa'):r[k]=[d(a) for a in v]
  elif k=='canal':r[k]=[[f,d(a)] for f,a in v]
  elif k in('verde','arena','vereda','suelo','senda','calzada'):r[k]=[[d(a) for a in an] for an in v]
  else:r[k]=v
s=json.dumps(r,ensure_ascii=False,separators=(',',':'))
open(R/'data/ciudad.geo.json','w',encoding='utf8',newline='\n').write(s)
print('ciudad.geo.json',len(s.encode())//1024,'KB, comprimido',len(gzip.compress(s.encode()))//1024,'KB')
