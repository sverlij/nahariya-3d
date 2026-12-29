import * as T from 'three';
import {crearAcabado} from './acabado.js';
import {alta,fueLenta} from './calidad.js';
import {MapControls} from 'three/addons/controls/MapControls.js';
import {calienta,crear} from './ciudad.js';
import {crearCaminata} from './caminar.js';
import {crearLuz,MODOS} from './luz.js';
import {solEn} from './transito.js';
import {anota,mira} from './cuenta.js';
import {crearSonido} from './sonido.js';
import {crearGps} from './gps.js';
import {crearRed} from './ruta.js';
import {abrir as abreDatos} from './datos.js';
import {T as TX,LG,LEN,CAT,nomCat} from './textos.js';
import {arma,refugios,filtra,ordena,abierto,ahora,planilla,encaja,indexa,fichas,aplica,BASE} from './negocios.js';
import {h,enlace,icono,busca,foto,crearFicha} from './ficha.js';
const $=i=>document.getElementById(i),movil=matchMedia('(pointer:coarse)').matches,quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
const guarda=(k,v)=>{try{localStorage.setItem(k,v)}catch{}},lee=k=>{try{return localStorage.getItem(k)}catch{return null}};
// idioma: el del enlace (?lang=ru), el que eligio la persona, el de su telefono, o español
let lang=[new URLSearchParams(location.search).get('lang'),lee('n3d-lang'),...(navigator.languages||[]).map(x=>x.slice(0,2).toLowerCase().replace('iw','he')),'es'].find(k=>LG.includes(k)),t=TX[lang];document.documentElement.lang=lang;document.documentElement.dir=lang==='he'?'rtl':'ltr';
const ID0=new URLSearchParams(location.search).get('n'); // enlace compartido
const X_ICO='<svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5 5 19"/></svg>';

