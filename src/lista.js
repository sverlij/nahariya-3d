// Vista de lista: todo lo del mapa sin 3D. Sirve sin WebGL, con lector de pantalla o para quien la prefiera
import {T as TX,LG,LEN,CAT,nomCat} from './textos.js';
import {arma,refugios,filtra,ordena,abierto,planilla,encaja} from './negocios.js';
import {h,enlace,icono,busca,crearFicha} from './ficha.js';
const $=i=>document.getElementById(i),P=new URLSearchParams(location.search),lee=k=>{try{return localStorage.getItem(k)}catch{return null}},guarda=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
const X={lang:[P.get('lang'),lee('n3d-lang'),...(navigator.languages||[]).map(x=>x.slice(0,2).toLowerCase().replace('iw','he')),'es'].find(k=>LG.includes(k)),get t(){return TX[this.lang]}};
const f={q:P.get('q')||'',cat:CAT[P.get('cat')]?P.get('cat'):null,ab:false,idi:''};let tope=40,sola=P.get('n'),TODO=[],LU,SE,F,EM,SV,EL;
const nom=l=>l.emb?EM[l.emb].n[X.lang]:F.nom(l),idDe=l=>l.emb?'e-'+l.emb:l.id;
const tresD=l=>{const u='./?lang='+X.lang+(l&&idDe(l)?'&n='+encodeURIComponent(idDe(l)):'');return u};
function cuerpo(l){const a=h('div',{className:'act'}),t=X.t,id=idDe(l),caja=h('div',{className:'fic'});let v;
  if(!l.rf&&!l.ap&&!(l.s&&!l.lu))a.append(...F.rutas(l.emb?{lat:EM[l.emb].la,lon:EM[l.emb].lo}:l.lu||l),h('a',{href:tresD(l),textContent:t.ver3d}));
  if(id)a.append(h('button',{type:'button',className:'cp',textContent:t.compartir,onclick:()=>caja.replaceChildren(F.compartir(id,nom(l)))}));
  if(l.emb){const e=EM[l.emb];v=h('div',{className:'cu'},h('p',{className:'di',textContent:e.dir[X.lang]}),h('p',{textContent:e.t[X.lang]}),a,h('p',{className:'fu'},t.fte+' ',...e.f.flatMap(([n,u],i)=>[i?', ':'',enlace(u,n)])))}
  else if(l.rf){const r=l.rf;v=h('div',{className:'cu'},h('p',{className:'al',textContent:t.refAl}),h('p',{className:'di he'},h('bdi',{lang:'he',textContent:r.a})));if(r.e&&X.lang!=='he')v.append(h('p',{lang:'en',dir:'ltr',textContent:r.e}));v.append(h('p',{textContent:r.t?t.migD:r.s==null?'':r.s?t.refS:t.refT}));if(r.esc)v.append(h('p',{textContent:t.refE}));if(r.q<2)v.append(h('p',{className:'tu',textContent:t[(r.q?'refQ':'refU')+(r.t?'m':'')]}));
    v.append(h('div',{className:'act'},l.ap?enlace(busca(r.a+' נהריה'),t.buscaDir,'p'):enlace(`https://www.google.com/maps/dir/?api=1&destination=${r.la},${r.lo}&travelmode=walking`,t.ruta,'p')),r.t?h('p',{className:'fu'},t.refFm+' ',enlace('https://www.nahariya.muni.il/1001/','nahariya.muni.il')):h('p',{className:'fu'},t.refF+' ',enlace('https://miklat.co.il/he/shelters/nahariya/','miklat.co.il'),'. '+t.refF2))}
  else v=l.s||l.st?F.servicio(l,a,(l.ser||[]).map(e=>h('li',{},h('button',{type:'button',textContent:nom(e),onclick:()=>muestra(idDe(e))})))):F.negocio(l,a);
  caja.append(v);return caja}
function fila(l,abre){const t=X.t,e=abierto(l),b=h('button',{type:'button',className:'fi2'},h('i',{innerHTML:icono(l.emb?'paseo':l.g)}),h('span',{},h('bdi',{textContent:nom(l)}),h('small',{textContent:l.emb?EM[l.emb].dir[X.lang]:l.s?F.lugar(l)||t['g'+l.s.g]:[F.tipo(l),F.lugar(l)].filter(Boolean).join(', ')})),...(e===null||l.g==='refugio'?[]:[h('em',{className:e?'si':'no',textContent:e?t.abierto:t.cerrado})])),li=h('li',{},b);b.style.setProperty('--c',l.color);
  const cambia=si=>{b.setAttribute('aria-expanded',si);li.querySelector('.fic')?.remove();if(si)li.append(cuerpo(l))};b.onclick=()=>cambia(b.getAttribute('aria-expanded')!=='true');cambia(!!abre);return li}
