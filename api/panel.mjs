// /api/panel: solo para Marcos, con la clave de PANEL_CLAVE (variable de entorno, 16 letras o mas)
import {almacen,activo} from './_almacen.mjs';import {json,cuerpo,clave,freno,quien,slugs,diaIL} from './_comun.mjs';import {cambios} from '../src/valida.mjs';
const entra=q=>{if(!activo()||!process.env.PANEL_CLAVE)return json({ok:false,e:'apagado'},503);const k='k'+quien(q);if(!clave(q))return freno(k,8,6e5)?json({ok:false,e:'espera'},429):json({ok:false,e:'clave'},401);return null};
export async function GET(q){const no=entra(q);if(no)return no;try{const[p,f,c]=await Promise.all([almacen('propuesta.lista'),almacen('ficha.lista'),almacen('cuenta.lista',{desde:diaIL(Date.now()-29*864e5)})]);return json({ok:true,propuestas:p,fichas:f,cuentas:c})}catch(e){console.error('panel',e.message);return json({ok:false,e:'falla'},502)}}
export async function POST(q){const no=entra(q);if(no)return no;const x=await cuerpo(q);if(!x)return json({ok:false,e:'datos'},400);
  try{if(x.accion==='quitar'){if(!(await slugs()).has(x.n))return json({ok:false,e:'datos'},400);await almacen('ficha.quita',{n:x.n});return json({ok:true})}
    const p=(await almacen('propuesta.lista')).find(p=>p.id===x.id);if(!p)return json({ok:false,e:'noesta'},404);
    if(x.accion==='aprobar'){const pide=Object.fromEntries(Object.entries(p.c).filter(([k])=>Array.isArray(x.campos)&&x.campos.includes(k)));if(pide.d)pide.dl=p.c.dl;const{o,e}=cambios(pide);if(e.length)return json({ok:false,e:'datos'},400);
      const a=(await almacen('ficha.lista')).find(f=>f.n===p.n);await almacen('ficha.guarda',{n:p.n,c:{...a?.c,...o},t:new Date().toISOString()})}else if(x.accion!=='rechazar')return json({ok:false,e:'datos'},400);
    // al resolver se borra la propuesta con su contacto
    await almacen('propuesta.resuelve',{id:p.id});return json({ok:true})}catch(e){console.error('panel',e.message);return json({ok:false,e:'falla'},502)}}
