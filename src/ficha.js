// Contenido de las fichas y panel de compartir, sin nada de 3D: lo usan el mapa y la lista. X da el idioma y los textos del momento
import {T as TX,LG,LEN,ICAT,nomCat} from './textos.js';
import {ahora,tramo,estado,idiomas} from './negocios.js';
import {pintaQr} from './qr.js';
export const h=(tag,o={},...k)=>{const e=document.createElement(tag);for(const a in o)a in e?e[a]=o[a]:e.setAttribute(a,o[a]);e.append(...k);return e};
export const enlace=(u,x,p)=>h('a',{href:u,target:'_blank',rel:'noopener',textContent:x,className:p||''});
export const icono=g=>`<svg viewBox="0 0 24 24"><path d="${ICAT[g]||ICAT.paseo}"/></svg>`;
export const busca=q=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q);
// fotos de lugares, aportadas por Marcos. Se bajan solo al abrir la ficha; si falla la carga, no queda un hueco
const FOTOS=['estacion','torre','arena','nhr','muni','madison'],claveF=l=>l.emb||(l.c==='sitio:muni'?'muni':l.n==='Madison Hotel Nahariya'?'madison':'');
export const foto=(l,alt)=>{const k=claveF(l);return FOTOS.includes(k)?[h('img',{className:'ft',src:`fotos/${k}.webp`,alt,width:720,height:405,decoding:'async',onerror(){this.remove()}})]:[]};
// telefono como se marca en Israel: 04-..., 05x-..., 1-700-... o *1234
const tele=n=>{if(!n.startsWith('+972'))return n;const d=n.slice(4);return d.length===4?'*'+d:d[0]==='1'?d.replace(/^(\d)(\d{3})(\d{3})(\d+)$/,'$1-$2-$3-$4'):('0'+d).replace(/^(0\d{1,2})(\d{3})(\d{4})$/,'$1-$2-$3')};
export const llama=n=>'tel:'+(n.startsWith('+972')?tele(n).replace(/-/g,''):n);
const dato=(k,x,u,f)=>h('a',{className:'fo',href:u,...(f?{target:'_blank',rel:'noopener'}:{})},h('span',{textContent:k}),h('bdi',{textContent:x}));
const sitio=u=>{try{const x=new URL(u);return[x.hostname.replace(/^www\./,''),x.pathname.split('/')[1]]}catch{return['','']}};
export function crearFicha(X,SV){
  const i=()=>LG.indexOf(X.lang);
  const nom=l=>l.rf?(l.rf.t?X.t.mig:X.t.refu)+(l.rf.n?' '+l.rf.n:''):l.s?l.s.n[X.lang]:l.st?l.st.n[X.lang]:l.nom?l.nom[X.lang]||l.n:l.n?(X.lang!=='he'&&l.en||l.n):X.t.O[l.c.slice(2)]||'';
  const lugar=l=>l.rf?(l.rf.t?l.rf.l[i()]+', ':'')+(X.lang!=='he'&&l.rf.e?l.rf.e+' · ':'')+l.rf.a:l.s?[(l.lu?l.lu.st.dirL:l.s.dirL)?.[X.lang],l.s.p?.[X.lang]].filter(Boolean).join(', '):l.st?l.st.dirL[X.lang]:l.dirL?.[X.lang]||l.dir;
  const tipo=l=>l.ru?l.ru[i()]:nomCat(X.t,l.g);
  const falta=k=>h('div',{className:'fo sc'},h('span',{textContent:k}),h('i',{textContent:X.t.sinConf}));
  const fono=([k,n,q])=>h('a',{className:'fo',href:'tel:'+n.replace(/[^\d*]/g,'')},h('span',{textContent:X.t.L[k]+(q?' · '+q:'')}),h('bdi',{dir:'ltr',textContent:n}));
  const dias=d=>d.length>2&&d.every((x,k)=>!k||x===d[k-1]+1)?X.t.dias[d[0]]+' '+X.t.a+' '+X.t.dias[d.at(-1)]:d.map(x=>X.t.dias[x]).join(', ');
  function horario(hs,tit){const y=tramo(hs),t=X.t;return h('div',{className:'ho'},h('b',{textContent:tit}),h('span',{className:y?'si':'no',textContent:y?t.abierto+(y[1]==='00:00'&&y[2]==='24:00'?'':' '+t.cierra+' '+y[2]):t.cerrado}),...hs.map(([D,a,b])=>h('p',{},dias(D)+' ',h('bdi',{dir:'ltr',textContent:a+'–'+b}))))}
  // horario leido en la pagina del negocio: tramos fijos, aclaraciones (codigos en herramientas/horarios.py) y la fuente con su fecha
  const pega=x=>/־$/.test(x)?x:x+' ',aclara=([c,a,b])=>{const t=X.t,H=t.hn,hs=x=>h('bdi',{dir:'ltr',textContent:x});return c==='s'?[t.dias[6]+' '+H['s'+a]+', ',...(b?[t.cierra+' ',hs(b)]:[H.ult])]:c==='d'?[dias(a)+' '+pega(H.desde),hs(b),', '+H.ult]:c==='v'?[t.dias[5]+' '+pega(H.desde),hs(a),', '+H.antes]:[c==='c'?H.cita:H[c]]};
  function propio(n){const t=X.t,e=estado(n),y=e&&tramo(n.h);let web='';try{web=new URL(n.hf).hostname.replace(/^www\./,'')}catch{}
    return[h('div',{className:'ho'},h('b',{textContent:t.hor}),h('span',{className:e?'si':e===null?'du':'no',textContent:e?t.abierto+' '+t.cierra+' '+y[2]:e===null?t.hn.duda:t.cerrado}),...n.h.map(([D,a,b])=>h('p',{},dias(D)+' ',h('bdi',{dir:'ltr',textContent:a+'–'+b}))),...(n.hn||[]).map(x=>h('p',{},...aclara(x))),...(n.ho?[h('p',{},t.rl[n.ho[0]]+' ',...n.ho[1].flatMap(([D,a,b],i)=>[(i?', ':'')+dias(D)+' ',h('bdi',{dir:'ltr',textContent:a+'–'+b})]))]:[])),
      h('p',{className:'fu'},t.fte+' ',enlace(n.hf,web),', '+pega(t.hn.leido)+new Date(n.hd+'T12:00').toLocaleDateString(X.lang,{dateStyle:'medium'}).replace(/\.$/,'')+'. '+t.feriado)]}
  function contactos(l){const n=l.nb,t=X.t,r=[],w=/^https?:/.test(l.web)&&l.web,[dom,usr]=w?sitio(w):[];
    const tl=[l.tel,...(n.t||[])].filter(Boolean),mo=tl.find(x=>/^\+9725\d{8}$/.test(x)),wa=n.wa||(n.w==='wa'?w.replace(/\D/g,''):'');tl.forEach(x=>r.push(dato(t.telf,tele(x),llama(x))));r.forEach(e=>e.lastChild.dir='ltr');if(!tl.length)r.push(falta(t.telf));
    // un celular publicado no prueba que tenga WhatsApp: se ofrece probar, sin darlo por confirmado
    r.push(wa||mo?dato('WhatsApp'+(wa?'':' ('+t.sinConf+')'),wa?t.waSi:t.waNo,'https://wa.me/'+(wa||mo.slice(1)),1):falta('WhatsApp'));for(const m of n.m||[])r.push(dato(t.mail,m,'mailto:'+m));
    if(w&&n.w!=='wa'&&n.w!=='fb'){const k={ig:'Instagram',yt:'YouTube',mn:t.menu,bk:t.reserva}[n.w]||t.web;r.push(dato(k,n.w==='ig'?'@'+usr:dom,w,1))}
    if(n.f||n.w==='fb')r.push(dato('Facebook',t.fbV,n.f?'https://www.facebook.com/'+n.f:w,1));return r}
  const hablan=l=>{const q=idiomas(l);return q?h('div',{className:'fo sc'},h('span',{textContent:X.t.idiomas}),h('b',{textContent:q.map(k=>LEN[k]).join(', ')})):falta(X.t.idiomas)};
  // negocio, lugar o baño: v el cuerpo, a los botones ya puestos por quien llama, extra lo propio del mapa
  function religioso(l,a,extra){const t=X.t,r=t.rl,e=l.rg,n=l.nb,d=lugar(l),q=l.n+' '+l.dir+(/נהריה|לגליל/.test(l.n+l.dir)?'':' נהריה'),hor=h('b',{textContent:t.hor}),v=h('div',{className:'cu'},h('p',{className:'di',textContent:[tipo(l),...e.rito.map(x=>x[X.lang])].join(' · ')}));
    if(d)v.append(h('p',{},h('bdi',{textContent:d}),...(l.dirL&&X.lang!=='he'?[' · ',h('bdi',{lang:'he',textContent:l.dir})]:[])));if(l.cerro){v.append(h('p',{className:'tu',textContent:t.cerroF}));return v}
    if(l.ap?e.t!=='ofi':e.q===1)v.append(h('p',{className:'tu',textContent:l.ap?d?t.notaU:r.sinDir:r.aprox}));
    if(e.obra&&!n.ok)v.append(h('div',{className:'ho'},hor,h('span',{className:'no',textContent:r.obra})),h('p',{textContent:r.obraD}));else if(n.hf)v.append(...propio(n));else if(n.h)v.append(n.h.length?horario(n.h,t.hor):h('div',{className:'ho'},hor,h('span',{className:'no',textContent:t.cerrado})));else if(e.t==='sina'||e.t==='yesh')v.append(h('p',{textContent:r.rezo}));
    if(n.d)v.append(h('p',{textContent:n.d[i()]}));if(e.nota)v.append(h('p',{textContent:e.nota[X.lang]}));if(e.t==='gen')v.append(h('p',{textContent:r.gen}));
    if(l.ap&&(l.dir||e.t==='sina'))a.prepend(enlace(busca(q),t.buscaDir,'p'));if(l.tel)a.prepend(h('a',{href:llama(l.tel),textContent:t.llamar}));v.append(a);
    const w=/^https?:/.test(l.web)&&l.web,c=[...[l.tel,...(n.t||[])].filter(Boolean).map(x=>{const f=dato(t.telf,tele(x),llama(x));f.lastChild.dir='ltr';return f}),...(n.wa?[dato('WhatsApp',t.waSi,'https://wa.me/'+n.wa,1)]:[]),...(w?[dato(t.web,sitio(w)[0],w,1)]:[])];if(c.length)v.append(h('h3',{textContent:t.contacto}),...c);
    if(e.of||extra.length)v.append(h('div',{className:'act'},...(e.of?[enlace(e.of,r.lista)]:[]),...extra));
    v.append(h('p',{className:'fu'},t.fte+' ',...e.f.flatMap(([x,u],k)=>[k?', ':'',enlace(u,x)]),', '+pega(t.hn.leido)+new Date(e.fecha+'T12:00').toLocaleDateString(X.lang,{dateStyle:'medium'}).replace(/\.$/,'')+'. '+r.conf));
    if(X.prop&&!l.ap)v.append(h('p',{className:'fu'},h('a',{className:'pr',href:X.prop+'propuesta.html?n='+encodeURIComponent(l.id)+'&lang='+X.lang,textContent:r.prop})));return v}
  function negocio(l,a,extra=[]){if(l.rg)return religioso(l,a,extra);const t=X.t,n=l.nb,k=i(),v=h('div',{className:'cu'},...foto(l,nom(l))),q=(l.n||nom(l))+' '+l.dir+(n?.z||/נהריה/.test(l.n+l.dir)?'':' נהריה'),osm=l.c.startsWith('o.');
    v.append(h('p',{className:'di',textContent:tipo(l)}));if(l.dir)v.append(h('p',{},h('bdi',{textContent:l.dir})));if(n.q)v.append(h('p',{className:'tu',textContent:t.dudoso}));if(l.cerro){v.append(h('p',{className:'tu',textContent:t.cerroF}));return v}
    if(n.hf)v.append(...propio(n));else if(n.h)v.append(n.h.length?horario(n.h,n.ok?t.hor:t.horO):h('div',{className:'ho'},h('b',{textContent:t.hor}),h('span',{className:'no',textContent:t.cerrado})));else if(!osm)v.append(falta(t.hor));
    if(n.d||l.of.length)v.append(h('h3',{textContent:t.ofrece}));if(n.d)v.append(h('p',{textContent:n.d[k]}));if(l.of.length)v.append(h('ul',{className:'of'},...l.of.map(x=>h('li',{textContent:x[k]}))));
    if(l.ap)a.prepend(enlace(busca(q),t.buscaDir,'p'));if(l.tel)a.prepend(h('a',{href:llama(l.tel),textContent:t.llamar}));v.append(a);
    if(!osm)v.append(h('h3',{textContent:t.contacto}),...contactos(l),hablan(l));if(n)v.append(h('div',{className:'act'},enlace(busca(q),t.goog),...extra));
    if(n.ok)v.append(h('p',{className:'fu',textContent:t.revisado}));else{v.append(h('p',{className:'fu',textContent:l.ap?t.notaU:l.c==='o.parking'?t.notaP:osm?t.notaO:t.nota}));if(n)v.append(h('p',{className:'fu'},t.negF+(l.of.length?' '+t.negO:''),...(n.i?[' NANA: ',enlace('https://nana.org.il/directory/','nana.org.il'),'.']:[])))}if(X.prop&&n&&!osm&&l.id&&!l.ap)v.append(h('p',{className:'fu'},h('a',{className:'pr',href:X.prop+'propuesta.html?n='+encodeURIComponent(l.id)+'&lang='+X.lang,textContent:t.prop})));return v}
  const pie=()=>h('p',{className:'fu'},X.t.fuente+' ',enlace(SV.fuente.url,SV.fuente.nombre),', '+X.t.verif);
  // servicio, o edificio con todos sus servicios (deptos: las filas ya armadas)
  function servicio(l,a,deptos=[]){const t=X.t,s=l.s||l.st,lu=l.s?l.lu:l,v=h('div',{className:'cu'},...(lu?foto(lu,lu.st?lu.st.n[X.lang]:''):[])),dir=lugar(l);if(s.wa)a.prepend(enlace('https://wa.me/'+s.wa,'WhatsApp','p'));if(!lu&&s.dirB)a.append(enlace(busca(s.dirB),t.buscaDir,'p'));
    if(s.d)v.append(h('p',{textContent:s.d[X.lang]}));if(dir)v.append(h('p',{className:'di',textContent:(l.s&&l.s.s&&l.s.g==='muni'&&l.s.s==='muni'?lu.st.n[X.lang]+', ':'')+dir}));if(lu?.st.aprox)v.append(h('p',{textContent:t.aprox}));
    if(s.h24)v.append(h('div',{className:'ho'},h('span',{className:'si',textContent:t.siempre})));if(s.turno)v.append(h('p',{className:'tu',textContent:t.turno}));if(s.h)v.append(horario(s.h,t.atiende));if(s.ht)v.append(horario(s.ht,t.atiendeT));if(s.h||s.ht)v.append(h('p',{textContent:t.feriado}));if(l.s&&!s.h&&!s.ht&&!s.h24)v.append(falta(t.hor));
    if(s.nota)v.append(h('p',{textContent:s.nota[X.lang]}));v.append(a);if(s.tel)v.append(h('h3',{textContent:t.tel}),...s.tel.map(fono));if(s.fax)v.append(h('p',{},t.fax+' ',h('bdi',{dir:'ltr',textContent:s.fax})));
    if(s.mail)v.append(h('h3',{textContent:t.mail}),...s.mail.map(m=>h('a',{className:'fo',href:'mailto:'+m},h('bdi',{dir:'ltr',textContent:m}))));if(s.web?.length)v.append(h('div',{className:'act'},...s.web.map(([k,u])=>enlace(u,t.L[k]))));
    if(deptos.length)v.append(h('h3',{textContent:t.depto}),h('ul',{},...deptos));if(s.src!=='muni')v.append(pie());return v}
  const rutas=l=>[h('a',{className:'p',href:`https://www.google.com/maps/dir/?api=1&destination=${l.lat},${l.lon}`,target:'_blank',rel:'noopener',textContent:X.t.ruta}),h('a',{href:`https://waze.com/ul?ll=${l.lat},${l.lon}&navigate=yes`,target:'_blank',rel:'noopener',textContent:'Waze'})];
  // ---- enlace propio: dentro de otra pagina se da la direccion publica
  const dir=id=>{const u=new URL(self===top&&/^https?:$/.test(location.protocol)?location.href:'https://nahariya-3d.vercel.app/');return u.origin+u.pathname.replace(/(lista|index)\.html$/,'')+'?n='+id};
  function compartir(id,nombre){const u=dir(id),t=X.t,v=h('div',{className:'cu comp'}),q=pintaQr(u);q.setAttribute('role','img');q.ariaLabel='QR: '+u;
    const cop=h('button',{type:'button',textContent:t.copiarE,onclick:async()=>{try{await navigator.clipboard.writeText(u);cop.textContent=t.copiado}catch{getSelection().selectAllChildren(url)}}}),url=h('p',{className:'url'},h('bdi',{dir:'ltr',textContent:u}));
    const baja=h('a',{href:'#',textContent:t.qrBaja,onclick:e=>{e.preventDefault();h('a',{href:pintaQr(u,1024).toDataURL('image/png'),download:'nahariya-'+id+'.png'}).click()}});
    v.append(q,h('p',{textContent:t.escanea}),url,h('div',{className:'act'},enlace('https://wa.me/?text='+encodeURIComponent(nombre+'\n'+u),'WhatsApp','p'),cop,baja,...(navigator.share?[h('button',{type:'button',textContent:t.compartir+'…',onclick:()=>navigator.share({title:nombre,url:u}).catch(()=>{})})]:[])));return v}
  return{nom,lugar,tipo,horario,negocio,servicio,rutas,compartir}}