try{
// ---- carga con progreso real
$('lt').textContent=t.cargando;const TOT=816000;let got=0;
const baja=async u=>{const r=await fetch(u);if(!r.ok)throw Error(u+' '+r.status);const rd=r.body.getReader(),b=[];for(;;){const{done,value}=await rd.read();if(done)break;b.push(value);got+=value.length;$('lp').value=Math.min(90,got/TOT*90)}return JSON.parse(await new Blob(b).text())};
const [D0,LR,SV,RJ,MJ,NG,EM,ID,RG]=await Promise.all(['centro','lugares','servicios','refugios','migunyot','negocios','emblemas','enlaces','religion'].map(f=>baja(`data/${f}.json`))),D=abreDatos(D0);
const {LU,SE}=arma(LR,NG,SV,ID,RG),XF={get t(){return t},get lang(){return lang},prop:''},F=crearFicha(XF,SV),{lugar,tipo}=F;
const nom=l=>l.emb?EM[l.emb].n[lang]:l.hito?t[l.hito]:F.nom(l);
await new Promise(r=>setTimeout(r,30));

// ---- escena
const R=new T.WebGLRenderer({canvas:$('gl'),antialias:true,stencil:true});let pr=Math.min(devicePixelRatio,movil?1.6:2);R.setPixelRatio(pr);
R.debug.checkShaderErrors=location.search.includes('debug');R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.shadowMap.autoUpdate=false;const AC=crearAcabado(R,alta);
const S=new T.Scene(),cam=new T.PerspectiveCamera(40,1,3,16000);
const luz0=MODOS[lee('n3d-luz')]?lee('n3d-luz'):'auto',hSol=new URLSearchParams(location.search).get('sol'),posSol=()=>solEn(hSol?Date.parse(hSol):Date.now());
const calor=luz0==='noche'||luz0==='auto'&&posSol().alto<=-7?null:calienta(R,cam,AC.destino);
const C=crear(S,D,LU,movil,EM);C.empieza(movil?390:760);$('lp').value=97;const L=crearLuz(S,R,cam,movil,C,posSol,alta),sol=L.sol,dir=L.dir;L.poner(luz0,true);const LUCES=['auto',...Object.keys(MODOS)];let VI=null;

// ---- refugios: entran despues de armar la maqueta porque no llevan vidriera
const RF=refugios(RJ,MJ);LU.push(...RF);

// ---- correcciones guardadas en este dispositivo
let fix={};try{fix=JSON.parse(lee('n3d-alturas')||'{}')}catch{}
const porId=new Map(C.ED.map(e=>[e.id,e]));for(const k in fix)porId.has(k)&&C.altura(porId.get(k),fix[k]);

// ---- camara
const K=new MapControls(cam,R.domElement);Object.assign(K,{maxPolarAngle:1.47,minDistance:28,maxDistance:4200,enableDamping:true,dampingFactor:.09,zoomToCursor:true});
const V={bulevar:[[150,92,96],[-62,0,-20]],estacion:[[250,150,330],[395,0,150]],muelle:[[-1010,170,130],[-470,0,20]],playa:[[-900,130,560],[-520,0,330]],ciudad:[[-1650,1250,1500],[60,0,0]]};
// emblematicos: vista propia y ficha
const VE={estacion:[[566,88,40],[438,2,136]],torre:[[-352,46,-248],[-288,12,-316]],muelle:[[-672,58,-128],[-596,0,-250]],lieberman:[[26,30,1626],[60,4,1676]],arena:[[404,46,92],[492,-8,140]],nhr:[[-513,17,-289],[-550,-4,-312]]};Object.assign(V,{estacion:VE.estacion,muelle:VE.muelle});
const vert=()=>innerWidth<innerHeight;let viaje=null,sigo=false;
function ir(p,q,ms=1500){sigo=false;p=new T.Vector3(...p);q=new T.Vector3(...q);if(vert())p=q.clone().add(p.sub(q).multiplyScalar(1.35));if(quieto||!ms){cam.position.copy(p);K.target.copy(q);K.update();viaje=null}else viaje={a:cam.position.clone(),b:K.target.clone(),p,q,t:0,ms}}
const vista=(n,ms)=>{if(W.E.on)salirCaminar();cerrar();ir(...V[n],ms)};
R.domElement.addEventListener('pointerdown',()=>{viaje=null;sigo=false});R.domElement.addEventListener('wheel',()=>viaje=null,{passive:true});
$('norte').onclick=()=>{const d=cam.position.distanceTo(K.target),y=cam.position.y-K.target.y,r=Math.sqrt(Math.max(1,d*d-y*y)),q=K.target;viaje={a:cam.position.clone(),b:q.clone(),p:new T.Vector3(q.x,cam.position.y,q.z+r),q:q.clone(),t:0,ms:700}};
const zoom=f=>{const q=K.target;viaje={a:cam.position.clone(),b:q.clone(),p:q.clone().add(cam.position.clone().sub(q).multiplyScalar(f)).clampLength(0,9000),q:q.clone(),t:0,ms:350}};$('mas').onclick=()=>zoom(.6);$('menos').onclick=()=>zoom(1.6);

// ---- caminar
const SO=crearSonido();if(lee('n3d-son')==='0')SO.cambia(false);const W=crearCaminata(cam,C,R.domElement,$('palo'),$('perilla'),quieto,SO.pisa);
function caminar(x,y,g){cerrar();viaje=null;edita=false;pintaAlt();capas(false);K.enabled=false;document.body.classList.add('pie');$('res').hidden=true;$('q').blur();W.entrar(x,y,g);SO.entra();talla();sombra=true;$('pista').hidden=false;clearTimeout(tp);tp=setTimeout(()=>$('pista').hidden=true,6000)}let tp;
function salirCaminar(){if(!W.E.on)return;const{x,y,g}=W.E;W.salir();SO.sale();$('rot').hidden=true;$('rot').textContent='';document.body.classList.remove('pie');$('pista').hidden=true;K.enabled=true;cerrar();talla();ir([x-Math.cos(g)*110,90,-y+Math.sin(g)*110],[x,0,-y],900);sombra=true}
$('salir').onclick=salirCaminar;addEventListener('keydown',e=>e.code==='Escape'&&salirCaminar());
// ---- luz y sonido
const ICO={auto:'<path d="M12 3a9 9 0 1 0 0 18z" fill="currentColor"/><circle cx="12" cy="12" r="9"/>',dia:'<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',atardecer:'<path d="M3 17h18M6 21h12M7 17a5 5 0 0 1 10 0M12 4v4.5M4.6 9.6l2 1.6M19.4 9.6l-2 1.6"/>',noche:'<path d="M19.5 14.2A8 8 0 1 1 9.8 4.5a6.3 6.3 0 0 0 9.7 9.7z"/>'},SI='<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/>';
function amb(){const k=L.modo,b=$('luz'),s=$('son');b.innerHTML=`<svg viewBox="0 0 24 24">${ICO[k]}</svg>`;b.title=b.ariaLabel=t.luz+': '+t[k];s.innerHTML=`<svg viewBox="0 0 24 24">${SI}${SO.on?'<path d="M15.5 9.2a4 4 0 0 1 0 5.6M18.2 6.6a7.6 7.6 0 0 1 0 10.8"/>':'<path d="M16 9.5l5 5M21 9.5l-5 5"/>'}</svg>`;s.title=s.ariaLabel=SO.on?t.sonNo:t.sonSi;
  $('luces').replaceChildren(...LUCES.map(m=>{const x=h('button',{type:'button',innerHTML:`<svg viewBox="0 0 24 24">${ICO[m]}</svg>`,onclick:()=>{ponLuz(m);$('luces').querySelector('[aria-pressed=true]').focus()}},t[m]);x.setAttribute('aria-pressed',m===k);return x}))}
const ponLuz=k=>{L.poner(k,quieto);sombra=true;guarda('n3d-luz',k);amb()};$('luz').onclick=()=>{const m=LUCES,k=m[(m.indexOf(L.modo)+1)%m.length];ponLuz(k);avisa(t[k])};
// ---- panel de vista: luz y alturas
function capas(si){$('pcap').hidden=!si;$('capas').setAttribute('aria-expanded',si)}$('capas').onclick=()=>{$('res').hidden=true;capas($('pcap').hidden)};
const pintaAlt=()=>{$('alt').classList.toggle('on',edita);$('alt').setAttribute('aria-pressed',edita);$('capas').classList.toggle('on',edita)};
let ta;function avisa(x,ms=1600){const a=$('aviso');a.textContent=x;a.hidden=false;clearTimeout(ta);ta=setTimeout(()=>a.hidden=true,ms)}
// ---- GPS: punto propio, margen de error y seguimiento
let yo=null,meta=null,giroYo=null;const aro=new T.Group();aro.visible=false;aro.position.y=.9;S.add(aro);{const m=o=>new T.MeshBasicMaterial({color:0x1a73e8,transparent:true,opacity:o,depthWrite:false,toneMapped:false,fog:false});aro.add(new T.Mesh(new T.CircleGeometry(1,56).rotateX(-Math.PI/2),m(.16)),new T.Mesh(new T.RingGeometry(.975,1,72).rotateX(-Math.PI/2),m(.7)))}
const GP=crearGps({fija:p=>{if(p.x<-2280||p.x>1910||p.y<-2380||p.y>2600){const k=Math.hypot(p.x,p.y)/1000;finGps();if(espRef)cerrar();return avisa(t.gFuera.replace('#',k.toLocaleString(lang,{maximumFractionDigits:k<10?1:0})),6000)}
  meta=p;if(!yo){yo={...p};pintaGps();if(espRef||RO)return midoRef('gps');avisa(p.r>60?t.gPoca.replace('#',Math.round(p.r/10)*10):t.gListo,p.r>60?5000:1800);W.E.on?aPie():centra()}else if(RO?.de==='gps'&&reab?.rf&&!W.E.on&&Math.hypot(p.x-RO.x,p.y-RO.y)>12)midoRef('gps',true)},falla:k=>{if(!GP.E.on)finGps();espRef?midoRef(W.E.on?'pie':'mapa',false,k):avisa(t[k],7000)}});
const finGps=()=>{GP.apaga();yo=meta=giroYo=null;sigo=false;aro.visible=false;$('yo').hidden=true;pintaGps()};
const pintaGps=()=>{const b=$('gps');b.className=!GP.E.on?'':yo?'on':'busca';b.setAttribute('aria-pressed',GP.E.on)};
const centra=()=>{const q=K.target,o=cam.position.clone().sub(q).clampLength(140,300);o.y=Math.max(o.y,110);ir([meta.x+o.x,o.y,-meta.y+o.z],[meta.x,0,-meta.y],1200);sigo=true};
const aPie=()=>caminar(meta.x,meta.y,C.calle(meta.x,meta.y).d<35?undefined:W.E.g);
$('gps').onclick=()=>{if(!GP.E.on){if(GP.prende()){pintaGps();avisa(t.gBusca,6000)}}else if(yo&&W.E.on)aPie();else if(yo&&!sigo)centra();else{finGps();avisa(t.gFin)}};
function puntoYo(dt){const e=$('yo');if(!yo)return;const k=1-Math.exp(-dt*2.5),mx=(meta.x-yo.x)*k,my=(meta.y-yo.y)*k;yo.x+=mx;yo.y+=my;yo.r+=(meta.r-yo.r)*k;if(sigo&&!viaje&&!W.E.on){K.target.x+=mx;cam.position.x+=mx;K.target.z-=my;cam.position.z-=my}
  aro.visible=!W.E.on&&yo.r>6;aro.position.x=yo.x;aro.position.z=-yo.y;aro.scale.set(Math.min(400,yo.r),1,Math.min(400,yo.r));const r=GP.E.rumbo;if(r!=null){giroYo??=r;giroYo+=((r-giroYo+540)%360-180)*Math.min(1,dt*6)}
  v3.set(yo.x,1,-yo.y);const p=!W.E.on&&pan(v3);e.hidden=!p;if(!p)return;e.style.transform=`translate(${p[0]}px,${p[1]}px)`;e.classList.toggle('mira',giroYo!=null);if(giroYo!=null){const a=giroYo*Math.PI/180,q=pan(v3.set(yo.x+Math.sin(a)*12,1,-yo.y-Math.cos(a)*12));if(q)e.firstChild.style.transform=`rotate(${Math.atan2(q[0]-p[0],p[1]-q[1])}rad)`}}
$('son').onclick=()=>{SO.cambia(!SO.on);guarda('n3d-son',SO.on?'1':'0');amb()};
const frente=l=>{const[x,y,a]=l.fr;return[x+Math.sin(a)*7+Math.cos(a)*1.5,y-Math.cos(a)*7+Math.sin(a)*1.5,a+Math.PI/2+.2]};

// ---- busqueda, categorias y ficha
// lo elegido para ver: categoria, abierto ahora, idioma. FIL es el conjunto que cumple, para no recalcularlo en cada imagen
let sombra=true,cat=null,fab=false,fid='',FIL=null,act=null,edita=false,ed=null;
const filtros=()=>({q:$('q').value,cat,ab:fab,idi:fid}),hayF=()=>cat||fab||fid,pasa=()=>FIL=hayF()?new Set(filtra(LU,{cat,ab:fab,idi:fid}).r):null;setInterval(()=>{if(fab)pasa()},6e4);
function lista(){const q=$('q').value.trim(),ul=$('res');$('x').hidden=!q;if(!q&&!hayF())return explorar();ul.classList.remove('exp');if(cat==='gobierno'&&!q&&!fab&&!fid)return directorio();
  const{r,sinH,sinI}=filtra([...SE,...LU],filtros()),o=ordena(r,q,l=>Math.hypot(l.x-K.target.x,l.y+K.target.z)),av=x=>h('li',{className:'av'},h('p',{textContent:x})),pocos=[];if(fab&&sinH)pocos.push(av(t.sinHor.replace('#',sinH)));if(fid&&sinI)pocos.push(av(t.sinIdi.replace('#',sinI)));
  ul.classList.remove('dir');ul.replaceChildren(...(o.length?o.slice(0,40).map(l=>fila(l)):[h('li',{},h('p',{textContent:t.nada}))]),...pocos);ul.scrollTop=0;ul.hidden=false}
const estado=l=>{const a=abierto(l);return a===null?[]:[h('em',{className:a?'si':'no',textContent:a?t.abierto:t.cerrado})]};
const fila=(l,corto,queda)=>h('li',{},h('button',{type:'button',onclick:()=>{$('res').hidden=true;$('q').blur();abrir(l,!queda)}},h('bdi',{textContent:nom(l)}),...(l.g==='refugio'?[]:estado(l)),h('small',{textContent:corto===true?l.s.p?.[lang]||'':l.s?lugar(l)||t['g'+l.s.g]:[tipo(l),lugar(l)].filter(Boolean).join(', ')})));
function directorio(){const ul=$('res'),tit=x=>h('li',{className:'t'},h('h3',{textContent:x}));ul.classList.add('dir');ul.replaceChildren(tit(t.emer),h('li',{className:'em'},...SV.emergencias.map(([n,x])=>h('a',{href:'tel:'+n},h('b',{textContent:n}),x[lang]))),h('li',{className:'rfl'},h('button',{type:'button',className:'rfb',textContent:t.refC,onclick:pideRef})),...['muni','nac','reg'].flatMap(g=>[tit(t['g'+g]),...SE.filter(l=>l.s.g===g).map(l=>fila(l))]));ul.scrollTop=0;ul.hidden=false}
// filtros que se suman a la categoria
const cajaF=()=>{const a=h('button',{type:'button',className:'ab',textContent:t.abierto,onclick:()=>{fab=!fab;filtro()}}),s=h('select',{ariaLabel:t.idioma,onchange:()=>{fid=s.value;filtro()}},h('option',{value:'',textContent:t.cualq}),...LG.map(k=>h('option',{value:k,textContent:LEN[k]})));s.value=fid;a.setAttribute('aria-pressed',fab);return h('li',{className:'fl'},a,h('label',{},h('span',{textContent:t.idiomas}),s))};
function filtro(){pasa();cats();cerrar();hayF()?lista():explorar()}
// sin nada escrito, el mismo panel muestra las categorias y los lugares para ir
function explorar(){const ul=$('res'),b=(x,f,c)=>{const e=h('button',{type:'button',textContent:x,onclick:f});c&&e.style.setProperty('--c',c);return e};ul.classList.remove('dir');ul.classList.add('exp');
  ul.replaceChildren(h('li',{className:'cg'},...Object.keys(CAT).map(k=>{const e=b(nomCat(t,k),()=>eligeCat(k),CAT[k]);e.setAttribute('aria-pressed',cat===k);e.prepend(h('i',{innerHTML:icono(k)}));return e})),h('li',{className:'t'},h('h3',{textContent:t.filtros})),cajaF(),h('li',{className:'t'},h('h3',{textContent:t.irA})),h('li',{className:'ig'},b(t.bT,()=>{ul.hidden=true;$('q').blur();VI?VI.todos():avisa(t.espera)}),...Object.keys(V).map(k=>b(t[k],()=>{ul.hidden=true;$('q').blur();vista(k)}))),...(BA.length?[h('li',{className:'t'},h('h3',{textContent:t.barrios})),h('li',{className:'ig'},...BA.map(q=>b(lang==='he'?q[0]:q[1],()=>{ul.hidden=true;$('q').blur();if(W.E.on)salirCaminar();cerrar();ir([q[2]-190,190,-q[3]+250],[q[2],0,-q[3]])})))]:[]),h('li',{},h('a',{className:'vl',href:'lista.html?lang='+lang,textContent:t.verLista})));ul.scrollTop=0;ul.hidden=false}
function eligeCat(k){$('q').value='';$('q').blur();cat=k;pasa();cats();cerrar();if(k==='gobierno'||fab||fid)lista();else $('res').hidden=true}
const quitaCat=()=>{cat=null;pasa();cats();cerrar();$('res').hidden=true};
$('q').oninput=lista;$('q').onfocus=()=>{capas(false);lista()};$('fb').onsubmit=e=>{e.preventDefault();if($('q').value.trim())$('res').querySelector('button')?.click()};
$('x').onclick=()=>{$('q').value='';lista();$('q').focus()};
$('abre').onclick=()=>{capas(false);if($('res').hidden)explorar();else $('res').hidden=true};
new MutationObserver(()=>$('abre').setAttribute('aria-expanded',!$('res').hidden)).observe($('res'),{attributes:true,attributeFilter:['hidden']});
addEventListener('keydown',e=>{if(e.code==='Escape'){$('res').hidden=true;$('q').blur();capas(false)}});
// solo la categoria elegida: tocarla abre su lista, la cruz la quita
function cats(){const c=$('cats');c.replaceChildren();for(const[on,x,f]of[[fab,t.abierto,()=>fab=false],[fid,LEN[fid],()=>fid='']])if(on)c.append(h('span',{className:'fi'},h('button',{type:'button',className:'ch sf',textContent:x,onclick:()=>{if($('res').hidden)lista();else $('res').hidden=true}}),h('button',{type:'button',className:'qx',title:t.quitar,ariaLabel:t.quitar+': '+x,innerHTML:X_ICO,onclick:()=>{f();pasa();cats();$('res').hidden=true}})));if(!cat)return;const b=h('button',{type:'button',className:'ch',textContent:nomCat(t,cat),onclick:()=>{if($('res').hidden)lista();else $('res').hidden=true}});b.style.setProperty('--c',CAT[cat]);
  c.append(h('span',{className:'fi'},b,h('button',{type:'button',className:'qx',title:t.quitar,ariaLabel:t.quitar+': '+nomCat(t,cat),innerHTML:X_ICO,onclick:quitaCat})));if(cat==='refugio')c.append(h('button',{type:'button',className:'ce',textContent:t.refC,onclick:pideRef}))}
const cruz=()=>h('button',{className:'x',type:'button',ariaLabel:t.cerrar,innerHTML:X_ICO,onclick:cerrar});
function cerrar(){if(CT){CT=null;pintaCalle()}VI?.cierra();$('card').hidden=true;$('card').classList.remove('sv','rf','ng');act=null;reab=null;espRef=false;marca(null);if(!W.E.on){RO=null;guia.clear()}if(ed){ed=null;C.elegir(null);sombra=true}}
function volar(l,vuela){if(vuela&&W.E.on&&l.fr){caminar(...frente(l));vuela=false}else if(vuela&&W.E.on)salirCaminar();return vuela}
function acercar(l){const f=l.fr,x=f?f[0]:l.x,z=-(f?f[1]:l.y);let dx=-.5,dz=.85;if(f){dx=Math.sin(f[2]);dz=Math.cos(f[2])}const n=Math.hypot(dx,dz);const p=[x+dx/n*62-dz/n*22,46,z+dz/n*62+dx/n*22],q=[x,4,z],r=$('card').getBoundingClientRect(),v=new T.Vector3();
  // en el telefono la ficha tapa el centro: se corre la camara hasta que el lugar quede en la parte libre de arriba
  if(!$('card').hidden&&r.width>innerWidth*.55){const e=vert()?1.35:1,ux=p[0]-q[0],uz=p[2]-q[2],m=Math.hypot(ux,uz),yy=(155+r.top)/2;lente.fov=40;lente.near=1;lente.far=9e3;lente.aspect=innerWidth/innerHeight;lente.updateProjectionMatrix();let k=0;
    for(let i=0;i<14;i++){lente.position.set(x+ux*e+ux/m*k,4+42*e,z+uz*e+uz/m*k);lente.lookAt(x+ux/m*k,4,z+uz/m*k);lente.updateMatrixWorld();k+=((1-v.set(x,4,z).project(lente).y)/2*innerHeight-yy)*.14}k=Math.max(0,Math.min(60,k));p[0]+=ux/m*k;p[2]+=uz/m*k;q[0]+=ux/m*k;q[2]+=uz/m*k}
  ir(p,q)}
function rutas(l,a){a.append(...F.rutas(l));if(l.fr&&!W.E.on)a.append(h('button',{type:'button',textContent:t.irapie,onclick:()=>caminar(...frente(l))}))}
// ficha de un servicio, o del edificio con todos sus servicios
function fichaS(l,vuela){const lu=l.s?l.lu:l,de=l.s?[]:l.ser;if(!l.s&&de.length===1)return fichaS(de[0],vuela);if(lu)vuela=volar(lu,vuela);cerrar();act=lu||null;reab=l;
  const c=$('card'),a=h('div',{className:'act'});if(l.s?.id==='refugios')a.append(h('button',{type:'button',className:'r',textContent:t.refC,onclick:pideRef}));if(lu)rutas(lu,a);botonC(l,a);
  c.classList.add('sv');c.replaceChildren(cruz(),h('h2',{textContent:nom(l)}),F.servicio(l,a,de.map(e=>fila(e,true))));c.hidden=false;marca(l);if(vuela&&lu)acercar(lu)}
// ---- enlace propio de cada ficha: queda en la barra de direcciones y se comparte por WhatsApp o QR
const idDe=l=>l.emb?'e-'+l.emb:l.id,marca=l=>{if(l)anota(l);const id=l&&idDe(l),u=new URL(location.href);if(u.searchParams.get('n')===(id||null))return;id?u.searchParams.set('n',id):u.searchParams.delete('n');try{history.replaceState(null,'',u)}catch{}};
const botonC=(l,a)=>{if(idDe(l))a.append(h('button',{type:'button',className:'cp',textContent:t.compartir,onclick:()=>{const c=$('card');c.replaceChildren(cruz(),h('h2',{},h('bdi',{textContent:nom(l)})),F.compartir(idDe(l),nom(l)));c.querySelector('.x').focus()}}))};
const porEnlace=id=>id.startsWith('e-')?EH[id.slice(2)]:[...LU,...SE].find(l=>l.id===id||l.al?.includes(id));
let reab=null,BA=[];mira($('card'));
function fichaE(l,vuela){const k=l.emb,e=EM[k];if(vuela&&W.E.on)salirCaminar();cerrar();act=l;reab=l;const c=$('card'),a=h('div',{className:'act'}),v=h('div',{className:'cu'},...foto(l,e.n[lang]),h('p',{className:'di',textContent:e.dir[lang]}),h('p',{textContent:e.t[lang]}),a);rutas({lat:e.la,lon:e.lo},a);botonC(l,a);marca(l);if(e.f.length)v.append(h('p',{className:'fu'},t.fte+' ',...e.f.flatMap(([n,u],i)=>[i?', ':'',enlace(u,n)])));c.classList.add('sv','ng');c.replaceChildren(cruz(),h('h2',{textContent:e.n[lang]}),v);c.hidden=false;if(vuela)ir(...VE[k])}
function abrir(l,vuela){if(l.vh)return l.vh==='todos'?VI.todos():VI.abre(l.vh);if(l.emb)return fichaE(l,vuela);if(l.hito)return vista(l.hito);if(l.edi)return listaEd(l.edi);if(l.rf)return fichaR(l,vuela);if(l.s||l.st)return fichaS(l,vuela);if(l.ap)vuela=false;vuela=volar(l,vuela);cerrar();act=l.ap?null:l;reab=l;const c=$('card'),a=h('div',{className:'act'});
  if(!l.ap)rutas(l,a);botonC(l,a);const o=l.ap?[]:(enEd(),enEd(l.ede));
  c.classList.add('sv','ng');c.replaceChildren(cruz(),h('h2',{},h('bdi',{textContent:nom(l)})),F.negocio(l,a,o.length>1?[h('button',{type:'button',textContent:t.otros.replace('#',o.length-1),onclick:()=>listaEd(l.ede)})]:[]));c.hidden=false;marca(l);if(vuela)acercar(l)}
// ---- que hay en cada edificio: la vidriera manda; sin vidriera, el punto tiene que caer adentro o al lado
let porEd=null;const enEd=e=>{if(!porEd){porEd=new Map();for(const l of LU){if(l.rf||l.ap)continue;const f=l.fr,b=f?C.edificioEn(f[0]-Math.sin(f[2])*.6,f[1]+Math.cos(f[2])*.6,1.5):C.edificioEn(l.x,l.y,l.nb||l.st?3:.01);if(!b)continue;l.ede=b;porEd.has(b)||porEd.set(b,[]);porEd.get(b).push(l)}}return porEd.get(e)||[]};
function listaEd(e){const q=enEd(e),c=$('card'),pie=W.E.on;cerrar();ed=e;C.elegir(e);sombra=true;reab={edi:e};c.classList.add('sv','ng');c.replaceChildren(cruz(),h('h2',{textContent:t.edif}),h('div',{className:'cu'},h('p',{textContent:t.edifN.replace('#',q.length)}),h('ul',{},...q.map(l=>fila(l,false,pie)))));c.hidden=false}
// un toque: primero el cartel, despues la vidriera mas cercana al dedo, despues todo el edificio
// tocar la calle: letrero en el lugar con el nombre, como se escribe en hebreo y otra calle cercana
let CT=null;const lc=$('etq').appendChild(document.createElement('div')),pisoP=new T.Plane(new T.Vector3(0,1,0),-C.CALZ);lc.className='lc';lc.setAttribute('role','status');lc.hidden=true;
const nCal=n=>lang==='he'?n[0]:n[1]||n[0];
function pintaCalle(){lc.replaceChildren();lc.hidden=!CT;if(!CT)return;const{n,cerca}=CT,x=n?nCal(n):t.sinCalle;lc.append(h('strong',{},h('bdi',{textContent:x})));if(n&&x!==n[0])lc.append(h('span',{lang:'he',dir:'rtl',textContent:n[0]}));if(cerca)lc.append(h('small',{},t.cercaDe+' ',h('bdi',{textContent:nCal(cerca)})))}
function tocaCalle(ray,b){const p=ray.ray.intersectPlane(pisoP,new T.Vector3());if(!p)return false;const d=p.distanceTo(ray.ray.origin);if(b&&b.d<d-.5||d>(W.E.on?150:2600))return false;const q=C.queCalle(p.x,-p.z,W.E.on?2:Math.min(20,2+d*.012));if(!q)return false;cerrar();CT={...q,v:p.setY(1)};pintaCalle();return true}
function toca(ray){$('pista').hidden=true;const s=ray.intersectObjects(C.LC.children,false)[0],b=C.tocar(ray),m=!edita&&ray.intersectObjects(C.EB.TAP,false)[0],w=!edita&&VI?.toca(ray);if(w&&(!b||w.d<b.d+.5)&&(!s||w.d<s.distance))return VI.abre(w.id,true);if(m&&(!b||m.distance<b.d+.5)&&(!s||m.distance<s.distance)){const k=m.object.userData.k,l=EH[k]||LU.find(l=>k==='muni'?l.c==='sitio:muni':l.n==='Madison Hotel Nahariya');if(l)return abrir(l)}
  if(edita&&!W.E.on)return b?edificio(b.e):cerrar();if(s&&(!b||s.distance<b.d+1))return abrir(s.object.userData.l);if(tocaCalle(ray,b))return;if(!b||W.E.on&&b.d>70)return cerrar();
  const q=enEd(b.e),dis=l=>Math.hypot(l.fr[0]-b.x,l.fr[1]-b.y),v=b.pared&&b.z<5&&q.filter(l=>l.fr).sort((m,n)=>dis(m)-dis(n))[0];if(v&&dis(v)<4.5)return abrir(v);if(q.length)return q.length>1?listaEd(b.e):abrir(q[0]);const habia=!$('card').hidden;cerrar();if(!habia)avisa(t.sinNeg,2200)}
function edificio(e){cerrar();ed=e;C.elegir(e);sombra=true;const c=$('card'),o=h('output',{textContent:e.f}),p=h('p',{textContent:[t.est,t.real,t.mano][e.src]});
  const pon=d=>{const f=Math.max(1,Math.min(45,e.f+d));if(f===e.f)return;C.altura(e,f);fix[e.id]=f;guarda('n3d-alturas',JSON.stringify(fix));o.textContent=f;p.textContent=t.mano;sombra=true;cop.hidden=false};
  const cop=h('button',{type:'button',textContent:t.copiar,hidden:!Object.keys(fix).length,onclick:async()=>{const s=JSON.stringify(fix);try{await navigator.clipboard.writeText(s);cop.textContent=t.copiado}catch{c.append(h('p',{textContent:t.copiaMal}),h('textarea',{value:s,readOnly:true,style:'width:100%;font-size:16px'}))}}});
  c.replaceChildren(cruz(),h('h2',{textContent:t.piso0}),h('div',{className:'num'},h('button',{type:'button',textContent:'−',ariaLabel:'-1',onclick:()=>pon(-1)}),o,h('button',{type:'button',textContent:'+',ariaLabel:'+1',onclick:()=>pon(1)})),p,h('div',{className:'act'},cop));c.hidden=false}
$('alt').onclick=()=>{edita=!edita;pintaAlt();capas(false);cerrar();if(edita){$('card').replaceChildren(cruz(),h('h2',{textContent:t.corr}),h('p',{textContent:t.corrAyuda}));$('card').hidden=false}};
// ---- refugio mas cercano, medido a pie por las calles
let espRef=false,RO=null,red=null,llego=false;const guia=new T.Group();S.add(guia);
const prepRed=()=>red??=fetch('data/caminos.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).then(J=>{const N=crearRed(J,D);for(const l of RF)if(!l.ap)l.E=N.engancha(l.x,l.y);return N}).catch(e=>{red=null;throw e});
// un punto por refugio (rojo) o caseta (naranja), siempre del mismo tamaño en pantalla
const puntos=new T.Group;S.add(puntos);puntos.visible=false;for(const[mi,col]of[[1,'#d9730d'],[0,'#c62822']])puntos.add((()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(RF.filter(l=>!l.ap&&!!l.rf.t==mi).flatMap(l=>[l.x,2,-l.y]),3));const k=document.createElement('canvas');k.width=k.height=64;const c=k.getContext('2d');c.beginPath();c.arc(32,32,30,0,7);c.fillStyle='#fff';c.fill();c.beginPath();c.arc(32,32,22,0,7);c.fillStyle=col;c.fill();const x=new T.CanvasTexture(k);x.colorSpace=T.SRGBColorSpace;const m=new T.Points(g,new T.PointsMaterial({map:x,size:13,sizeAttenuation:false,transparent:true,depthTest:false,depthWrite:false,toneMapped:false,fog:false}));m.renderOrder=11-mi;m.frustumCulled=false;return m})());
const alarma=()=>h('p',{className:'al',textContent:t.refAl});
function pideRef(){$('res').hidden=true;$('q').blur();if(yo)return midoRef('gps');cerrar();espRef=true;$('card').replaceChildren(cruz(),h('h2',{textContent:t.refC}),alarma(),h('p',{className:'tu',textContent:t.refBu}));$('card').hidden=false;prepRed().catch(()=>{});if(GP.E.on||GP.prende())pintaGps()}
async function midoRef(de,quedo,por){const[x,y]=de==='gps'?[meta.x,meta.y]:de==='pie'?[W.E.x,W.E.y]:[K.target.x,-K.target.z],sel=quedo&&RO&&reab!==RO.q[0].l?reab:null,pidio=espRef||!!RO||de==='gps';let N;try{N=await prepRed()}catch{cerrar();return avisa(t.refMal,6000)}if(!pidio)return;
  if(de==='gps'&&W.E.on)salirCaminar();const o=N.desde(x,y),q=RF.filter(l=>!l.ap).map(l=>({l,r:N.hasta(o,l.x,l.y,l.E)})).filter(e=>e.r).sort((a,b)=>a.r.m-b.r.m);if(!q.length)return avisa(t.refMal,6000);RO={de,x,y,q,por};espRef=false;fichaR(sel||q[0].l,!quedo)}
