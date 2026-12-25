"""Arma data/caminos.json: la red para ir a pie (calles, veredas, sendas y escaleras) con sus largos en metros.
Sirve para medir que refugio queda mas cerca caminando, porque el canal y las vias del tren obligan a dar la vuelta.
Formato: n = [x,y,...] de cada nodo; a = [nodo,nodo,largo,[x,y,... puntos intermedios]]."""
import json,math,pathlib,collections,geopandas as g
R=pathlib.Path(__file__).parent.parent;LON,LAT=35.0945,33.0065;KX=111320*math.cos(math.radians(LAT));KY=110900
r1=lambda v:round(float(v),1)
d=g.read_parquet(R/'fuentes/segment.parquet');d=d[(d['subtype']=='road')&(d['class']!='motorway')]
def veda(r): # prohibido a pie en todo el tramo
  q=r['access_restrictions'];q=[] if q is None else q
  return any(x['access_type']=='denied' and x.get('between') is None and 'foot' in list((x.get('when') or {}).get('mode') or []) for x in q)
T=[];uso=collections.Counter()
for _,r in d.iterrows():
  if veda(r):continue
  for l in getattr(r.geometry,'geoms',[r.geometry]):
    c=[(round(x,7),round(y,7)) for x,y in l.coords];T.append(c);uso.update(set(c))
idx={};N=[];A=[]
def nodo(p):
  if p not in idx:idx[p]=len(N);N.append(((p[0]-LON)*KX,(p[1]-LAT)*KY))
  return idx[p]
for c in T:
  i=0
  for j in range(1,len(c)):
    if j==len(c)-1 or uso[c[j]]>1:
      p=[((x-LON)*KX,(y-LAT)*KY) for x,y in c[i:j+1]];a,b=nodo(c[i]),nodo(c[j])
      if a!=b:A.append([a,b,r1(sum(math.dist(p[k],p[k+1]) for k in range(len(p)-1))),[r1(v) for q in p[1:-1] for v in q]])
      i=j
# solo la red principal: un tramo suelto dejaria a alguien "sin camino"
ady=collections.defaultdict(list)
for a,b,*_ in A:ady[a].append(b);ady[b].append(a)
comp={};G=[]
for s in range(len(N)):
  if s in comp:continue
  P=[s];comp[s]=len(G);k=0
  while k<len(P):
    for v in ady[P[k]]:
      if v not in comp:comp[v]=len(G);P.append(v)
    k+=1
  G.append(P)
m=max(range(len(G)),key=lambda i:len(G[i]));nue={v:i for i,v in enumerate(G[m])}
O={'n':[r1(c) for v in G[m] for c in N[v]],'a':[[nue[a],nue[b],l,p] for a,b,l,p in A if comp[a]==m]}
(R/'data/caminos.json').write_text(json.dumps(O,separators=(',',':')))
print('nodos',len(G[m]),'de',len(N),'| tramos',len(O['a']),'de',len(A),'| km',round(sum(a[2] for a in O['a'])/1000,1),'de',round(sum(a[2] for a in A)/1000,1),'| sueltos',sorted((len(x) for x in G),reverse=True)[1:8],'| bytes',(R/'data/caminos.json').stat().st_size)
