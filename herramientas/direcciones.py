"""Ubica una direccion ("Herzl St 65", "הרצל 65") con los numeros que ya se conocen de otros lugares.
Sirve para corregir fichas que la fuente dejo en un punto generico del centro de la ciudad."""
import re,math,collections,statistics as st
from shapely.geometry import LineString,Point
from shapely.ops import unary_union
RELL={'שדרות','שד','רחוב','רח','דרך','sderot','street','st','ave','avenue','blvd','derech','road','rd','the','sd'}
VAR={'gaaton':'געתון','weizman':'ויצמן','herzl':'הרצל','irit':'אירית','atsmaut':'עצמאות','atzmaut':'עצמאות'}
def limpia(s):
  s=re.sub(r"['’`\"״׳´]",'',(s or '').lower());return re.sub(r'\s+',' ',re.sub(r'[,./\-–()]',' ',s)).strip()
nucleo=lambda s:' '.join(w for w in limpia(s).split() if w not in RELL)
def crear(rotulos,calles,lugares):
  """lugares: [(direccion,x,y)]. Devuelve (ubica(dir)->(x,y,exacta)|None, puntos genericos)."""
  v=collections.defaultdict(list);AL={}
  for _,a,i,*_ in calles:
    if i>=0:v[i].append(LineString(list(zip(a[::2],a[1::2]))))
  v={i:unary_union(k) for i,k in v.items()}
  for i,par in enumerate(rotulos):
    for x in par:
      k=nucleo(x)
      if len(k)>2:
        AL.setdefault(k,set()).add(i)
        if len(k)>6 and k.startswith('ha') and ' ' not in k:AL.setdefault(k[2:],set()).add(i)
        if len(k)>4 and k.startswith('ה'):AL.setdefault(k[1:],set()).add(i)
  def parte(ad):
    s=limpia(ad);m=re.search(r'(?<!\d)(\d{1,3})(?!\d)',s)
    if not m:return None
    k=nucleo(re.sub(r'\d+.*','',s)) or nucleo(re.sub(r'\d+','',s));b=[a for a in AL if re.search(r'(^| )ה?'+re.escape(a)+r'( |$)',k)]
    if not b:b=[a for x,y in VAR.items() if x in k for a in AL if y in a];b=[min(b,key=len)] if b else b
    if b:a=max(b,key=len);return AL[a],int(m[1]),a
  cu=collections.defaultdict(list)
  for d,x,y in lugares:cu[(x,y)].append(parte(d))
  gen={p for p,q in cu.items() if len(q)>=5 and len({a[2] for a in q if a})>=3}
  num=collections.defaultdict(list)
  for d,x,y in lugares:
    q=parte(d)
    for i in (q[0] if q and (x,y) not in gen else ()):
      if i in v and v[i].distance(Point(x,y))<60:num[(i,q[1])].append((x,y))
  num={k:(st.median(p[0] for p in w),st.median(p[1] for p in w),len(w)) for k,w in num.items()}
  # un numero que no cuadra con sus vecinos de la misma calle no sirve de referencia
  cambia=True
  while cambia:
    cambia=False
    for k,p in sorted(num.items(),key=lambda t:t[1][2]):
      vec=sorted((abs(n-k[1]),q) for (i,n),q in num.items() if i==k[0] and n!=k[1] and abs(n-k[1])<=12)[:4]
      if p[2]<3 and len(vec)>=2 and sum(math.dist(p[:2],q[:2])>80+15*d for d,q in vec)>=len(vec)*.75:del num[k];cambia=True;break
  def ubica(ad):
    q=parte(ad)
    if not q:return None
    for i in q[0]:
      if (i,q[1]) in num:return (*num[(i,q[1])][:2],True)
    c=[(n,p) for (i,n),p in num.items() if i in q[0] and (n-q[1])%2==0 and abs(n-q[1])<=8];lo=[x for x in c if x[0]<q[1]];hi=[x for x in c if x[0]>q[1]]
    if lo and hi:
      a,b=max(lo),min(hi);t=(q[1]-a[0])/(b[0]-a[0]);return a[1][0]+(b[1][0]-a[1][0])*t,a[1][1]+(b[1][1]-a[1][1])*t,False
    c=[x for x in c if abs(x[0]-q[1])<=4]
    if c:x=min(c,key=lambda x:abs(x[0]-q[1]));return (*x[1][:2],False)
  return ubica,gen
