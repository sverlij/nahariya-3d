// GET /api/fichas: solo los cambios ya aprobados. Sin contactos ni propuestas pendientes
import {almacen,activo} from './_almacen.mjs';import {json} from './_comun.mjs';
export async function GET(){const h={'Access-Control-Allow-Origin':'*','Cache-Control':'public, max-age=30','Vercel-CDN-Cache-Control':'max-age=60, stale-while-revalidate=600'};if(!activo())return json({activo:false,l:[]},200,h);
  try{return json({activo:true,l:(await almacen('ficha.lista')).map(({n,c,t})=>({n,c,t}))},200,h)}catch(e){console.error('fichas',e.message);return json({activo:false,l:[]},200,{'Access-Control-Allow-Origin':'*'})}}