const largo=m=>m<995?Math.max(5,Math.round(m/(m<100?5:10))*(m<100?5:10))+t.um:(m/1000).toLocaleString(lang,{maximumFractionDigits:1})+t.uk,cuanto=m=>t.refM.replace('#1',largo(m)).replace('#2',Math.max(1,Math.ceil(m/75)));
function fichaR(l,vuela){const r=l.rf,ro=RO,e=ro?.q.find(e=>e.l===l),pie=W.E.on;if(vuela&&pie&&ro?.de!=='pie'){salirCaminar()}cerrar();RO=ro;act=l.ap?null:l;reab=l;const c=$('card'),v=h('div',{className:'cu'}),a=h('div',{className:'act'});
  if(ro)v.append(alarma());if(e)v.append(h('p',{className:'me',textContent:cuanto(e.r.m)}));if(ro&&ro.de!=='gps')v.append(h('p',{className:'tu',textContent:ro.de==='pie'?t.refPie:t.refSin}),...(ro.por?[h('p',{textContent:t[ro.por]})]:[]));else if(ro&&meta?.r>40)v.append(h('p',{className:'tu',textContent:t.refGps.replace('#',Math.round(meta.r/10)*10)}));
  v.append(h('p',{className:'di he'},h('bdi',{lang:'he',textContent:r.a})));if(lang!=='he'&&r.e)v.append(h('p',{className:'di',lang:'en',dir:'ltr',textContent:r.e}));if(r.t)v.append(h('p',{className:'di',textContent:r.l[LG.indexOf(lang)]}));v.append(h('p',{textContent:[nom(l),r.t?t.migD:r.s==null?'':r.s?t.refS:t.refT].filter(Boolean).join(', ')}));if(r.esc)v.append(h('p',{textContent:t.refE}));if(r.q<2)v.append(h('p',{className:'tu',textContent:t[(r.q?'refQ':'refU')+(r.t?'m':'')]}));
  if(l.ap)a.append(enlace(busca(r.a+' נהריה'),t.buscaDir,'p'));else{a.append(h('a',{className:'p',href:`https://www.google.com/maps/dir/?api=1&destination=${r.la},${r.lo}&travelmode=walking`,target:'_blank',rel:'noopener',textContent:t.ruta}));if(e&&!W.E.on)a.append(h('button',{type:'button',textContent:t.irapie,onclick:()=>andaRef(l,e,ro)}))}v.append(a);
  if(ro){const s=[];for(const x of ro.q)if(x.l!==l&&s.length<3&&![l,...s.map(y=>y.l)].some(y=>Math.hypot(y.x-x.l.x,y.y-x.l.y)<15))s.push(x);v.append(h('h3',{textContent:t.refO}),h('ul',{},...s.map(x=>h('li',{},h('button',{type:'button',onclick:()=>fichaR(x.l,true)},h('bdi',{textContent:x.l.rf.t?x.l.rf.l[LG.indexOf(lang)]:lang!=='he'&&x.l.rf.e||x.l.rf.a}),h('small',{textContent:nom(x.l)+', '+cuanto(x.r.m)}))))))}
  const f=RF.filter(x=>x.ap).length;v.append(r.t?h('p',{className:'fu'},t.refFm+' ',enlace('https://www.nahariya.muni.il/1001/','nahariya.muni.il'),'. '+t.refF3):h('p',{className:'fu'},t.refF+' ',enlace('https://miklat.co.il/he/shelters/nahariya/','miklat.co.il'),'. '+t.refF2+' ',enlace('https://www.nahariya.muni.il/0-1698017364-/',t.L.listaOf)));if(ro)v.append(h('p',{className:'fu'},t.refN.replace('#',f)+' ',h('button',{type:'button',className:'li',textContent:t.refV,onclick:sinPunto})));
  c.classList.add('sv','rf');c.replaceChildren(cruz(),h('h2',{textContent:e&&ro.q[0].l===l?t.refC:nom(l)}),v);c.hidden=false;
  if(e)trazo(e.r.p,W.E.on);if(!vuela||l.ap)return;if(e&&!W.E.on)encuadra(e.r.p);else if(!W.E.on)ir([l.x-60,95,-l.y+110],[l.x,0,-l.y])}
