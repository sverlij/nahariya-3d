"""Convierte fuentes/*.parquet en data/ciudad.json y data/lugares.json (metros, origen en el bulevar).
data/servicios.json (a mano) trae los edificios publicos; fuentes/osm.json suma lugares y pisos de OpenStreetMap.
data/alturas.json = {id_edificio: pisos} son correcciones a mano y mandan sobre todo lo demas."""
import json,math,random,re,pathlib,geopandas as g,direcciones
from shapely.geometry import box,Point,LineString,Polygon
from shapely.ops import unary_union
from shapely.strtree import STRtree
from shapely.affinity import affine_transform
R=pathlib.Path(__file__).parent.parent
LON,LAT=35.0945,33.0065;KX=111320*math.cos(math.radians(LAT));KY=110900
M=lambda x:affine_transform(x,[KX,0,0,KY,-LON*KX,-LAT*KY])
rd=lambda n:g.read_parquet(R/f'fuentes/{n}.parquet')
bb=M(box(35.070,32.985,35.115,33.030));r1=lambda v:round(float(v),1)
flat=lambda cs:[r1(v) for c in cs for v in c[:2]]
polys=lambda x:[p for p in getattr(x,'geoms',[x]) if p.geom_type=='Polygon' and p.area>1]
lines=lambda x:[p for p in getattr(x,'geoms',[x]) if p.geom_type=='LineString' and p.length>.5]
nm=lambda n:n.get('primary') if isinstance(n,dict) else None
def en(n):
  c=n.get('common') if isinstance(n,dict) else None
  return dict(c).get('en') if c is not None and len(c) else None
nn=lambda v:None if v is None or v!=v else v
fix=json.load(open(R/'data/alturas.json'));SV=json.load(open(R/'data/servicios.json'))
OSM=json.load(open(R/'fuentes/osm.json'))['elements'];osmxy=lambda e:Point(((e.get('center') or e)['lon']-LON)*KX,((e.get('center') or e)['lat']-LAT)*KY)
NIV=[(osmxy(e),int(e['tags']['building:levels'])) for e in OSM if e['tags'].get('building:levels','').isdigit()]
O={k:[] for k in('edificios','calles','vias','canal','puentes','mar','costa','verde','arena','nombres','cruces','semaforos','paradas','hitos','vereda','suelo','senda','estac','puertas','rotulos','farolas','bancas','luces')}
# --- edificios: [id, pisos, dato(2 a mano,1 fuente,0 estimado), contorno]
geo=[];fuente=0
for _,r in rd('building').iterrows():
  for k,p in enumerate(polys(M(r.geometry))):
    if p.area<18:continue
    i=r['id'].replace('-','')[-10:]+(str(k) if k else '');rr=random.Random(i);a=p.area;src=0
    if i in fix:f=fix[i];src=2
    elif nn(r['num_floors']):f=int(r['num_floors']);src=1
    elif nn(r['height']):f=max(1,round(r['height']/3.2));src=1
    elif (nv:=next((n for q,n in NIV if p.contains(q)),0)):f=nv;src=1
    elif a<70:f=1
    elif a<230:f=rr.choice([1,2,2,2])
    elif a<420:f=rr.choice([2,3,3,4])
    elif a<1300:f=rr.choice([3,4,4,5])
    else:f=2
    q=p.simplify(.35);q=q if q.geom_type=='Polygon' else p
    if q.exterior.is_ccw is False:q=q.reverse()
    O['edificios'].append([i,f,src,flat(q.exterior.coords[:-1])]);geo.append(q)
    if nm(r['names']) and k==0:O['hitos'].append([nm(r['names']),r1(p.centroid.x),r1(p.centroid.y),f])
assert len({e[0] for e in O['edificios']})==len(geo),'ids repetidos'
# --- calles
W={'trunk':13,'primary':11,'secondary':10,'tertiary':8,'residential':6.5,'unclassified':6,'unknown':5,'service':3.5,'pedestrian':5,'footway':1.8,'cycleway':2}
def sentido(r): # 1 solo hacia adelante, -1 solo hacia atras, 0 ambos
  z=0
  for q in (r['access_restrictions'] if r['access_restrictions'] is not None else []):
    w=q.get('when') or {};m=w.get('mode')
    if q['access_type']=='denied' and w.get('heading') and q.get('between') is None and (m is None or len(m)==0 or 'car' in list(m) or 'motor_vehicle' in list(m)):z=1 if w['heading']=='backward' else -1
  return z
