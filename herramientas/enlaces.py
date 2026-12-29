"""Enlace propio de cada lugar (?n=...): data/enlaces.json, en el mismo orden que lugares.json. Correr despues de negocios.py.
Un enlace repartido por WhatsApp o impreso en un QR no puede cambiar: los ya entregados quedan en fuentes/enlaces.json y se
reconocen por nombre y cercania aunque cambie el orden de los datos. No borrar ese archivo."""
import json,re,math,hashlib,pathlib,unicodedata
R=pathlib.Path(__file__).parent.parent
J=lambda f:json.load(open(R/f,encoding='utf8'))
L,N=J('data/lugares.json'),J('data/negocios.json')
F=R/'fuentes/enlaces.json';reg=json.load(open(F,encoding='utf8')) if F.exists() else []
usados={r[0] for r in reg};libres=list(reg)
slug=lambda s:re.sub(r'-+','-',re.sub(r'[^a-z0-9]+','-',unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode())).strip('-')[:36].strip('-')
ids=[None]*len(L)
for i,l in enumerate(L):
  c=[r for r in libres if r[1]==l[0] and r[2]==l[2] and math.dist((r[3],r[4]),(l[3],l[4]))<150]
  if c:r=min(c,key=lambda r:math.dist((r[3],r[4]),(l[3],l[4])));ids[i]=r[0];libres.remove(r)
for i,l in enumerate(L):
  if ids[i]:continue
  en=l[12] if len(l)>12 and l[12] else '';b=slug(en) if len(slug(en))>3 else slug(l[0])
  if len(re.sub('[^a-z]','',b))<4:
    n=N['l'][i] or {};b=slug(N['rubros'][n['r']][2]) if 'r' in n else slug(l[2].split(':')[-1].replace('o.','').replace('_',' '))
    b+='-'+hashlib.sha1(f'{l[0]}|{l[3]}|{l[4]}'.encode()).hexdigest()[:4]
  s,k=b,2
  while s in usados:s=f'{b}-{k}';k+=1
  usados.add(s);ids[i]=s;reg.append([s,l[0],l[2],l[3],l[4]])
json.dump(ids,open(R/'data/enlaces.json','w',encoding='utf8',newline='\n'),separators=(',',':'))
open(F,'w',encoding='utf8',newline='\n').write('[\n'+',\n'.join(json.dumps(r,ensure_ascii=False) for r in reg)+'\n]\n')
print(len(ids),'enlaces,',len(set(ids)),'distintos;',ids[:4],ids[300:308])
import horarios;horarios.suma() # necesita los enlaces al dia