function sinPunto(){if(W.E.on)salirCaminar();cerrar();const ul=$('res');cat='refugio';pasa();cats();ul.classList.remove('dir','exp');ul.replaceChildren(...RF.filter(l=>l.ap).map(l=>fila(l)));ul.scrollTop=0;ul.hidden=false}
// la linea va por el centro de la calle; volando se ve a traves de los edificios, a pie queda en el suelo
function trazo(p,pie){guia.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});guia.clear();const L=p.reduce((s,c,i)=>i?s+Math.hypot(c[0]-p[i-1][0],c[1]-p[i-1][1]):0,0),w=pie?.32:Math.max(1.2,Math.min(8,L/95)),y=pie?C.VER+.06:1;
  for(const[k,col,o]of[[pie?1.4:1.75,0xffffff,8],[1,0xc62822,9]]){const P=[],I=[],R0=w*k/2;p.forEach(([x,z],i)=>{const n=P.length/3;P.push(x,y,-z);for(let j=0;j<=10;j++)P.push(x+Math.cos(j*.6283)*R0,y,-z+Math.sin(j*.6283)*R0);for(let j=0;j<10;j++)I.push(n,n+j+2,n+j+1);if(!i)return;const[a,b]=p[i-1],d=Math.hypot(x-a,z-b)||1,nx=-(z-b)/d*R0,ny=(x-a)/d*R0,m=P.length/3;P.push(a+nx,y,-(b+ny),a-nx,y,-(b-ny),x+nx,y,-(z+ny),x-nx,y,-(z-ny));I.push(m,m+1,m+2,m+2,m+1,m+3)});
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);const M=new T.Mesh(g,new T.MeshBasicMaterial({color:col,side:T.DoubleSide,depthTest:pie,depthWrite:false,transparent:true,toneMapped:false,fog:false,polygonOffset:true,polygonOffsetFactor:-2*(o-7),polygonOffsetUnits:-4*(o-7)}));M.renderOrder=o;M.frustumCulled=false;guia.add(M)}
  if(pie){const[x,z]=p.at(-1),k=document.createElement('canvas');k.width=512;k.height=256;const g=k.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,512,256);g.fillStyle='#c62822';g.fillRect(14,14,484,228);g.fillStyle='#fff';g.font='700 150px Rubik,Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(act?.rf?.t?'מיגונית':'מקלט',256,136);const tx=new T.CanvasTexture(k);tx.colorSpace=T.SRGBColorSpace;
    const s=new T.Sprite(new T.SpriteMaterial({map:tx,toneMapped:false,fog:false}));s.scale.set(3.2,1.6,1);s.position.set(x,C.VER+3.4,-z);const f=new T.Mesh(new T.CylinderGeometry(.9,.9,60,20,1,true),new T.MeshBasicMaterial({color:0xc62822,transparent:true,opacity:.28,side:T.DoubleSide,depthWrite:false,toneMapped:false,fog:false}));f.position.set(x,30,-z);guia.add(s,f)}}
