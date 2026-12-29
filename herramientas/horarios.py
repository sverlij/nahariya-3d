"""Horarios leidos en la pagina propia de cada negocio -> se suman a data/negocios.json.
Lo corre enlaces.py al final (busca a cada negocio por su enlace); tambien se puede correr solo. Reglas: solo la pagina del negocio o de su cadena para esa sucursal; nada de directorios ni de Google Maps
(sus condiciones no permiten copiar horarios). Tiene que coincidir la direccion o el telefono. Lo que la pagina no dice, no se pone.
Dias: 0 domingo a 6 sabado. h: tramos fijos [dias, abre, cierra]; si cierra antes de abrir, pasa la medianoche.
hv: dias en que la hora no es fija; el mapa no dice abierto ni cerrado, salvo dentro de un tramo fijo. hn: aclaraciones (textos.js, MH):
  s,min,hasta  sabado, min minutos despues del Shabat (hasta '' = ultimos clientes) | d,dias,desde  hasta los ultimos clientes
  v,desde  viernes hasta una hora antes del Shabat | c  por ahora solo con cita | t  cambia segun la epoca | g  puede cambiar por la seguridad"""
import json,pathlib,re
R=pathlib.Path(__file__).parent.parent;FECHA='2026-12-29';S=[0,1,2,3,4]
# ids de data/enlaces.json | datos | pagina
H=[
(['bookshop-2b2e'],dict(h=[[S,'09:00','20:00'],[[5],'08:00','15:00']]),'https://www.steimatzky.co.il/storelocator'),
(['good-pharm'],dict(h=[[S,'08:00','21:00'],[[5],'08:00','15:00']]),'https://goodpharm.co.il/רשימת-סניפים-צפון'),
(['department-store-57bb'],dict(h=[[S,'09:00','20:00'],[[5],'09:00','14:00']]),'https://365mashbir.co.il/pages/הסדרי-נגישות-בסניפים'),
(['bank-92d3'],dict(h=[[S,'08:30','15:00']],t=['+972768052310']),'https://www.discountbank.co.il/branches/'),
(['cafe-cafe'],dict(h=[],hv=[0,1,2,3,4,5,6],hn=[['d',S,'08:00'],['v','08:00'],['s',30,'']],t=['+97249512350']),'https://www.cafecafe.co.il/he/company/snifim/view/?ContentID=616'),
# dos paginas del sitio dicen distinto de domingo a miercoles (23:00 y 00:00): va la hora en que coinciden
(['kingkong','king-kong'],dict(h=[[[0,1,2,3],'12:00','23:00'],[[4],'12:00','00:00'],[[5],'11:30','14:30']],hv=[6],hn=[['s',60,'00:00']]),'https://www.kingkong.co.il/branches/nahariya/'),
(['pizzeria-c945'],dict(h=[[S,'11:00','00:00'],[[6],'18:30','00:00']]),'https://yeshpopizza.co.il/צור-קשר/'),
(['diner-9f6c'],dict(h=[[[0,1,2,3],'12:00','23:00'],[[4,6],'12:00','00:00'],[[5],'12:00','00:30']]),'https://alexanderd.co.il/contact/'),
(['burger-place-ec8e'],dict(h=[[[0,5,6],'12:00','00:00'],[[1,2,3,4],'12:00','23:30']]),'https://www.burgus.co.il/nahariya/'),
(['burger-place-b8d2'],dict(h=[[S,'11:00','23:00'],[[5],'11:00','14:30']],hv=[6],hn=[['s',30,'23:00']],t=['+972774345360']),'https://www.iburgerim.co.il/branch/נהריה/'),
(['pizzeria-a25b'],dict(h=[[[0,1,2,3],'11:00','00:00'],[[4],'11:00','01:00'],[[5],'11:00','15:00'],[[6],'19:05','01:00']],hn=[['t']],t=['+9721700506070']),'https://www.pizzahut.co.il/branch/naharya/'),
(['optician-df30'],dict(h=[[S,'08:30','19:30'],[[5],'08:30','14:00']]),'https://www.eye-c-optic.co.il/info-page/אודות'),
(['home-kitchen'],dict(h=[[S,'09:00','19:00'],[[5],'09:00','14:00']]),'https://home-kitchen.co.il/'),
(['car-parts-and-accessories-e88b'],dict(h=[[S,'08:00','16:30'],[[5],'08:00','13:00']]),'https://www.tzlilimeir.co.il/צור-קשר/'),
(['arts-and-crafts-9eb0'],dict(h=[[[0,1,3,4],'08:30','19:00'],[[2,5],'08:30','13:00']]),'https://www.rubin-ltd.co.il/About.html'),
(['furniture-9fd5'],dict(h=[[S,'09:00','19:00'],[[5],'09:00','14:00']]),'https://mdo-f.co.il/'),
(['insoles-and-comfort-shoes-9be8'],dict(h=[[S,'09:00','19:00'],[[5],'09:00','13:00']],hn=[['g']]),'https://www.avidorhc.co.il/en/nahariya/'),
(['vet-1edd','vet-21e6'],dict(h=[[S,'09:00','18:00'],[[5],'09:00','13:00']]),'https://beethoven.vet/מרפאה-וטרינרית-נהריה/'),
(['burger-place-d533','mcdonald-s'],dict(h=[[S,'10:30','22:00'],[[5],'10:00','14:30'],[[6],'18:30','22:30']]),'https://www.mcdonalds.co.il/איתור_מסעדה?store_id=220'),
(['cafe-lalush'],dict(h=[[S,'09:00','23:00'],[[5,6],'08:00','23:00']]),'https://www.cafelalush.info/'),
(['swell'],dict(h=[[S,'10:00','20:00'],[[5],'10:00','13:00']]),'https://www.swellisrael.com/contact/'),
(['hearing-centre-ccd0'],dict(h=[[[0,2,3],'08:00','16:00'],[[1],'08:00','19:00'],[[4],'08:00','15:00']],hn=[['c']]),'https://medton-hedim.co.il/מכון-שמיעה-נהריה/'),
(['opticana'],dict(h=[[S,'09:00','20:00'],[[5],'09:00','14:00']]),'https://www.opticana.co.il/storelocator/index/store/?store=35'),
(['bank-leumi'],dict(h=[[[0,2,4],'08:30','13:30'],[[1,3],'08:30','13:00'],[[1,3],'16:00','18:00']]),'https://www.leumi.co.il/BranchDetails/962_0'),
(['mcdonald-s-gaaton'],dict(h=[[[0,1,2,3,4,6],'10:30','22:00'],[[5],'10:30','21:00']]),'https://www.mcdonalds.co.il/איתור_מסעדה?store_id=315'),
]
def suma():
  p=R/'data/negocios.json';N=json.loads(p.read_text(encoding='utf-8'));I=json.loads((R/'data/enlaces.json').read_text(encoding='utf-8'));HM=re.compile(r'([01]\d|2[0-3]):[0-5]\d$');v=set()
  for o in N['l']:
    if o and 'hf' in o:
      for k in('h','hv','hn','hf'):o.pop(k,None)
  for ids,d,url in H:
    for D,a,b in d['h']:assert D and all(0<=x<7 for x in D) and HM.match(a) and HM.match(b),(ids,D,a,b)
    assert url.startswith('https://'),ids
    for x in range(7): # dos turnos en un dia: en orden y sin pisarse
      q=[t[1:] for t in d['h'] if x in t[0]];assert len(q)<3 and all(a[1]<=b[0] and a[0]<a[1] for a,b in zip(q,q[1:])),(ids,x)
    for i in ids:
      assert I.count(i)==1 and i not in v,i;v.add(i);o=N['l'][I.index(i)];assert o,i
      o.update({k:x for k,x in d.items() if k!='t'},hf=url);o.pop('q',None) # la pagina del negocio confirma que existe en esa direccion
      if 't' in d:o['t']=sorted({*o.get('t',[]),*d['t']})
  N['hd']=FECHA;p.write_text(json.dumps(N,ensure_ascii=False,separators=(',',':')),encoding='utf-8');print('horarios: negocios',len(H),'fichas',len(v),'bytes',p.stat().st_size)
if __name__=='__main__':suma()