roads=[];sendas=[];best={};idx={}
for _,r in rd('segment').iterrows():
  c=r['class'];ori=M(r.geometry);sn=sentido(r)
  for l in lines(ori.intersection(bb)):
    if ori.geom_type=='LineString' and ori.project(Point(l.coords[0]))>ori.project(Point(l.coords[-1])) and not l.is_ring:l=l.reverse()
    if r['subtype']=='rail':O['vias'].append(flat(l.coords));continue
    if c in W:
      n=nm(r['names']) if W[c]>3 else None
      if n and n not in idx:idx[n]=len(O['rotulos']);O['rotulos'].append([n,en(r['names']) or ''])
      if W[c]>3:O['calles'].append([W[c],flat(l.simplify(.3).coords),idx.get(n,-1),sn]);roads.append((l,W[c]))
      else:sendas.append((l,W[c]))
    n=nm(r['names'])
    if n and c in('trunk','primary','secondary','tertiary','residential','unclassified') and l.length>60:
      best.setdefault(n,[]).append((l,en(r['names'])))
for n,ls in best.items(): # una etiqueta cada ~350 m por calle
  put=[]
  for l,e in sorted(ls,key=lambda t:-t[0].length):
    p=l.interpolate(.5,normalized=True)
    if all(p.distance(q)>350 for q in put):put.append(p);O['nombres'].append([n,e or '',r1(p.x),r1(p.y)])
RT=STRtree([l for l,_ in roads])
def ang(p):
  l,w=roads[RT.nearest(p)];s=l.project(p);a,b=l.interpolate(max(0,s-2)),l.interpolate(min(l.length,s+2))
  return l,w,l.interpolate(s),math.atan2(b.y-a.y,b.x-a.x)
# --- agua
w=rd('water');can=[]
for _,r in w.iterrows():
  if r['class']=='stream':
    for l in lines(M(r.geometry).intersection(bb)):can.append(l);O['canal'].append([1 if nm(r['names'])=='נחל געתון' and -520<l.centroid.x<470 else 0,flat(l.coords)])
sea=unary_union([M(r.geometry).buffer(0).intersection(bb) for _,r in w.iterrows() if r['class'] in('ocean','sea')])
def add(k,x,t=1):
  for p in polys(x):
    p=p.simplify(t)
    if p.area>60:O[k].append(flat(p.exterior.coords[:-1]))
add('mar',sea,.8)
for l in lines(sea.boundary.difference(bb.boundary.buffer(3))):
  if l.length>40:O['costa'].append(flat(l.simplify(.8).coords))
for l,wd in roads+sendas:
  for c in can:
    x=l.intersection(c)
    for p in getattr(x,'geoms',[x]):
      if p.geom_type=='Point' and not p.is_empty:
        s=l.project(p);a,b=l.interpolate(max(0,s-2)),l.interpolate(min(l.length,s+2));O['puentes'].append([r1(p.x),r1(p.y),round(math.atan2(b.y-a.y,b.x-a.x),2),wd])
# --- verde y arena
BT=STRtree(geo);rn=random.Random(7)
def free(p):
  if any(geo[i].distance(p)<1.6 for i in BT.query(p.buffer(2))):return False
  l,wd=roads[RT.nearest(p)];return l.distance(p)>wd/2+.8
lu,la=rd('land_use'),rd('land')
for d,k,cl in[(lu,'verde',{'park','meadow','grass','orchard','farmland','pitch','dog_park','playground','cemetery'}),(la,'verde',{'forest','grassland'}),(la,'arena',{'beach'})]:
  for _,r in d.iterrows():
    if r['class'] in cl:
      x=M(r.geometry).buffer(0).intersection(bb).difference(sea);add(k,x)
