// POST /api/propuesta: un negocio propone cambios. Queda pendiente; nada se publica sin la aprobacion de Marcos en /panel.html
import {almacen,activo,nuevoId} from './_almacen.mjs';import {json,slugs,cuerpo,freno,quien} from './_comun.mjs';import {cambios,contacto,nota} from '../src/valida.mjs';
export async function POST(q){if(!activo())return json({ok:false,e:['apagado']},503);const x=await cuerpo(q);if(!x)return json({ok:false,e:['datos']},400);if(x.trampa)return json({ok:true}); // casilla invisible: solo la llenan los robots
  if(!(await slugs()).has(x.n))return json({ok:false,e:['datos']},400);const{o,e}=cambios(x.c),k=contacto(x.contacto);if(!k)e.push('contacto');if(e.length)return json({ok:false,e},400);
  if(freno('p'+quien(q),6,36e5))return json({ok:false,e:['muchas']},429);
  try{if((await almacen('propuesta.lista')).filter(p=>p.n===x.n).length>=5)return json({ok:false,e:['muchas']},429);await almacen('propuesta.nueva',{id:nuevoId(),n:x.n,c:o,contacto:k,nota:nota(x.nota),t:new Date().toISOString()});return json({ok:true})}catch(e){console.error('propuesta',e.message);return json({ok:false,e:['falla']},502)}}