// acomoda la camara para que todo el camino quede en la parte libre de la pantalla, sin tapar con la ficha
const lente=new T.PerspectiveCamera();function encuadra(p){const r=$('card').getBoundingClientRect(),W0=innerWidth,H0=innerHeight,ancha=r.width>W0*.55,x0=ancha?40:r.left<W0/2?r.right+40:80,x1=ancha?W0-40:r.left<W0/2?W0-90:r.left-40,y0=ancha?165:185,y1=ancha?r.top-16:H0-100,q=new T.Vector3(p[0][0],0,-p[0][1]),d=new T.Vector3(0,.89,.46);let s=300;
  lente.fov=40;lente.near=1;lente.far=9e3;lente.aspect=W0/H0;lente.updateProjectionMatrix();for(let k=0;k<30;k++){lente.position.copy(q).addScaledVector(d,s);lente.lookAt(q);lente.updateMatrixWorld();let a=1e9,b=-1e9,c=1e9,e=-1e9;for(const[x,y]of p){v3.set(x,1,-y).project(lente);const X=(v3.x+1)/2*W0,Y=(1-v3.y)/2*H0;a=Math.min(a,X);b=Math.max(b,X);c=Math.min(c,Y);e=Math.max(e,Y)}
    const m=2*s*Math.tan(.349)/H0;q.x+=((a+b)/2-(x0+x1)/2)*m*.9;q.z+=((c+e)/2-(y0+y1)/2)*m;s=Math.max(150,Math.min(3500,s*Math.pow(Math.max((b-a)/Math.max(80,x1-x0),(e-c)/Math.max(80,y1-y0)),.7)))}
  const o=d.multiplyScalar(s/(vert()?1.35:1));ir([q.x+o.x,o.y,q.z+o.z],[q.x,0,q.z],1300)}