# --- bulevar: farolas y bancas junto al canal, solo en suelo libre
cruce=[Point(p[0],p[1]) for p in O['puentes']]
for f,l in zip([c[0] for c in O['canal']],can):
  if not f:continue
  for k,paso,ofs in(('farolas',27,(4.9,)),('bancas',21,(4.9,))):
    for side in(1,-1):
      s=4.0 if k!='bancas' else 13.0
      while s<l.length-.5:
        a,b=l.interpolate(s),l.interpolate(s+.5);L=a.distance(b) or 1
        for o in ofs:
          q=Point(a.x-(b.y-a.y)/L*side*o,a.y+(b.x-a.x)/L*side*o)
          if free(q) and all(q.distance(z)>8 for z in cruce) and all(q.distance(z)>3.6 for z in can if z is not l):
            O[k].append([r1(q.x),r1(q.y),round(math.atan2(b.y-a.y,b.x-a.x)+(math.pi if side>0 else 0),2)]);break
        s+=paso
# --- superficies: calzada hundida, vereda con cordon, canal abierto, cortadas en celdas de 300 m
from shapely import set_precision
RU=unary_union([l.buffer(w/2,quad_segs=3) for l,w in roads])
CB=unary_union([l.buffer(3.75 if c[0] else 2.6,quad_segs=2,cap_style='flat') for l,c in zip(can,O['canal'])])
from shapely.affinity import rotate,translate
PZ=unary_union([translate(rotate(box(-7,-(w/2+(2 if w>3 else 0)),7,w/2+(2 if w>3 else 0)),a,origin=(0,0),use_radians=True),x,y) for x,y,a,w in O['puentes']])
AG=CB.difference(PZ.union(RU));ED=unary_union(geo)
VE=unary_union([l.buffer(w/2+2.2,quad_segs=3) for l,w in roads if w>=5]).union(PZ).difference(RU).difference(AG)
rib=unary_union([l.buffer(6.4,cap_style='flat') for l,c in zip(can,O['canal']) if c[0]]).difference(RU).difference(AG);VE=VE.union(rib)
SE=unary_union([l.buffer(w/2,quad_segs=1) for l,w in sendas]).difference(RU).difference(VE).difference(AG).difference(sea)
SU=bb.difference(RU).difference(AG).difference(sea)
def celdas(k,X):
  x0,y0,x1,y1=bb.bounds
  for i in range(int(x0//300),int(x1//300)+1):
    for j in range(int(y0//300),int(y1//300)+1):
      for p in polys(X.intersection(box(i*300,j*300,i*300+300,j*300+300))):
        p=set_precision(p.simplify(.12),.1)
        for q in polys(p):O[k].append([flat(q.exterior.coords[:-1])]+[flat(h.coords[:-1]) for h in q.interiors])
O['calzada']=[]
for k,X in(('calzada',RU),('vereda',VE),('suelo',SU),('senda',SE)):celdas(k,X)
vg=unary_union([Polygon(list(zip(a[::2],a[1::2]))).buffer(0) for a in O['verde']]).difference(RU).difference(AG).difference(ED);O['verde']=[];celdas('verde',vg)
ag=unary_union([Polygon(list(zip(a[::2],a[1::2]))).buffer(0) for a in O['arena']]).difference(RU).difference(AG);O['arena']=[];celdas('arena',ag)
# --- autos estacionados junto al cordon, lejos de esquinas y cruces
ends=STRtree([Point(c) for l,_ in roads for c in(l.coords[0],l.coords[-1])]+cruce)
for l,wd in roads:
  if wd in(6.5,8):
    for side in((1,-1) if wd==8 else(1,)): # en calles angostas se estaciona de un solo lado
      s=9.0
      while s<l.length-9:
        a,b=l.interpolate(s),l.interpolate(s+.5);L=a.distance(b) or 1;q=Point(a.x-(b.y-a.y)/L*side*(wd/2-1.05),a.y+(b.x-a.x)/L*side*(wd/2-1.05))
        if rn.random()<.42 and not len(ends.query(q.buffer(8),predicate='intersects')):O['estac']+=[r1(q.x),r1(q.y),round(math.atan2(b.y-a.y,b.x-a.x),2)]
        s+=5.6
# --- alumbrado de calles (estimado): un poste cada 32 m, alternando lados, al fondo de la vereda
noluz=unary_union([RU.buffer(.3),AG.buffer(.5),ED.buffer(.5)]);from shapely.prepared import prep
noluz=prep(noluz);puestos=[]
for l,wd in roads:
  if wd<6.5:continue
  s=9.0;side=1
  while s<l.length-4:
    a,b=l.interpolate(s),l.interpolate(min(l.length,s+.5));L=a.distance(b) or 1
    for sd in(side,-side):
      nx,ny=-(b.y-a.y)/L*sd,(b.x-a.x)/L*sd;q=Point(a.x+nx*(wd/2+1.75),a.y+ny*(wd/2+1.75))
      if bb.contains(q) and not noluz.intersects(q) and all(abs(q.x-u[0])>17 or abs(q.y-u[1])>17 for u in puestos[-400:]):puestos.append((q.x,q.y));O['luces']+=[r1(q.x),r1(q.y),round(math.atan2(-ny,-nx),2)];break
    s+=32;side=-side
# --- mobiliario
envia=prep(unary_union([RU.buffer(-.2),AG]))
for _,r in rd('infrastructure').iterrows():
  p=M(r.geometry);c=r['class']
  if p.geom_type!='Point' or not bb.contains(p):continue
  k={'crossing':'cruces','traffic_signals':'semaforos','bus_stop':'paradas'}.get(c)
  if k:
    l,wd,q,an=ang(p)
    if q.distance(p)<14:
      if k=='cruces':O[k].append([r1(q.x),r1(q.y),round(an,2),wd])
      else: # siempre en la vereda, del lado del punto original, con el frente hacia la calle
        t=(p.y-q.y)*math.cos(an)-(p.x-q.x)*math.sin(an);sd=1 if t>.4 else -1;c0=l.project(p)
        for ds,z in [(ds,z) for ds in(0,5,-5,8,-8,11,-11,14,-14,18,-18) for z in(sd,-sd)]:
          if not 0<=c0+ds<=l.length:continue
          e=l.interpolate(c0+ds);a,b=l.interpolate(max(0,c0+ds-1)),l.interpolate(min(l.length,c0+ds+1));an2=math.atan2(b.y-a.y,b.x-a.x);o=z*(wd/2+(1.45 if k=='paradas' else .45));x,y=e.x-math.sin(an2)*o,e.y+math.cos(an2)*o
          if not envia.contains(Point(x,y)) and all(math.dist((x,y),u[:2])>2.5 for u in O[k]):O[k].append([r1(x),r1(y),round(an2+(0 if z>0 else math.pi),2)]);break
# --- lugares y vidriera sobre la fachada que mira a la calle
G={'comer':'restaurant casual_eatery cafe coffee_shop fast_food_restaurant bar food_and_beverage_store',
'compras':'fashion_and_apparel_store hardware_home_and_garden_store electronics_store shopping flowers_and_gifts_store sporting_goods_store animal_and_pet_store personal_care_and_beauty_store arts_crafts_and_hobby_store books_music_and_video_store specialty_store warehouse_club_store vehicle_parts_store',
'salud':'dental_clinic pharmacy_and_drug_store hospital health_care complementary_and_alternative_medicine physical_medicine_and_rehabilitation diagnostics_imaging_or_lab_service outpatient_care_facility vision_or_eye_care_clinic specialized_health_care behavioral_or_mental_health_clinic reproductive_perinatal_and_womens_care',
'belleza':'personal_or_beauty_service wellness_service gym fitness_studio sport_or_fitness_facility',
'dormir':'hotel lodging private_lodging resort',
'paseo':'park beach historic_site art_gallery cultural_center garden stadium_arena arts_and_entertainment music_venue sports_and_recreation',
'ciudad':'government_office social_or_community_service jewish_place_of_worship religious_organization community_center place_of_learning preschool elementary_school specialty_school education civic_organization senior_living_facility bank_or_credit_union gas_station family_service'}
CG={c:k for k,v in G.items() for c in v.split()};ARR=json.load(open(R/'data/arreglos.json'));LU=[];used={};seen=set()
def pon(n,g,c,p,tel='',web='',ad='',ap=0,en='',mira=None):
  front=None;i=int(BT.nearest(p))
  if not ap and geo[i].distance(p)<18 and g in('comer','compras','salud','belleza','servicios','dormir','gobierno') and not c.startswith('o.'):
    cs=list(geo[i].exterior.coords);bestE=None
    for a,b in zip(cs,cs[1:]):
      L=math.dist(a,b)
      if L<6:continue
      e=LineString([a,b]);m=e.interpolate(.5,normalized=True);l,wd=roads[RT.nearest(m)]
      sc=l.distance(m)+.35*e.distance(p) if not mira else m.distance(Point(mira))-1000
      if bestE is None or sc<bestE[0]:bestE=(sc,e,L,a,b)
    if bestE and bestE[0]<40:
      _,e,L,a,b=bestE;s0=e.project(p);slots=[2.9+5.4*k for k in range(int((L-.4)//5.4)) ] or [L/2]
      for s in sorted(slots,key=lambda s:abs(s-s0)):
        u=(i,a,round(s,1))
        if u not in used:used[u]=1;q=e.interpolate(s);front=[r1(q.x),r1(q.y),round(math.atan2(b[1]-a[1],b[0]-a[0]),3)];break
  LU.append([n,g,c,r1(p.x),r1(p.y),tel,web,ad,front,round(p.y/KY+LAT,6),round(p.x/KX+LON,6)]+([ap,en] if ap or en else []))
# edificios publicos del directorio municipal
for k,v in SV['sitios'].items():pon(v['n']['he'],'gobierno','sitio:'+k,Point(v['x'],v['y']),ad=v['dir'],mira=v.get('mira'))
# negocios de Overture; los que quedaron en un punto generico se reubican por su direccion o se marcan (ap=1)
PLA=[]
for _,r in rd('place').sort_values('confidence',ascending=False).iterrows():
  n=nm(r['names']);p=M(r.geometry);c=nn(r['basic_category']) or ''
  if not n or r['confidence']<.6 or not bb.contains(p) or c=='river':continue
  n=n.strip()
  if n in ARR and ARR[n] is None:continue
  uno=lambda v:v[0] if v is not None and len(v) else ''
  we=uno(r['websites']);PLA.append((n,c,p,uno(r['phones']) or '',we if str(we).startswith('http') else '',(uno(r['addresses']) or {}).get('freeform') or ''))
ubica,GEN=direcciones.crear(O['rotulos'],O['calles'],[(l[5],r1(l[2].x),r1(l[2].y)) for l in PLA]);mov=dud=0
for n,c,p,tel,we,ad in PLA:
  ap=0
  if (r1(p.x),r1(p.y)) in GEN:
    u=ubica(ad)
    if u:p=Point(u[0],u[1]);mov+=1
    else:ap=1;dud+=1
  key=(n.lower(),round(p.x/40),round(p.y/40))
  if key in seen or ap and any(l[0]==n for l in LU):continue
  seen.add(key)
  pon(n,ARR.get(n) or ('ciudad' if 'station' in c or 'רכבת' in n or 'railway' in n.lower() else CG.get(c,'servicios')),'' if n in ARR else c,p,tel,we,ad,ap)
# servicios publicos y espacios estables de OpenStreetMap (comercios no: cambian y ya vienen de Overture)
SIN={'toilets':'util','drinking_water':'util','parking':'util','charging_station':'util','atm':'util','public_bookcase':'paseo','playground':'paseo','dog_park':'paseo','lifeguard':'paseo','viewpoint':'paseo','school':'ciudad','kindergarten':'ciudad','fire_station':'ciudad','post_office':'servicios'}
CON={'police':'ciudad','place_of_worship':'ciudad','community_centre':'ciudad','hospital':'salud','clinic':'salud','fuel':'servicios','cinema':'paseo','sports_centre':'paseo','park':'paseo','artwork':'paseo','archaeological_site':'paseo'}
tok=lambda s:{w[1:] if len(w)>3 and w[0]=='ה' else w for w in re.sub(r"[^\w ]",'',(s or '').lower()).replace('וו','ו').split() if len(w)>2 and w not in('בית','ספר','ביס','תחנת','נהריה','בית כנסת','כנסת','גן','מרכז','תיכון','nahariya','school','the','קניון','משטרת','משטרה','police')}
osm=[]
for e in OSM:
  t=e['tags'];k=next((t[q] for q in('amenity','leisure','emergency','tourism','historic') if t.get(q) in SIN or t.get(q) in CON),None);p=osmxy(e);n=re.sub('[\u200e\u200f]','',t.get('name') or '').strip()
  if not k or not bb.contains(p) or t.get('access')=='private' or (k in CON and not n):continue
  osm.append((not n,k,n,t.get('name:en') or '',p,t.get('phone') or ''))
ya=len(LU)
for sn,k,n,e,p,tel in sorted(osm,key=lambda o:o[0]):
  if k=='hospital' and 'קופ' in n:k='clinic'
  du=next((l for l in LU if len(l)>11 and l[11] and len(tok(n)&tok(l[0]))>1),None)
  if du:du[3:5]=[r1(p.x),r1(p.y)];du[9:]=[round(p.y/KY+LAT,6),round(p.x/KX+LON,6)];continue
  cl='o.'+k;d=lambda l:math.dist((p.x,p.y),l[3:5]);pol=k=='police' and any('משטר' in l[0] and d(l)<200 for l in LU)
  if n and e:
    for l in LU:
      if len(l)==11 and d(l)<300 and tok(n)&tok(l[0]) and l[1]==(SIN.get(k) or CON[k]):l+=[0,e]
  if pol or any(l[2]==cl and d(l)<(150 if k in('school','kindergarten') and sn else 25 if sn else 60) for l in LU) or n and any(d(l)<300 and (len(tok(n)&tok(l[0]))>1 or tok(n)&tok(l[0]) and (l[1]==(SIN.get(k) or CON[k]) or l[1] in('ciudad','servicios','paseo'))) for l in LU if len(l)<12 or not l[11]):continue
  pon(n,SIN.get(k) or CON[k],cl,p,tel,en=e)
# lugares sumados a mano desde su pagina oficial; van al final para no mover a los demas
for s in json.load(open(R/'data/sumados.json'))['l']:
  pon(s['n'],s['g'],s['c'],M(Point(s['lon'],s['lat'])),s['tel'],s['web'],s['dir'],en=s['en'])
  if s.get('suelto'):LU[-1][8]=None
print('reubicados',mov,'sin ubicacion segura',dud,'puntos genericos',len(GEN),'sumados de OSM',len(LU)-ya)
for i,p in enumerate(geo):
  if p.area<70:continue
  cs=list(p.exterior.coords);B=None
  for a,b in zip(cs,cs[1:]):
    L=math.dist(a,b)
    if L<4:continue
    m=Point((a[0]+b[0])/2,(a[1]+b[1])/2);d=roads[RT.nearest(m)][0].distance(m)
    if B is None or d<B[0]:B=(d,a,b,L)
  if not B:continue
  d,a,b,L=B;oc=[u[2] for u in used if u[0]==i and u[1]==a]
  for s in sorted([L*k/12 for k in range(2,11)],key=lambda s:abs(s-L/2)):
    if all(abs(s-o)>3.7 for o in oc):O['puertas'].append([r1(a[0]+(b[0]-a[0])*s/L),r1(a[1]+(b[1]-a[1])*s/L),round(math.atan2(b[1]-a[1],b[0]-a[0]),3),i]);break
PL=unary_union([Point(l[8][0],l[8][1]).buffer(6.5,quad_segs=3) for l in LU if l[8]]).buffer(3,quad_segs=2).buffer(-3,quad_segs=2)
celdas('vereda',PL.difference(unary_union([RU,AG,VE,ED])))
def dump(f,o):open(R/'data'/f,'w').write(o)
j=lambda v:json.dumps(v,ensure_ascii=False,separators=(',',':'))
dump('ciudad.json','{\n'+',\n'.join(f'"{k}":'+(j(v) if k in('estac','luces') else '[\n'+',\n'.join(map(j,v))+'\n]') for k,v in O.items())+'\n}')
dump('lugares.json','[\n'+',\n'.join(map(j,LU))+'\n]')
print({k:len(v) for k,v in O.items()},'lugares',len(LU),'con vidriera',sum(1 for l in LU if l[8]),'con telefono',sum(1 for l in LU if l[5]))
from collections import Counter;print(Counter(l[1] for l in LU))
