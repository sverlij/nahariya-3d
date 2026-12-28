// Donde se guardan propuestas, fichas aprobadas y cuentas. En produccion: un webhook privado de n8n (ALMACEN_URL y ALMACEN_CLAVE, variables de entorno).
// En la computadora: un archivo local que no va a git. Sin configurar, todo esto queda apagado y el mapa sigue igual
import {readFile,writeFile,mkdir,rename} from 'node:fs/promises';import {randomUUID} from 'node:crypto';
const U=process.env.ALMACEN_URL,K=process.env.ALMACEN_CLAVE,LOCAL=process.env.NAHARIYA_LOCAL;
export const activo=()=>!!(U&&K||LOCAL);
async function lejos(op,datos={}){const r=await fetch(U,{method:'POST',headers:{'Content-Type':'application/json','x-clave':K},body:JSON.stringify({op,datos}),signal:AbortSignal.timeout(15e3)});if(!r.ok)throw Error('almacen '+r.status);const j=await r.json();if(!j||j.ok!==true)throw Error('almacen '+op);return j.r}
let cola=Promise.resolve();
const cerca=(op,d={})=>cola=cola.catch(()=>{}).then(async()=>{let B;try{B=JSON.parse(await readFile(LOCAL,'utf8'))}catch{B={propuestas:[],fichas:{},cuentas:{}}}let r=null,cambia=true;
  if(op==='propuesta.nueva')B.propuestas.push(d);else if(op==='propuesta.lista'){r=B.propuestas;cambia=false}else if(op==='propuesta.resuelve')B.propuestas=B.propuestas.filter(p=>p.id!==d.id);
  else if(op==='ficha.lista'){r=Object.values(B.fichas);cambia=false}else if(op==='ficha.guarda')B.fichas[d.n]=d;else if(op==='ficha.quita')delete B.fichas[d.n];
  else if(op==='cuenta.suma')for(const[n,a,k]of d.l){const c=d.dia+'|'+n+'|'+a;B.cuentas[c]=(B.cuentas[c]||0)+k}else if(op==='cuenta.lista'){r=Object.entries(B.cuentas).map(([c,k])=>[...c.split('|'),k]).filter(c=>c[0]>=d.desde);cambia=false}else throw Error('op '+op);
  if(cambia){await mkdir(new URL('.','file:///'+LOCAL.replace(/\\/g,'/')),{recursive:true});await writeFile(LOCAL+'.tmp',JSON.stringify(B));await rename(LOCAL+'.tmp',LOCAL)}return r});
export const almacen=(op,d)=>U&&K?lejos(op,d):cerca(op,d);export const nuevoId=()=>randomUUID();