function andaRef(l,e,ro){const p=e.r.p,i=p.findIndex(c=>Math.hypot(c[0]-p[0][0],c[1]-p[0][1])>6),q=p[i<0?p.length-1:i];caminar(p[0][0],p[0][1],Math.atan2(q[1]-p[0][1],q[0]-p[0][0]));RO=ro;act=l;llego=false;trazo(p,true)}
const llegada=()=>{if(!W.E.on||llego||!act?.rf||!guia.children.length||Math.hypot(W.E.x-act.x,W.E.y-act.y)>14)return;llego=true;avisa(t.refLl,4000)};
// en una emergencia: ALERTA=true deja el boton rojo de refugio siempre a la vista, en el mapa y a pie
const ALERTA=false;document.body.classList.toggle('alerta',ALERTA);
$('cam').onclick=()=>{const q=K.target,x=q.x,y=-q.z;caminar(...(C.calle(x,y).d<160?[x,y]:[0,-8]))};$('refu').onclick=pideRef;(window.requestIdleCallback||(f=>setTimeout(f,3000)))(()=>prepRed().catch(()=>{}));
let ab=null;R.domElement.addEventListener('pointerdown',e=>{ab=[e.clientX,e.clientY];$('res').hidden=true;$('q').blur();capas(false)});
let dedos=0;R.domElement.addEventListener('pointerdown',()=>dedos++);for(const k of['pointerup','pointercancel'])R.domElement.addEventListener(k,()=>dedos=Math.max(0,dedos-1));
// arrastrar suelta el bus; girar o acercar con dos dedos no
R.domElement.addEventListener('pointermove',e=>{if(VI?.sigue&&ab&&dedos===1&&e.buttons===1&&Math.hypot(e.clientX-ab[0],e.clientY-ab[1])>14)VI.suelta()});
R.domElement.addEventListener('pointerup',e=>{if(!ab||Math.hypot(e.clientX-ab[0],e.clientY-ab[1])>7)return;const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam);toca(ray)});

