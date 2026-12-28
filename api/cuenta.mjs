// POST /api/cuenta: suma anonima por dia, negocio y accion. No recibe ni guarda cookies, identificadores, direcciones ni horas
import {almacen,activo} from './_almacen.mjs';import {json,slugs,cuerpo,freno,quien,diaIL} from './_comun.mjs';import {ACC} from '../src/valida.mjs';
export async function POST(q){if(!activo())return new Response(null,{status:204});const x=await cuerpo(q,6e3);if(!Array.isArray(x))return json({ok:false},400);if(freno('c'+quien(q),40,36e5))return new Response(null,{status:204});
  const S=await slugs(),v=new Set(),l=[];for(const p of x.slice(0,120)){if(!Array.isArray(p)||!S.has(p[0])||!ACC.includes(p[1]))continue;const k=p[0]+'|'+p[1];if(!v.has(k)){v.add(k);l.push([p[0],p[1],1])}}
  if(l.length)try{await almacen('cuenta.suma',{dia:diaIL(),l})}catch(e){console.error('cuenta',e.message)}return new Response(null,{status:204})}
