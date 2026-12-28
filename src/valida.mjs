// Reglas de una propuesta de cambios. Las usan la pagina (para avisar antes de enviar) y el servidor (que decide)
export const IDI=['es','he','en','ru','fr'],ACC=['ver','llamar','wa','ruta','web','compartir'];
const HM=/^([01]\d|2[0-3]):[0-5]\d$|^24:00$/,texto=(x,n)=>typeof x==='string'?x.replace(/[\u0000-\u001f\u007f\u200e\u200f\u202a-\u202e\u2066-\u2069<>]/g,' ').replace(/\s+/g,' ').trim().slice(0,n):'';
// 04-..., 05x-..., 1-700-... o *1234 -> como lo guarda el mapa
export function telefono(x){const s=String(x||'').trim();if(/^\*\d{3,5}$/.test(s))return s;let d=s.replace(/[\s().-]/g,'');if(!/^\+?\d+$/.test(d))return null;d=d.replace(/^\+?972/,'0').replace(/^00/,'0');return/^0(5\d|7\d)\d{7}$|^0[23489]\d{7}$/.test(d)?'+972'+d.slice(1):/^1[578]00\d{6}$|^1599\d{6}$/.test(d)?'+972'+d:null}
export function sitio(x){try{const u=new URL(/^https?:\/\//i.test(x)?x:'https://'+x);return u.protocol==='https:'&&/^[^.]+(\.[^.]+)+$/.test(u.hostname)&&!u.username&&u.href.length<=300?u.href:null}catch{return null}}
// c: {tel,wa,web,dir,d,idi,h,cerro}. h: siete dias (domingo primero), cada uno [] si cierra o [[abre,cierra],...]
export function cambios(c){const o={},e=[];if(!c||typeof c!=='object')return{o,e:['nada']};
  if(c.tel){const t=telefono(c.tel);t?o.tel=t:e.push('tel')}if(c.wa){const t=telefono(c.wa);t&&/^\+9725/.test(t)?o.wa=t.slice(1):e.push('wa')}if(c.web){const w=sitio(String(c.web).trim());w?o.web=w:e.push('web')}
  const dir=texto(c.dir,120),d=texto(c.d,400);if(dir)o.dir=dir;if(d){o.d=d;o.dl=IDI.includes(c.dl)?c.dl:'es'}
  if(Array.isArray(c.idi)&&c.idi.length){const l=IDI.filter(k=>c.idi.includes(k));if(l.length)o.idi=l}
  if(c.h!=null){const ok=Array.isArray(c.h)&&c.h.length===7&&c.h.every(q=>Array.isArray(q)&&q.length<=3&&q.every(r=>Array.isArray(r)&&r.length===2&&HM.test(r[0])&&HM.test(r[1])&&r[0]!==r[1]));ok?o.h=c.h.map(q=>q.map(r=>[r[0],r[1]])):e.push('hor')}
  if(c.cerro===true)o.cerro=true;if(!Object.keys(o).length&&!e.length)e.push('nada');return{o,e}}
export const contacto=x=>{const s=texto(x,120);return s.length>=5?s:null};export const nota=x=>texto(x,300);
export const esSlug=x=>typeof x==='string'&&x.length<=90&&/^[a-z0-9]+(-[a-z0-9]+)*$/.test(x);
