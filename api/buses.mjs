// GET /api/buses -> posiciones reales de buses y trenes dentro del mapa, tomadas de Open Bus Stride (Hasadna, CC BY-SA 4.0).
// Consulta la fuente como mucho una vez por minuto: la respuesta queda en la cache de Vercel y ademas en la memoria de la funcion.
// Los datos de la fuente llegan con atraso: "dato" dice de que hora son. Aqui no se inventa ni se completa ninguna posicion.
const API='https://open-bus-stride-api.hasadna.org.il',CADA=55e3,VENTANA=12*60,CAJA={lat__greater_or_equal:32.985,lat__lower_or_equal:33.03,lon__greater_or_equal:35.07,lon__lower_or_equal:35.115};
const TREN=2; // operador de Rakevet Israel
const pide=async(ruta,q,ms=25e3)=>{const r=await fetch(`${API}/${ruta}?${new URLSearchParams(q)}`,{headers:{'User-Agent':'mapa-3d/1.0',Accept:'application/json'},signal:AbortSignal.timeout(ms)});if(!r.ok)throw Error(`${ruta} ${r.status}`);const j=await r.json();if(!Array.isArray(j))throw Error(ruta+' sin lista');return j};
const seg=x=>Math.round(Date.parse(x)/1e3),dia=ms=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Jerusalem'}).format(ms),iso=ms=>new Date(ms).toISOString();
// "origen-ciudad<->destino/anden-ciudad-1#" -> destino y ciudad
export function destino(largo){const b=(largo||'').split('<->')[1];if(!b)return null;const s=b.replace(/-\d[^-]{0,2}$/,'').trim(),i=s.lastIndexOf('-');if(i<0)return[s,''];return[s.slice(0,i).replace(/\/(הורדה|רציפים.*|תחנה סופית|מרכז)$/,'').trim(),s.slice(i+1).trim()]}
const lineas=new Map();let diaL='';
async function nombres(ids){const hoy=dia(Date.now());if(hoy!==diaL){lineas.clear();diaL=hoy}const faltan=ids.filter(i=>!lineas.has(i));if(!faltan.length)return;
  for(const r of await pide('gtfs_routes/list',{limit:500,line_refs:faltan.join(','),date_from:dia(Date.now()-864e5),date_to:hoy},12e3)){const n=r.route_short_name;lineas.set(r.line_ref,{l:n&&n!=='NaN'?n:null,d:destino(r.route_long_name),o:r.agency_name||null})}}
export async function arma(){
  const ahora=Date.now(),filas=await pide('siri_vehicle_locations/list',{limit:1000,...CAJA,recorded_at_time_from:iso(ahora-45*60e3),order_by:'recorded_at_time desc'});
  let dato=0;const V=new Map();for(const f of filas){const t=seg(f.recorded_at_time);if(!t||t*1e3>ahora+6e4)continue;dato=Math.max(dato,t)}
  for(const f of filas){const t=seg(f.recorded_at_time),v=f.siri_ride__vehicle_ref;if(!t||t<dato-VENTANA||t*1e3>ahora+6e4||!v||!Number.isFinite(f.lat)||!Number.isFinite(f.lon))continue;const k=f.siri_route__operator_ref+':'+v;V.has(k)||V.set(k,[]);V.get(k).push([t,f])}
  // sin buses recientes en Nahariya: o no circula ninguno o la fuente esta caida. Se mira la region para saberlo
  let region=dato;if(ahora/1e3-dato>20*60)try{const r=await pide('siri_vehicle_locations/list',{limit:1,lat__greater_or_equal:32.7,lat__lower_or_equal:33.1,lon__greater_or_equal:34.9,lon__lower_or_equal:35.6,recorded_at_time_from:iso(ahora-45*60e3),order_by:'recorded_at_time desc'},15e3);if(r[0])region=seg(r[0].recorded_at_time)}catch{}
  const ids=[...new Set(filas.map(f=>f.siri_route__line_ref))];try{await nombres(ids)}catch(e){console.error('lineas',e.message)}
  const v=[];for(const[k,l]of V){l.sort((a,b)=>a[0]-b[0]);const tren=l[0][1].siri_route__operator_ref===TREN,viajes=[],p=[],nv=new Map();let u=0;
    for(const[t,f]of l){if(t===u)continue;u=t;const j=f.siri_ride__id;if(!nv.has(j)){nv.set(j,viajes.length);const n=lineas.get(f.siri_route__line_ref);viajes.push({l:n?.l??null,d:n?.d??null,o:n?.o??null,s:seg(f.siri_ride__scheduled_start_time)||null})}p.push([t,+f.lat.toFixed(6),+f.lon.toFixed(6),nv.get(j),f.bearing??0])}
    v.push({id:k,tren,viajes,p})}
  return{ok:true,gen:Math.round(ahora/1e3),dato,region,v}}
let ult=null,cuando=0,enCurso=null;
export async function GET(){
  if(!enCurso&&Date.now()-cuando>CADA)enCurso=arma().catch(async()=>{await new Promise(r=>setTimeout(r,1500));return arma()}).then(d=>{ult=d}).catch(e=>{console.error('buses',e.message);ult=ult?{...ult,fallo:true}:{ok:false,gen:Math.round(Date.now()/1e3),dato:0,region:0,v:[]}}).finally(()=>{cuando=Date.now();enCurso=null});
  if(enCurso)await enCurso;
  // tambien se guarda la respuesta fallida: si la fuente cae, tampoco la golpea cada visitante
  return Response.json(ult,{headers:{'Cache-Control':'public, max-age=20','Vercel-CDN-Cache-Control':`max-age=60${ult.ok&&!ult.fallo?', stale-while-revalidate=240':''}`,'Access-Control-Allow-Origin':'*'}})}
