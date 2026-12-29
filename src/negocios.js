// Datos de negocios y servicios, sin nada de 3D: los usan el mapa (main.js) y la vista de lista (lista.js)
import {T as TX,LG,CAT,CLAVES,nomCat} from './textos.js';
export const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u0591-\u05c7'’"״׳]/g,'');
// negocios.json y enlaces.json van en el mismo orden que lugares.json
export function arma(LR,NG,SV,ID,RG){
  const LU=LR.map(([n,g0,c,x,y,tel,web,dir,fr,lat,lon,ap,en],i)=>{const nb=NG.l[i]||0,g=nb.g||g0;if(nb.hf)nb.hd=NG.hd;return{id:ID[i],n,g,c,x,y,tel,web,dir:dir.trim(),fr,lat,lon,ap,en,nb,ru:NG.rubros[nb.r],of:(nb.c||[]).map(k=>NG.ofrece[k]),color:CAT[g],st:c.startsWith('sitio:')?SV.sitios[c.slice(6)]:null}});
  const SE=SV.servicios.map(s=>({id:'s-'+s.id,s,g:'gobierno',c:'',color:CAT.gobierno,lu:LU.find(l=>s.s&&l.c==='sitio:'+s.s)}));
  if(RG)religion(LU,RG);for(const l of LU)if(l.st)l.ser=SE.filter(e=>e.lu===l);
  LU.forEach(indexa);SE.forEach(l=>l.idx=norm(LG.map(k=>l.s.n[k]).join(' '))+' | '+norm(l.s.k+' '+LG.map(k=>l.s.d[k]).join(' ')));return{LU,SE}}
// servicios religiosos: cada entrada de religion.json completa un lugar que ya estaba o suma uno nuevo. Israel usa hora de verano cuando va 3 horas delante de UTC
const verano=()=>{const f=new Date();return(+ahora(f)[1].slice(0,2)-f.getUTCHours()+24)%24===3};
function religion(LU,R){const V=verano(),por=new Map(LU.map(l=>[l.id,l])),fu={gen:'genizah',mikm:'mikvaot',mikh:'mikvaot',kelim:'mikvaot',sina:'sinagogas',yesh:'sinagogas'};
  for(const l of LU)if(R.rubros.includes(l.ru?.[2])||l.c==='o.place_of_worship'){l.g='religion';l.color=CAT.religion}
  for(const e of R.l){let l=por.get(e.id);const ov=l?.tel&&!e.tel;if(!l){l={id:e.id,n:'',x:e.x??0,y:e.y??0,tel:'',web:'',dir:'',fr:null,lat:e.lat,lon:e.lon,ap:e.q?0:1,en:'',nb:{},of:[],st:null};LU.push(l);por.set(e.id,l)}
    const rito=(e.r||[]).map(k=>R.ritos[k]),of=fu[e.t]&&R.oficial[fu[e.t]],kw=[R.claves[e.t],l.n,l.en,...rito.flatMap(Object.values),...Object.values(e.nota||{})].join(' ');
    Object.assign(l,{g:'religion',c:'religion',color:CAT.religion,rg:{...e,rito,f:[[R.fuente.nombre,R.fuente.url],...(of?[['mdnahariya.co.il',of]]:[]),...(ov?[['Overture Maps','https://overturemaps.org']]:[])],of:e.t==='sina'&&of,fecha:R.oficial.fecha},ru:LG.map(k=>R.tipos[e.t][k]),kw,n:e.n.he,nom:e.n,en:e.n.en});
    if(e.tel)l.tel=e.tel;if(e.web)l.web=e.web;if(e.dir){l.dir=e.dir;l.dirL=e.dirL}l.nb={...(l.nb||{}),q:0};if(e.obra)l.nb.h=[];
    if(e.h)Object.assign(l.nb,{h:V&&e.hz||e.h,hv:e.hv,hn:e.hn,hf:e.hf,hd:R.oficial.fecha},e.hz&&{ho:[V?'inv':'ver',V?e.h:e.hz]})}
  for(const a in R.alias){const l=por.get(a),b=por.get(R.alias[a]);if(!l||!b)continue;(b.al??=[]).push(a);b.kw+=' '+l.n+' '+l.en;LU.splice(LU.indexOf(l),1)}}
