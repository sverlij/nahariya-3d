import {readFile} from 'node:fs/promises';import {createHash,timingSafeEqual} from 'node:crypto';
export const json=(x,s=200,h={})=>Response.json(x,{status:s,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...h}});
let ids=null;export const slugs=async()=>ids??=new Set((await Promise.all([new URL('../data/enlaces.json',import.meta.url),new URL('../data/religion.json',import.meta.url)].map(async u=>JSON.parse(await readFile(u,'utf8'))))).flatMap(j=>j.l?.map(e=>e.id)||j));
export async function cuerpo(q,max=8e3){const t=await q.text();if(t.length>max)return null;try{return JSON.parse(t)}catch{return null}}
// freno por visitante: solo en memoria, con la direccion resumida y sin guardarla en ningun lado
const M=new Map(),sal=Math.random()+'';export const quien=q=>createHash('sha256').update(sal+(q.headers.get('x-real-ip')||q.headers.get('x-forwarded-for')||'')).digest('base64');
export function freno(k,max,ms){const t=Date.now();if(M.size>5e3)for(const[a,b]of M)if(b.h<t)M.delete(a);let c=M.get(k);if(!c||c.h<t)M.set(k,c={n:0,h:t+ms});return++c.n>max}
export function clave(q){const a=process.env.PANEL_CLAVE||'',b=(q.headers.get('authorization')||'').replace(/^Bearer /,''),z=x=>createHash('sha256').update(x).digest();return a.length>=16&&timingSafeEqual(z(a),z(b))}
export const diaIL=(ms=Date.now())=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Jerusalem'}).format(ms);