// ---- carteles de calle y globos de lugares
const mkP=(n,p,tag)=>[...Array(n)].map(()=>p.appendChild(document.createElement(tag)));
const cal=mkP(movil?8:14,$('etq'),'b'),glo=mkP(movil?8:16,$('pins'),'button').map(b=>(b.type='button',b.append(h('i'),h('span',{dir:'auto'})),b));
const NC=D.nombres.map(([n,e,x,y])=>({n,e,v:new T.Vector3(x,2,-y)}));const ponV=l=>{l.v=new T.Vector3(l.fr?l.fr[0]:l.x,l.fr?6.4:l.rf?3:C.techo(l.x,l.y)+6,-(l.fr?l.fr[1]:l.y))};LU.forEach(ponV);
// de lejos solo se rotulan unos pocos puntos de referencia; los negocios aparecen al acercarse o al elegir una categoria
// la misma cosa no lleva dos carteles: la ficha de datos abiertos sigue en el buscador
LU.forEach(l=>l.eco=l.c==='train_station'||/ליברמן|^טיילת נהריה$/.test(l.n));
const EH=Object.fromEntries(Object.entries({estacion:12,torre:30,muelle:7,lieberman:15,arena:26,nhr:9}).map(([k,z])=>[k,{emb:k,g:'',n:k,color:'#1b4f9c',v:new T.Vector3(EM[k].x,z,-EM[k].y)}]));
const HITOS=[LU.find(l=>l.c==='sitio:muni'),...Object.values(EH),...[['bulevar',-90,12,5]].map(([k,x,y,z])=>({hito:k,g:'',n:k,color:'#1b4f9c',v:new T.Vector3(x,z,-y)}))].filter(Boolean),CERCA=()=>vert()?300:230;
const v3=new T.Vector3(),pan=v=>{v3.copy(v).project(cam);return v3.z<1&&[(v3.x+1)/2*innerWidth,(1-v3.y)/2*innerHeight]};
function rotulos(){const pc=CT&&pan(CT.v);if(CT){lc.style.visibility=pc?'':'hidden';if(pc){const m=lc.offsetWidth/2+10;lc.style.transform=`translate(-50%,-100%) translate(${Math.max(m,Math.min(innerWidth-m,pc[0]))}px,${Math.max(lc.offsetHeight+(W.E.on?70:innerWidth<620?130:80),Math.min(innerHeight-60,pc[1]-14))}px)`}}if(W.E.on){VI?.chapas(pan,()=>false);for(const e of glo)e.style.display='none';for(const e of cal)e.style.display='none';const n=W.E.via?.n,x=n&&W.E.via.d<30?(lang==='he'?n[0]:n[1]||n[0]):'';if($('rot').textContent!==x)$('rot').textContent=x;$('rot').hidden=!x;return}const D0=cam.position.distanceTo(K.target),oc=[],lib=(x,y,w,a)=>{if(oc.some(o=>Math.abs(o[0]-x)<(o[2]+w)/2&&Math.abs(o[1]-y)<(o[3]+a)/2))return false;oc.push([x,y,w,a]);return true};
  const arr=FIL||VI?160:110,ok=p=>{if(!p)return false;const x=lang==='he'?innerWidth-p[0]:p[0];return x>56&&x<innerWidth-(p[1]>innerHeight-378?150:70)&&p[1]>arr&&p[1]<innerHeight-74};let i=0;if(pc)oc.push([pc[0],pc[1]-14-lc.offsetHeight/2,lc.offsetWidth+16,lc.offsetHeight+16]);
  const cerca=D0<CERCA(),tope=FIL||act||RO?glo.length:cerca?(movil?6:10):HITOS.length,cand=[];if(cerca&&!FIL&&!RO&&!edita)for(const l of Object.values(EH)){const d=cam.position.distanceTo(l.v);if(l!==act&&d<260)cand.push([d*.4,l])}if(!FIL&&!RO&&!edita&&!cerca)for(const l of HITOS)if(l!==act)cand.push([cam.position.distanceTo(l.v),l]);if(act)cand.push([-1,act]);if(RO)for(const e of RO.q.slice(0,4))if(e.l!==act)cand.push([-.5,e.l]);if(!edita&&(cerca||FIL))for(const l of FIL||LU)if(l!==act&&!l.ap&&!l.cerro&&(FIL||!l.eco)&&(FIL?1:l.g!=='util'&&l.g!=='refugio')&&(!RO||l.g==='refugio')){const d=cam.position.distanceTo(l.v)*(l.st?.6:1);if(d<(FIL?4000:Math.min(700,D0*1.6+60)))cand.push([d,l])}
  cand.sort((a,b)=>a[0]-b[0]);for(const[,l]of cand){if(i>=tope)break;const p=pan(l.v);if(!ok(p)&&l!==act||!p)continue;const nl=l.c==='sitio:muni'?t.gmuni:l.emb&&EM[l.emb].c?EM[l.emb].c[lang]:nom(l),w=Math.min(170,44+nl.length*7);if(!lib(p[0],p[1]-28,w+36,74)&&l!==act)continue;const b=glo[i++];if(b.l!==l||b.g!==lang){b.l=l;b.g=lang;b.lastChild.textContent=nl;b.firstChild.innerHTML=icono(l.emb||l.hito?'paseo':l.g);b.style.setProperty('--c',l.color);b.onclick=()=>abrir(l,true)}b.className=l===act?'on':'';b.style.transform=`translate(-50%,-100%) translate(${p[0]}px,${p[1]-12}px)`;b.style.display=''}
  for(;i<glo.length;i++)glo[i].style.display='none';
  VI?.chapas(pan,ok,lib,!edita&&!RO&&!FIL);
  i=0;const topeC=cerca?cal.length:3;if(D0>620&&!FIL&&!RO)for(const q of BA){if(i>=cal.length)break;const p=pan(q.v??=new T.Vector3(q[2],12,-q[3])),x=lang==='he'?q[0]:q[1];if(!ok(p)||!lib(p[0],p[1],34+x.length*8,32))continue;const e=cal[i++];if(e.textContent!==x)e.textContent=x;e.className='ba';e.style.transform=`translate(-50%,-50%) translate(${p[0]}px,${p[1]}px)`;e.style.display=''}if(D0<2000){const s=NC.map(c=>[cam.position.distanceTo(c.v),c]).filter(c=>c[0]<Math.max(420,D0*1.7)).sort((a,b)=>a[0]-b[0]);const ya=new Set;for(const[,c]of s){if(i>=topeC)break;const x=lang==='he'?c.n:c.e||c.n;if(ya.has(x))continue;const p=pan(c.v);if(!ok(p)||!lib(p[0],p[1],30+x.length*8,30))continue;ya.add(x);const e=cal[i++];e.className='';if(e.textContent!==x)e.textContent=x;e.style.transform=`translate(-50%,-50%) translate(${p[0]}px,${p[1]}px)`;e.style.display=''}}
  for(;i<cal.length;i++)cal[i].style.display='none'}

// ---- idioma
const ESC='<path d="M3 11.5 12 4l9 7.5M5.5 10v10h13V10M9.5 20v-6h5v6"/>';
function idioma(){t=TX[lang];pintaCalle();document.documentElement.lang=lang;document.documentElement.dir=lang==='he'?'rtl':'ltr';$('lang').value=lang;$('q').placeholder=t.buscar;$('q').ariaLabel=t.buscar;$('x').ariaLabel=t.cerrar;for(const[i,k]of[['gps','gps'],['norte','norte'],['mas','mas'],['menos','menos'],['alt','corr'],['cam','caminar'],['capas','capas'],['abre','explora']]){$(i).title=t[k];$(i).ariaLabel=t[k]}$('lang').ariaLabel='Idioma / שפה / Language / Язык / Langue';document.title=t.titulo;
  $('cred').replaceChildren(t.cred+' ',h('a',{href:'https://www.openstreetmap.org/copyright',target:'_blank',rel:'noopener',textContent:'OpenStreetMap'}),', Microsoft, Meta, ',h('a',{href:'https://overturemaps.org',target:'_blank',rel:'noopener',textContent:'Overture'}),'. '+t.bT+': ',h('a',{href:'https://open-bus-map-search.hasadna.org.il/',target:'_blank',rel:'noopener',textContent:'Hasadna'}),' (',h('a',{href:'https://creativecommons.org/licenses/by-sa/4.0/',target:'_blank',rel:'noopener',textContent:'CC BY-SA'}),'). '+t.adorno);VI?.chip();
  $('salir').textContent=t.salir;$('pista').textContent=movil?t.pistaM:t.pista;$('palo').ariaLabel=t.caminar;$('refu').innerHTML=`<svg viewBox="0 0 24 24">${ESC}</svg>`;$('refu').title=$('refu').ariaLabel=t.refC;$('idk').textContent=lang.toUpperCase();$('alt').lastElementChild.textContent=t.corr;$('pcap').ariaLabel=t.capas;cats();amb();if(!$('res').hidden)$('res').classList.contains('exp')?explorar():lista();if(reab)abrir(reab)}
$('lang').onchange=e=>{lang=e.target.value;guarda('n3d-lang',lang);idioma()};idioma();

// ---- bucle
const talla=()=>{R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};addEventListener('resize',talla);talla();
let ult=new T.Vector3(1e9),uext=0,fr=0,az0=0;
let am={mar:1e3,canal:1e3},completa=false,destape=1e12;const alCompletar=()=>{porEd=null;for(const e of C.ED)if(fix[e.id]&&e.f!==fix[e.id])C.altura(e,fix[e.id]);for(const l of LU)if(!l.fr&&!l.rf)l.v.y=C.techo(l.x,l.y)+6;(window.requestIdleCallback||setTimeout)(()=>enEd());const vida=()=>import('./vida.js').then(m=>{VI=m.crearVida({S,R,cam,C,K,D,movil,quieto,ir,X:{get t(){return t},get lang(){return lang},avisa},tarjeta:(n,r)=>{if(W.E.on)salirCaminar();cerrar();reab=r;const c=$('card');c.classList.add('sv');c.replaceChildren(cruz(),...n);c.hidden=false}});n3d.VI=VI}).catch(e=>console.error('vida',e));
  if(!vidaYa)setTimeout(()=>(L.noche<.9?C.preparaNoche(R,cam):Promise.resolve()).finally(vida),900);vidaYa=true};let vidaYa=false;
