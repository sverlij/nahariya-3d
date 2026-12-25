"""fuentes/refugios.json (lista municipal de refugios, tomada de miklat.co.il, marzo 2026) -> data/refugios.json.
Los puntos de la fuente se calcularon por direccion y algunos estan mal, asi que cada uno se comprueba contra su calle:
  q=2 cuadra con la calle | q=1 aproximado, puede fallar mas de 50 m | q=0 sin punto: solo se muestra la direccion.
Es informacion de seguridad: ante la duda, q=0. Nunca inventar un punto."""
import json,math,re,pathlib,collections,direcciones as dd
from shapely.geometry import LineString,Point
from shapely.ops import unary_union
R=pathlib.Path(__file__).parent.parent;LON,LAT=35.0945,33.0065;KX=111320*math.cos(math.radians(LAT));KY=110900
D=json.load(open(R/'data/ciudad.json'));SRC=json.load(open(R/'fuentes/refugios.json'))
# revisados a mano: numero -> (q, motivo)
MANO={431:(0,'cayo a 3,7 km de Trumpeldor'),302:(0,'a 780 m de Kibbutz Galuyot'),734:(0,'a 330 m del numero 5 de HaMeyasdim, en otro distrito'),384:(0,'Yehiam 1 y HaGilad no se cruzan ahi'),
  320:(1,'esquina dudosa'),304:(1,'el numero 96 no se pudo comparar'),301:(1,'mismo punto para dos edificios'),377:(1,'mismo punto para dos edificios'),317:(1,'mismo punto para tres edificios'),368:(1,'mismo punto para tres edificios'),383:(1,'mismo punto para tres edificios'),243:(1,'detras de la escuela'),
  'האיריס 44':(0,'la escuela Begin figura a 330 m'),'ביאליק ושביל הכלנית':(2,'coincide con la escuela Remez')}
NORM=[('אפריים','אפרים'),('אלרוזורוב','ארלוזורוב'),('אלרוזרוב','ארלוזורוב'),('ארלזורוב','ארלוזורוב'),('טרמפלדור','טרומפלדור'),('מיסדיים','מייסדים'),('מיסדים','מייסדים'),('ק גלויות','קיבוץ גלויות'),('העיברי','העברי'),('בורכוב','בורוכוב'),('העליה','העלייה'),('הוורד','הורד'),('דוד אלעזר','דויד אלעזר'),('זבוטנסקי','זבוטינסקי'),('מימון','מיימון')]
OTRO={'דוד רמז':'רמז','דוד בן גאון':'בן גאון','הנשיא בן צבי':'בן צבי'}
def nz(t):
  t=re.sub(r'\s+',' ',re.sub(r'(\D)(\d)',r'\1 \2',dd.limpia(re.sub(r'[()]',' ',t))))
  for a,b in NORM:t=t.replace(a,b)
  return f' {t} '
v=collections.defaultdict(list);st={}
for _,a,i,*_ in D['calles']:
  if i>=0:v[i].append(LineString(list(zip(a[::2],a[1::2]))))
v={i:unary_union(k) for i,k in v.items()};TODAS=unary_union([LineString(list(zip(c[1][::2],c[1][1::2]))) for c in D['calles']])
for i,p in enumerate(D['rotulos']):
  if i not in v:continue
  k=re.sub(r'^(שדרות|דרך|הרב|שביל) ','',nz(p[0]).strip());k=OTRO.get(k,k);st.setdefault(k,set()).add(i)
  if k.startswith('המלך '):st.setdefault(k[5:]+' המלך',set()).add(i)
def calles(t):
  t=nz(t);h=[k for k in st if re.search(r' [בולמ]?'+re.escape(k)+' ',t) or len(k)>3 and re.search(' ה?'+re.escape(re.sub('^ה','',k))+' ',t)];return [k for k in h if not any(k!=j and k in j for j in h)]
F=[]
for s in SRC:
  f=dict(s,q=0,ks=calles(s['dir']));F.append(f)
  if s['lat']:f['x'],f['y']=(s['lon']-LON)*KX,(s['lat']-LAT)*KY;f['d']=min([v[i].distance(Point(f['x'],f['y'])) for k in f['ks'] for i in st[k]],default=None)
for f in F:
  if not f['lat']:f['por']='la fuente no trae punto';continue
  mis=[g for g in F if g is not f and g['lat'] and math.dist((f['x'],f['y']),(g['x'],g['y']))<6 and not set(g['ks'])&set(f['ks'])]
  clave=f['num'] if f['num'] in MANO else f['dir']
  if clave in MANO:f['q'],f['por']=MANO[clave]
  elif len(mis)>=2 or (f['d'] or 0)>210:f['por']='punto comodin de la fuente'
  elif 'החלוץ' in f['dir'] and not f['ks']:f['q']=2 # HaHalutz no tiene nombre en el mapa, pero sus 17 numeros avanzan en orden por la calle
  elif f['d'] is None:f['q'],f['por']=1,'calle sin nombre en el mapa'
  else:f['q']=2 if f['d']<55 else 1;f['por']=f"a {f['d']:.0f} m de su calle"
L=[]
for f in F:
  o={'n':f['num'],'a':re.sub(r'(\D)(\d)',r'\1 \2',f['dir']).replace('  ',' ').replace('( ','(') if re.search(r'[א-ת]\d',f['dir']) else re.sub(' +',' ',f['dir']),'e':re.sub(' +',' ',f['en'] or ''),'q':f['q']}
  if 'ground' in f['nota']:o['s']=1 if 'underground' in f['nota'] else 0
  if re.match('בי״ס|אולפנת|אורט',f['nota']):o['esc']=f['nota'].split(';')[0]
  if f['q']:o.update(x=round(f['x'],1),y=round(f['y'],1),la=f['lat'],lo=f['lon'])
  L.append(o)
json.dump({'fecha':'2026-03','lista':L},open(R/'data/refugios.json','w'),ensure_ascii=False,separators=(',',':'))
print('refugios',len(L),collections.Counter(f['q'] for f in F),'bytes',(R/'data/refugios.json').stat().st_size)
for q in(0,1):print(f'q={q}');[print('  ',f['num'],f['dir'],'|',f.get('por')) for f in F if f['q']==q]
print('lejos de toda calle',[(f['num'],round(TODAS.distance(Point(f['x'],f['y'])))) for f in F if f['q'] and TODAS.distance(Point(f['x'],f['y']))>45])
print('shvil hillel',[(f['num'],round(f['x']),round(f['y'])) for f in F if 'הלל' in f['dir'] and f['lat']],'hanna senesh m',[round(v[i].length) for i in st.get('חנה סנש',[])])
