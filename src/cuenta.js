// Estadisticas anonimas: que negocios se abren y que botones se tocan, una vez por visita. Sin cookies, identificadores ni ubicacion.
// Si el navegador pide no ser seguido, no se manda nada
import {BASE} from './negocios.js';
const V=new Map(),no=navigator.globalPrivacyControl||navigator.doNotTrack==='1';let act=null;
export const anota=(l,a='ver')=>{const n=l&&!l.emb&&!l.s&&!l.vh&&!l.st&&!l.rf&&l.id;if(a==='ver')act=n||null;if(n&&!no)V.has(n+'|'+a)||V.set(n+'|'+a,[n,a,0])};
const envia=()=>{const l=[...V.values()].filter(v=>!v[2]);if(!l.length)return;l.forEach(v=>v[2]=1);try{navigator.sendBeacon(BASE+'/api/cuenta',JSON.stringify(l.map(v=>v.slice(0,2))))}catch{}};
document.addEventListener('visibilitychange',()=>document.hidden&&envia());addEventListener('pagehide',envia);
// que boton se toco dentro de una ficha
export const mira=(caja,de=()=>act)=>caja.addEventListener('click',e=>{const a=e.target.closest('a,button'),n=a&&de(e);if(!n)return;const u=a.getAttribute('href')||'';const k=u.startsWith('tel:')?'llamar':/^https:\/\/wa\.me\/\d/.test(u)?'wa':/google\.com\/maps\/dir|waze\.com/.test(u)?'ruta':a.classList.contains('cp')?'compartir':/^https?:/.test(u)&&!/google\.com\/maps|overture|openstreetmap|nana\.org/.test(u)?'web':'';if(k)anota({id:n},k)},true);