export const refugios=(RJ,MJ)=>[...RJ.lista,...MJ.lista].map(r=>({rf:r,g:'refugio',c:r.t?'migunit':'refugio',n:r.a,en:r.e,x:r.x??0,y:r.y??0,dir:r.a,lat:r.la,lon:r.lo,ap:r.q?0:1,color:r.t?'#d9730d':CAT.refugio})).map(indexa);
export function indexa(l){l.idx=norm(l.st?LG.map(k=>l.st.n[k]).join(' '):l.n||l.c.startsWith('o.')&&LG.map(k=>TX[k].O[l.c.slice(2)]).join(' ')||'')+' '+norm([l.en,...Object.values(l.nom||{})].filter(Boolean).join(' '))+' | '+norm(l.dir+' '+(l.kw||'')+' '+Object.values(l.dirL||{}).join(' ')+' '+(l.rf?.n||'')+' '+(l.rf?.l||[]).join(' ')+' '+(CLAVES[l.c]||'')+' '+(l.st?LG.map(k=>l.st.n[k]).join(' '):'')+' '+LG.map(k=>nomCat(TX[k],l.g)).join(' ')+' '+(l.ru||[]).join(' ')+' '+(l.of||[]).flat().join(' ')+' '+(l.nb?.d||[]).join(' '));
  l.irx=norm([...(l.ru||[]),...(l.of||[]).flat()].join(' '));return l}

