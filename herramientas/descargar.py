"""Baja los datos abiertos de Nahariya a fuentes/: Overture Maps (S3 publico) y OpenStreetMap (Overpass).
Uso: python herramientas/descargar.py [version, p. ej. 2026-12-16.0]   Requiere: pyarrow"""
import os,sys,json,time,pathlib,urllib.request,urllib.parse,pyarrow.dataset as ds,pyarrow.compute as pc,pyarrow.parquet as pq
from pyarrow import fs
from concurrent.futures import ThreadPoolExecutor
V=sys.argv[1] if len(sys.argv)>1 else '2026-12-16.0'
BB=(35.075,32.985,35.115,33.030)
OUT=pathlib.Path(__file__).parent.parent/'fuentes';OUT.mkdir(exist_ok=True)
kw={'proxy_options':os.environ['HTTPS_PROXY']} if os.environ.get('HTTPS_PROXY') else {}
if os.environ.get('SSL_CERT_FILE'):kw['tls_ca_file_path']=os.environ['SSL_CERT_FILE']
s3=fs.S3FileSystem(anonymous=True,region='us-west-2',**kw)
def go(t):
  th,ty=t;d=ds.dataset(f'overturemaps-us-west-2/release/{V}/theme={th}/type={ty}/',filesystem=s3);f=lambda n:pc.field('bbox',n)
  x=d.to_table(filter=(f('xmin')<BB[2])&(f('xmax')>BB[0])&(f('ymin')<BB[3])&(f('ymax')>BB[1]));pq.write_table(x,OUT/f'{ty}.parquet');print(ty,x.num_rows)
with ThreadPoolExecutor(7) as e:list(e.map(go,[('buildings','building'),('transportation','segment'),('base','water'),('base','land_use'),('base','land'),('base','infrastructure'),('places','place')]))
# --- OpenStreetMap: consultas chicas, porque el servidor publico rechaza las grandes
def osm():
  b=f'({BB[1]},{BB[0]+.003},{BB[3]+.005},{BB[2]})';Q=['nwr[amenity]'+b,'nwr[leisure]'+b,f'nwr[tourism]{b};nwr[historic]{b};nwr[emergency]{b}','way[building]["building:levels"]'+b];E={}
  for q in Q:
    for k in range(4):
      try:
        d=urllib.parse.urlencode({'data':f'[out:json][timeout:60];({q};);out tags center;'}).encode()
        with urllib.request.urlopen(urllib.request.Request('https://overpass.kumi.systems/api/interpreter',d,{'User-Agent':'mapa-3d/1.0'}),timeout=70) as r:x=json.loads(r.read().decode('utf8','replace'),strict=False)
        break
      except Exception as e:print('overpass, reintento',k+1,e);time.sleep(15)
    else:return print('OpenStreetMap no respondio; queda fuentes/osm.json anterior')
    for e in x['elements']:E[e['type'],e['id']]=e
  json.dump({'elements':list(E.values())},open(OUT/'osm.json','w'),ensure_ascii=False);print('osm',len(E))
osm()