function muestra(id){sola=id;pinta();scrollTo(0,0);$('ls').querySelector('button')?.focus()}
function pinta(){const t=X.t,ul=$('ls');if(sola){const l=TODO.find(l=>idDe(l)===sola);if(l){$('fil').hidden=true;$('nr').replaceChildren(h('button',{type:'button',className:'li',textContent:'← '+t.verLista,onclick:()=>{sola=null;pinta()}}));ul.replaceChildren(fila(l,true));$('masb').hidden=true;$('eme').hidden=true;return}}
  $('fil').hidden=false;const{r,sinH,sinI}=filtra(TODO,f),pri={gobierno:0,comer:1,compras:2,salud:3,belleza:4,servicios:5,dormir:6,paseo:7,ciudad:8,util:9,refugio:10},o=ordena(r,f.q,l=>(pri[l.g]??0)*1e3+Math.min(900,Math.hypot(l.x,l.y)/10));
  $('nr').textContent=[t.nRes.replace('#',o.length.toLocaleString(X.lang)),f.ab&&sinH?t.sinHor.replace('#',sinH):'',f.idi&&sinI?t.sinIdi.replace('#',sinI):''].filter(Boolean).join(' · ');if(!o.length)$('nr').append(' '+t.nada);
  ul.replaceChildren(...o.slice(0,tope).map(l=>fila(l)));$('masb').hidden=o.length<=tope;$('masb').textContent=t.masL;$('eme').hidden=f.cat&&f.cat!=='gobierno'&&f.cat!=='refugio'||!!f.q}
const nuevo=()=>{tope=40;sola=null;pinta()};
function marco(){const t=X.t;document.documentElement.lang=X.lang;document.documentElement.dir=X.lang==='he'?'rtl':'ltr';document.title=t.titulo+' · '+t.verLista;$('tit').textContent=t.titulo.replace(/\s*[-–]?\s*(en 3D|in 3D|в 3D|בתלת־ממד)$/,'');$('mapa').textContent=t.ver3d;$('mapa').href=tresD();$('idk').textContent=X.lang.toUpperCase();$('lang').value=X.lang;$('q').placeholder=$('q').ariaLabel=t.buscar;$('av').textContent=t.sinGl;$('av').hidden=!P.get('sin3d');$('mapa').hidden=!!P.get('sin3d');
  const ch=(x,on,fn,k)=>{const b=h('button',{type:'button',onclick:fn},x);b.setAttribute('aria-pressed',on);if(k){b.prepend(h('i',{innerHTML:icono(k)}));b.style.setProperty('--c',CAT[k])}return b},s=h('select',{ariaLabel:t.idiomas,onchange:()=>{f.idi=s.value;nuevo()}},h('option',{value:'',textContent:t.cualq}),...LG.map(k=>h('option',{value:k,textContent:LEN[k]})));s.value=f.idi;
  $('fil').replaceChildren(h('div',{className:'fl'},ch(t.abierto,f.ab,()=>{f.ab=!f.ab;marco();nuevo()}),h('label',{},h('span',{textContent:t.idiomas}),s)),h('div',{className:'cg'},...Object.keys(CAT).map(k=>ch(nomCat(t,k),f.cat===k,()=>{f.cat=f.cat===k?null:k;marco();nuevo()},k))));
  $('eme').replaceChildren(h('h2',{textContent:t.emer}),h('div',{className:'em'},...SV.emergencias.map(([n,x])=>h('a',{href:'tel:'+n},h('b',{textContent:n}),x[X.lang]))));
  $('cred').replaceChildren(t.nota+' ',h('a',{href:'https://www.openstreetmap.org/copyright',target:'_blank',rel:'noopener',textContent:'© OpenStreetMap'}),', ',enlace('https://overturemaps.org','Overture Maps'))}
try{
  const J=n=>fetch(`data/${n}.json`).then(r=>{if(!r.ok)throw Error(n+' '+r.status);return r.json()}),[LR,NG,sv,ID,RJ,MJ,em]=await Promise.all(['lugares','negocios','servicios','enlaces','refugios','migunyot','emblemas'].map(J));SV=sv;EM=em;({LU,SE}=arma(LR,NG,SV,ID));F=crearFicha(X,SV);
  EL=Object.keys(EM).map(k=>({emb:k,g:'paseo',c:'',color:'#1b4f9c',x:EM[k].x,y:EM[k].y,idx:JSON.stringify([EM[k].n,EM[k].dir]).toLowerCase()}));const RF=refugios(RJ,MJ),junta=()=>TODO=[...SE,...EL,...LU,...RF];junta();
  $('lang').append(...LG.map(k=>h('option',{value:k,textContent:LEN[k]})));$('lang').onchange=e=>{X.lang=e.target.value;guarda('n3d-lang',X.lang);marco();pinta()};$('q').value=f.q;$('q').oninput=e=>{f.q=e.target.value;nuevo()};$('fb').onsubmit=e=>{e.preventDefault();$('q').blur()};
  $('masb').onclick=()=>{const n=tope;tope+=40;pinta();$('ls').children[n]?.firstChild.focus()};marco();pinta();window.n3dLista={f,X,muestra,get todo(){return TODO}};planilla().then(b=>{if(encaja(LU,b)){junta();if(!$('ls').querySelector('[aria-expanded=true]')||sola)pinta()}});
}catch(e){console.error(e);$('nr').textContent=X.t.roto+' '+e.message}