// ---- horarios, siempre con la hora de Israel. Tramo: [dias 0 domingo a 6 sabado, abre, cierra]; si cierra antes de abrir, pasa la medianoche
const fmt=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Jerusalem',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
export const ahora=(f=new Date())=>{const p=Object.fromEntries(fmt.formatToParts(f).map(x=>[x.type,x.value]));return[['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(p.weekday),p.hour+':'+p.minute]};
export const tramo=(hs,[d,m]=ahora())=>hs.find(([D,a,b])=>b>a?D.includes(d)&&a<=m&&m<b:D.includes(d)&&m>=a||D.includes((d+6)%7)&&m<b);
// true abierto, false cerrado, null sin confirmar. nb.hv: dias sin hora fija, en que fuera de los tramos no se puede saber
export const estado=(nb,a=ahora())=>tramo(nb.h,a)?true:nb.hv?.includes(a[0])?null:false;
const sinH=nb=>{for(const k of['hv','hn','hf','ho'])delete nb[k]};
// un edificio esta abierto si atiende alguna de sus oficinas; una linea telefonica de 24 horas no cuenta
export function abierto(l,a=ahora()){if(l.ser){const r=l.ser.filter(e=>!e.s.h24).map(e=>abierto(e,a));return r.includes(true)?true:r.includes(false)?false:null}
  const s=l.s;if(s)return s.h24?true:s.h?!!tramo(s.h,a):null;return l.nb?.h?estado(l.nb,a):null}
export const idiomas=l=>l.nb?.idi?.length?l.nb.idi:null;

// ---- busqueda y filtros: una sola regla para el mapa y la lista. f={q,cat,ab,idi}
export const palabras=q=>norm(q.trim()).split(/\s+/).filter(Boolean);
export function filtra(todo,f){const ws=palabras(f.q||''),a=ahora(),base=todo.filter(l=>(!l.cerro||ws.length)&&(!f.cat||l.g===f.cat)&&ws.every(w=>l.idx.includes(w))),r=[];let sinH=0,sinI=0;
  for(const l of base){const ab=f.ab?abierto(l,a):true,id=f.idi?idiomas(l):1;if(ab===null&&l.g!=='refugio'&&l.g!=='util')sinH++;if(!id&&l.g!=='refugio'&&l.g!=='util')sinI++;if(ab&&id&&(!f.idi||id.includes(f.idi)))r.push(l)}return{r,sinH,sinI}}
// vale mas una palabra que empieza asi que un pedazo del medio (pan: Panaderia antes que Ulpan); lejos(l) desempata
export function ordena(r,q0,lejos){const q=norm(q0.trim()),ws=palabras(q0),en=(x,q)=>!x?0:(' '+x).includes(' '+q)?-1:x.includes(q)?-.3:0,pt=l=>(l.rf?.n&&ws.includes(l.rf.n+'')?-2e6:0)+(q&&l.idx.startsWith(q)?-1e6:0)+(q?en(l.idx.split(' | ')[0],q)*1e5+en(l.irx,q)*6e4:0)+(l.nb?.ok?-2e4:0)+(l.s?-5e4:l.ap?9e4:lejos(l));return r.map(l=>[pt(l),l]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])}

// ---- fichas de la planilla de Marcos, por n8n. Mandan sobre los datos publicos. Si no responde, el mapa sigue igual
const API='https://n8n-n8n.v8idxg.easypanel.host/webhook/nahariya-negocios',GR={health:'salud',food:'comer',supermarket:'compras',home:'compras',services:'servicios',transport:'servicios'},DIA=['sun','mon','tue','wed','thu','fri','sat'];
const HM=/^([01]\d|2[0-3]):[0-5]\d$|^24:00$/,solo=x=>{let d=String(x||'').replace(/\D/g,'');return d.startsWith('972')?d.slice(3):d.replace(/^0/,'')};
export async function planilla(){try{const r=await fetch(API,{signal:AbortSignal.timeout(8000)});if(!r.ok)return[];const j=await r.json();return Array.isArray(j.negocios)?j.negocios:[]}catch{return[]}}
// ---- cambios propuestos por los negocios y aprobados por Marcos (/api/fichas). La copia de GitHub Pages usa el servidor de Vercel
export const BASE=/^(localhost|127\.|.*\.vercel\.app$)/.test(location.hostname)?'':'https://nahariya-3d.vercel.app';
export async function fichas(){try{const r=await fetch(BASE+'/api/fichas',{signal:AbortSignal.timeout(8000)});if(!r.ok)return{activo:false,l:[]};const j=await r.json();return{activo:j.activo===true,l:Array.isArray(j.l)?j.l:[]}}catch{return{activo:false,l:[]}}}
export function semana(h){const o=[];h.forEach((q,i)=>{for(const[a,b]of q){const e=o.find(e=>e[1]===a&&e[2]===b);e?e[0].push(i):o.push([[i],a,b])}});return o}
export function aplica(LU,l){let k=0;const m=new Map(LU.map(x=>[x.id,x]));for(const{n,c}of l){const x=m.get(n);if(!x||!c||x.st)continue;const nb={...(x.nb||{}),ok:1,q:0};if(c.tel){x.tel=c.tel;nb.t=[]}if(c.wa)nb.wa=c.wa;if(c.web&&/^https:/.test(c.web)){x.web=c.web;nb.w=''}if(c.dir){x.dir=c.dir;x.dirL=null}if(c.idi)nb.idi=c.idi.filter(k=>LG.includes(k));if(c.d)nb.d=LG.map(()=>c.d);if(c.h){nb.h=semana(c.h);sinH(nb)}x.cerro=!!c.cerro;x.nb=nb;indexa(x);k++}return k}
export function encaja(LU,lista){let n=0;for(const b of lista){if(!b||typeof b.id!=='string'||!b.name?.es||!GR[b.category]||!b.address)continue;
    const nom=new Set(Object.values(b.name).filter(Boolean).map(norm)),tel=[b.phone,b.whatsapp].map(solo).filter(x=>x.length>=8),neg=LU.filter(l=>!l.st&&!l.rf&&!l.c.startsWith('o.'));
    // el mismo negocio: mismo enlace, o mismo telefono, o mismo nombre; nunca se adivina si hay mas de uno posible
    const uno=f=>{const c=neg.filter(f);return c.length===1?c[0]:null};let l=neg.find(l=>l.id===b.id)||uno(l=>tel.includes(solo(l.tel)))||uno(l=>nom.has(norm(l.n))||l.en&&nom.has(norm(l.en)));
    if(!l){l={id:b.id,c:'planilla',x:0,y:0,web:'',fr:null,ap:1,nb:0,of:[],n:b.name.he||b.name.es,st:null};LU.push(l)}
    const h=[];if(b.hours&&typeof b.hours==='object'){DIA.forEach((k,i)=>{for(const t of b.hours[k]||[])if(Array.isArray(t)&&HM.test(t[0])&&HM.test(t[1])){const q=h.find(e=>e[1]===t[0]&&e[2]===t[1]);q?q[0].push(i):h.push([[i],t[0],t[1]])}})}
    const wa=solo(b.whatsapp);l.nom=b.name;l.g=GR[b.category];l.color=CAT[l.g];l.dir=String(b.address);l.dirL=null;if(b.phone)l.tel=/^[*]/.test(b.phone)?b.phone:'+972'+solo(b.phone);
    l.nb={...(l.nb||{}),ok:1,q:0,...(h.length||DIA.some(k=>b.hours?.[k])?{h}:{}),idi:(b.languages||[]).filter(k=>LG.includes(k)),...(wa?{wa:'972'+wa}:{}),...(b.description?.es?{d:LG.map(k=>b.description[k]||b.description.es)}:{})};if(h.length||DIA.some(k=>b.hours?.[k]))sinH(l.nb);indexa(l);n++}return n}