function cuadro(dt){const iba=!!viaje;
  if(!completa&&performance.now()>destape+450){completa=!C.sigue(movil?5:9,!quieto);if(completa||fr%14===0)sombra=true;if(completa)alCompletar()}if(C.brota(dt)&&fr%6===0)sombra=true;
  if(viaje){viaje.t=Math.min(1,viaje.t+dt*1000/viaje.ms);const e=viaje.t<.5?4*viaje.t**3:1-(-2*viaje.t+2)**3/2;cam.position.lerpVectors(viaje.a,viaje.p,e);K.target.lerpVectors(viaje.b,viaje.q,e);if(viaje.t===1)viaje=null}
  if(W.E.on){W.paso(dt);K.target.set(W.E.x,0,-W.E.y)}else{K.target.x=Math.max(-1600,Math.min(1900,K.target.x));K.target.z=Math.max(-2600,Math.min(2400,K.target.z));K.target.y*=viaje?1:.98;K.update()}
  const d=cam.position.distanceTo(K.target);if(W.E.on){S.fog.near=90;S.fog.far=1500;cam.near=.2}else{S.fog.near=600+d*.8;S.fog.far=5000+d*1.3;cam.near=Math.max(2,d/90)}cam.updateProjectionMatrix();
  C.detalle(cam.position,movil?.75:1.2);if(!quieto||fr<2)C.mover(quieto?0:dt,K.target,W.E.on||cam.position.y<230,W.E.on);if(L.paso(dt,quieto)&&fr%3===0)sombra=true;if(fr%600===599&&L.sol_())sombra=true;if(VI){VI.paso(dt);if(fr%30===0)VI.noche(L.noche)}if(W.E.on){if(fr%12===0)am=C.ambiente(W.E.x,W.E.y);SO.ambiente({...am,auto:C.autoCerca,via:W.E.via?.d<18?W.E.via.w:0,noche:L.noche});if(C.bocina)SO.bocina()}if(W.E.on||fr%8===0)C.carteles(K.target,W.E.on||cam.position.y<120?(movil?16:30):0);
  const ext=Math.min(2600,W.E.on?(dir.y<.4?115:75):Math.max(170,d*1.15));if(sombra||(W.E.on&&fr%(movil?3:2)===0)||ult.distanceTo(K.target)>ext*.12||Math.abs(uext-ext)>ext*.12){const c=sol.shadow.camera;c.left=c.bottom=-ext;c.right=c.top=ext;c.near=10;c.far=6000;c.updateProjectionMatrix();sol.target.position.copy(K.target);sol.position.copy(K.target).addScaledVector(dir,3000);R.shadowMap.needsUpdate=fr>0||quieto;if(!fr&&!quieto)sol.shadow.intensity=0;ult.copy(K.target);uext=ext;sombra=!R.shadowMap.needsUpdate}if(R.shadowMap.needsUpdate)sol.shadow.intensity=1;
  puntoYo(dt);llegada();puntos.visible=!W.E.on&&(cat==='refugio'||!!RO);for(const m of puntos.children)m.material.size=(movil?12:13)*pr;AC.render(S,cam);rotulos();const az=Math.atan2(cam.position.x-K.target.x,cam.position.z-K.target.z);if(iba||viaje||!fr||W.E.on)az0=az;$('norte').hidden=Math.cos(az-az0)>.985;$('norte').firstElementChild.style.transform=`rotate(${az}rad)`;fr++}
const ini=location.hash.slice(1);vista(V[ini]?ini:'bulevar',0);addEventListener('hashchange',()=>{const k=location.hash.slice(1);if(V[k])vista(k)});
let a=performance.now(),ac=0,nc=0,lig=false;
const paso=n=>{const dt=Math.min(.1,(n-a)/1000);ac+=n-a;a=n;if(!completa)ac=nc=0;else if(++nc===45){const m=ac/45;if(m>36&&m<400){if(alta){if(AC.baja()){ac=nc=0;cuadro(dt);return}fueLenta()}const p0=Math.min(devicePixelRatio,.85);if(pr>p0){pr=Math.max(p0,pr*.8);R.setPixelRatio(pr);talla()}else if(!lig){lig=true;C.ligero();sol.shadow.mapSize.setScalar(1024);sol.shadow.map?.dispose();sol.shadow.map=null;sombra=true}}ac=nc=0}cuadro(dt)};
window.n3d={R,zonas:[],porEnlace,encaja:b=>{const n=encaja(LU,b);LU.forEach(l=>l.v||ponV(l));pasa();return n},enEd,Ray:T.Raycaster,W,L,SO,S,caminar,salirCaminar,cuadro,ir,vista,abrir,LU,C,K,cam,SE,SV,GP,RF,pideRef,guia,ro:()=>RO,yo:()=>yo&&{...yo,sigo,giro:giroYo},info:()=>R.info.render,parar:()=>R.setAnimationLoop(null),get lista(){return completa}};
// los shaders se compilan en paralelo mientras se ve la portada; sin esto el telefono se congela
$('lp').value=99;L.paso(0,true);await Promise.race([R.compileAsync(S,cam),new Promise(r=>setTimeout(r,6000))]);cuadro(0);$('load').classList.add('off');setTimeout(()=>$('load').remove(),700);a=destape=performance.now();setTimeout(()=>R.setAnimationLoop(paso),60);
// los demas barrios llegan por zonas, primero la mas cercana a lo que se mira. Con ahorro de datos o poca memoria, solo al acercarse
(async()=>{const pausa=ms=>new Promise(s=>setTimeout(s,ms)),trae=async u=>{for(let i=0;;i++)try{const r=await fetch(u);if(!r.ok)throw Error(r.status);return await r.json()}catch{await pausa(Math.min(3e4,2e3*2**i))}};
  const Z=await trae('data/zonas.json'),faltan=[...Z.zonas],ahorra=navigator.connection?.saveData||navigator.deviceMemory<=2;BA=Z.barrios;if(!$('res').hidden&&$('res').classList.contains('exp'))explorar();
  const lejos=([,x0,y0,x1,y1])=>{const q=viaje?.q||K.target,x=q.x,y=-q.z;return Math.hypot(Math.max(x0-x,0,x-x1),Math.max(y0-y,0,y-y1))};
  while(faltan.length){faltan.sort((a,b)=>lejos(a)-lejos(b));const D0=cam.position.distanceTo(viaje?.q||K.target);if(ahorra&&lejos(faltan[0])>350+D0*.6){C.entera=true;await pausa(700);continue}
    const z=faltan.shift(),Q=abreDatos(await trae('data/zonas/'+z[0]+'.json'));C.entera=!faltan.length;C.agranda(Q);if(completa){completa=false;ac=nc=0}n3d.zonas.push(z[0])}})();
// un enlace compartido abre su ficha; la planilla se pide despues de mostrar el mapa
{const id=ID0;const ve=()=>{const l=id&&porEnlace(id);if(l)abrir(l,true);return l};const l=ve();Promise.all([planilla(),fichas()]).then(([b,f])=>{const de=reab;XF.prop=f.activo?BASE?BASE+'/':'./':'';const k=encaja(LU,b)+aplica(LU,f.l);if(f.activo&&!k&&de&&de===reab&&de.nb&&!de.emb&&!$('card').querySelector('.comp'))abrir(de);if(k){LU.forEach(l=>l.v||ponV(l));porEd=null;pasa();if(de&&de===reab&&!$('card').querySelector('.comp')&&de.nb?.ok)abrir(de)}if(id&&!l&&!ve())avisa(t.noEsta,5000)})}
}catch(e){console.error(e);const u=new URLSearchParams(location.search);u.set('lang',lang);if(ID0)u.set('n',ID0);u.set('sin3d','1');location.replace('lista.html?'+u)}
