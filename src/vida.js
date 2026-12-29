// Buses y trenes sobre el mapa: maqueta, carteles, seguimiento, ficha y aviso de estado.
// Solo se dibuja lo que informa la fuente. El tren por horario aparece unicamente cuando no hay posiciones, y siempre rotulado
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {crearTransito,salidas,VIEJO} from './transito.js';
import {h,enlace} from './ficha.js';
import {marca} from './ciudad.js';
const HORARIO='https://nahariya-portal.vercel.app/api/transit',ICO={bus:'<svg viewBox="0 0 24 24"><path d="M5 4h14v13H5zM5 11h14M7 17v3M17 17v3"/></svg>',tren:'<svg viewBox="0 0 24 24"><path d="M7 3h10a2 2 0 0 1 2 2v11H5V5a2 2 0 0 1 2-2zM5 10h14M8 16l-3 5M16 16l3 5"/></svg>'};
const pinta=(g,c)=>{g=g.index?g.toNonIndexed():g;const k=new T.Color(c),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([k.r,k.g,k.b],i*3);g.setAttribute('color',new T.BufferAttribute(a,3));g.deleteAttribute('uv');return g};
const caja=(x,y,z,px,py,pz,c)=>pinta(new T.BoxGeometry(x,y,z).translate(px,py,pz),c);
// bus: algo mas grande que el real para reconocerlo desde arriba
const modelo=()=>{const L=[caja(11.4,1.35,2.7,0,1.15,0,0x2f8f4b),caja(11.3,1.1,2.62,0,2.3,0,0x24343d),caja(11.4,.35,2.7,0,3,0,0xffffff),caja(3,.35,1.7,-2,3.3,0,0xe8eef0),caja(.08,1.5,2.3,5.72,2.05,0,0x2b4250),caja(.1,.26,.5,5.74,.95,.85,0xfff2b8),caja(.1,.26,.5,5.74,.95,-.85,0xfff2b8),caja(.1,.24,.4,-5.74,1,.95,0xc92f22),caja(.1,.24,.4,-5.74,1,-.95,0xc92f22)];
  for(const x of[-4.4,-1.5,1.4,4.6])L.push(caja(.14,1.12,2.66,x,2.3,0,0xffffff));for(const x of[-3.4,3.6])for(const z of[-1.18,1.18])L.push(pinta(new T.CylinderGeometry(.52,.52,.36,12).rotateX(Math.PI/2).translate(x,.52,z),0x17191b));return mergeGeometries(L)};
export function crearVida({S,R,cam,C,K,D,X,movil,quieto,tarjeta,cerrar,ir,alTocar}){
  const local=/^(localhost|127\.|.*\.vercel\.app$)/.test(location.hostname),TR=crearTransito({calles:D.calles,vias:D.vias,url:local?'/api/buses':'https://nahariya-3d.vercel.app/api/buses'});
  const MAX=60,mat=marca(new T.MeshLambertMaterial({vertexColors:true})),im=new T.InstancedMesh(modelo(),mat,MAX),O=new T.Object3D();im.count=0;im.castShadow=true;im.frustumCulled=false;im.visible=false;S.add(im);
  // via principal, de sur a norte: los vagones van a los dos lados del punto informado
  const RV=TR.RV,o=RV.cerca(-498,-2384,60)[0],f=RV.cerca(442,6,60),via=o&&f.length?RV.camino(o,f,6e3)?.p:null,VS=[0];if(via)for(let i=1;i<via.length;i++)VS.push(VS[i-1]+Math.hypot(via[i][0]-via[i-1][0],via[i][1]-via[i-1][1]));
  const enVia=s=>{s=Math.max(0,Math.min(VS.at(-1)-.01,s));let i=1;while(VS[i]<s)i++;const f=(s-VS[i-1])/(VS[i]-VS[i-1]),A=via[i-1],B=via[i];return[A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f,Math.atan2(B[1]-A[1],B[0]-A[0])]};
  const sVia=(x,y)=>{let m=[1e9,0];for(let i=1;i<via.length;i++){const A=via[i-1],B=via[i],l=VS[i]-VS[i-1],k=Math.max(0,Math.min(1,((x-A[0])*(B[0]-A[0])+(y-A[1])*(B[1]-A[1]))/(l*l||1))),d=Math.hypot(A[0]+(B[0]-A[0])*k-x,A[1]+(B[1]-A[1])*k-y);if(d<m[0])m=[d,VS[i-1]+l*k]}return m};
  let lista=[],hor=null,pideHor=null,sigue=null,abierta=null,listo=false,ultQ=0,prox=0;const EST=via?sVia(400,-140)[1]:0,ahora=()=>Date.now()/1e3;
  // el horario del portal puede tardar medio minuto: mientras tanto vale la copia del sitio, si no vencio
  const trae=(u,ms)=>fetch(u,{signal:AbortSignal.timeout(ms)}).then(r=>{if(!r.ok)throw Error(r.status);return r.json()}),vale=j=>j?.train?.length&&j.validTo>=new Date().toISOString().slice(0,10);
  const horario=()=>pideHor??=(async()=>{const red=trae(HORARIO,9e4).then(j=>{if(j?.train?.length)hor=j});red.catch(()=>{});try{const j=await trae('data/trenes.json',15e3);if(!hor&&vale(j))hor=j}catch{}if(!hor)try{await red}catch{pideHor=null}return hor})();
  const pide=()=>TR.pide().then(()=>{const k=TR.estado(ahora()).k;if(k==='viejo'||k==='falla')horario();chip()});
  const bucle=()=>{clearTimeout(prox);if(document.hidden)return;pide().finally(()=>{clearTimeout(prox);prox=setTimeout(bucle,60e3)})};document.addEventListener('visibilitychange',bucle);
  const hm=s=>new Intl.DateTimeFormat(X.lang,{timeZone:'Asia/Jerusalem',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(s*1e3),hmM=m=>String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
  function calcula(){const a=ahora(),k=TR.estado(a).k,l=TR.paso(a);
    // tren segun horario: solo sin posiciones reales
    if((k==='viejo'||k==='falla')&&hor&&via)for(const x of salidas(hor,Date.now(),-2.5,2)){if(x.en>9)continue;const s=x.en>0?0:-x.en*60,d=s<50?.25*s*s:625+25*(s-50),p=EST-d;if(p<60)continue;const[q,w,g]=enVia(p);l.push({id:'h'+x.m,tren:true,prog:true,x:q,y:w,a:g,v:0,sal:x})}
    return l}
  function paso(dt){if(!listo)return;if(quieto&&performance.now()-ultQ<5e3)return;ultQ=performance.now();lista=calcula();
    let n=0,vg=0;const ev=[],ps=[],vag=[];for(const q of lista){if(q.tren){if(!via)continue;const[d,s]=sVia(q.x,q.y);if(d>70&&!q.prog)continue;let k=0;for(const p of ps)if(Math.abs(p-s)<118)k++;ps.push(s);for(let i=-2;i<=2;i++){const w=s+i*22;if(w<0||w>VS.at(-1))continue;const[x,y,a]=enVia(w);vag.push([x-Math.sin(a)*5*k,y+Math.cos(a)*5*k,a])}q.v3=new T.Vector3(q.x,9,-q.y);continue}
      if(n>=MAX)continue;let x=q.x+Math.sin(q.a)*1.7,y=q.y-Math.cos(q.a)*1.7;
      // varios buses en la misma parada: se ponen en fila
      for(let k=0;k<8&&ev.some(e=>Math.hypot(e.x-x,e.y-y)<(Math.abs(Math.cos(e.a-q.a))>.7?11:7));k++){x-=Math.cos(q.a)*12.6;y-=Math.sin(q.a)*12.6}
      O.position.set(x,C.CALZ,-y);O.rotation.set(0,q.a,0);O.scale.setScalar(1.12);O.updateMatrix();im.setMatrixAt(n,O.matrix);q.i=n++;ev.push({x,y,a:q.a,u:q.v,i:-1});q.v3=new T.Vector3(x,5.2,-y)}
    im.count=n;im.instanceMatrix.needsUpdate=true;im.boundingSphere=null;C.vagones(vag);C.reales=ev;
    if(sigue){const q=lista.find(q=>q.id===sigue);if(q){const e=1-Math.exp(-dt*2.5),dx=(q.v3.x-K.target.x)*e,dz=(q.v3.z-K.target.z)*e;K.target.x+=dx;K.target.z+=dz;cam.position.x+=dx;cam.position.z+=dz}}
    if(abierta&&performance.now()-tic>1e3){tic=performance.now();refresca()}}
  let tic=0,refresca=()=>{};
  const linea=q=>q.prog?X.t.tren:q.tren?X.t.tren:q.r?.l||'?',nombre=q=>q.tren?X.t.tren:q.r?.l?X.t.busN.replace('#',q.r.l):X.t.sinL,
    // el destino va como en el cartel del bus, en hebreo
    dest=q=>q.sal?(X.lang==='he'?q.sal.d.he:q.sal.d.en):q.r?.d?[q.r.d[0],q.r.d[1]&&!q.r.d[0].includes(q.r.d[1])?q.r.d[1]:''].filter(Boolean).join(', '):'';
  // ---- carteles con el numero de linea
  const caj=h('div',{id:'buses'});document.getElementById('pins').after(caj);const ch=[...Array(movil?9:18)].map(()=>{const b=h('button',{type:'button'});b.style.display='none';caj.append(b);return b});
  function chapas(pan,ok,lib,ver){let i=0;if(listo&&ver)for(const q of[...lista].filter(q=>q.v3).sort((a,b)=>(b.id===abierta)-(a.id===abierta)||a.v3.distanceToSquared(cam.position)-b.v3.distanceToSquared(cam.position))){if(i>=ch.length)break;if(q.v3.distanceTo(cam.position)>1500&&q.id!==abierta)continue;const p=pan(q.v3);if(!ok(p))continue;const x=linea(q)+(q.prog?' · '+hmM(q.sal.m):'');if(!lib(p[0],p[1]-16,34+x.length*8,30)&&q.id!==abierta)continue;const b=ch[i++];if(b.k!==q.id+x+X.lang){b.k=q.id+x+X.lang;b.innerHTML=ICO[q.tren?'tren':'bus'];b.append(h('bdi',{textContent:x}));b.ariaLabel=nombre(q)+' '+dest(q);b.onclick=()=>abre(q.id,true)}b.className=(q.tren?'tr':'')+(q.prog?' pr':'')+(q.id===abierta?' on':'');b.style.transform=`translate(-50%,-100%) translate(${p[0]}px,${p[1]}px)`;b.style.display=''}for(;i<ch.length;i++)ch[i].style.display='none'}
  // ---- ficha de un vehiculo
  const fuente=()=>h('p',{className:'fu'},X.t.fte+' ',enlace('https://open-bus-map-search.hasadna.org.il/','Open Bus, Hasadna'),' (',enlace('https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 4.0'),')');
  const proximos=()=>{const u=h('ul',{className:'pt'}),t=X.t,z=h('div',{},h('h3',{textContent:t.proxT}),u);const pon=()=>{const l=salidas(hor,Date.now(),0,4);u.replaceChildren(...l.length?l.map(x=>h('li',{},h('b',{textContent:hmM(x.m)}),' ',h('bdi',{textContent:X.lang==='he'?x.d.he:x.d.en}))):[h('li',{textContent:t.sinConf})])};u.append(h('li',{textContent:'…'}));horario().then(pon);return z};
  function abre(id,acerca){const q=lista.find(q=>q.id===id);if(!q)return X.avisa(X.t.yaNo,3500);const t=X.t,c=h('div',{className:'cu'}),pos=h('p',{className:'po'}),bs=h('button',{type:'button',className:'p',onclick:()=>{sigue=sigue===id?null:id;if(sigue)alSeguir();pinta()}});
    tarjeta([h('h2',{textContent:nombre(q)}),c],{vh:id});abierta=id;let ult=null;
    const pinta=()=>{bs.textContent=sigue===id?t.dejar:t.seguir;bs.setAttribute('aria-pressed',sigue===id)};
    refresca=()=>{const q=lista.find(q=>q.id===id);if(!q){sigue=null;c.replaceChildren(h('p',{className:'tu',textContent:t.yaNo}),fuente());abierta=null;return}
      const k=(q.r?.l||'')+dest(q);if(k!==ult){ult=k;c.replaceChildren(...[dest(q)&&h('p',{className:'di'},t.hacia+' ',h('bdi',{textContent:dest(q)})),pos,q.sal&&h('p',{textContent:t.sale.replace('#',hmM(q.sal.m))}),!q.prog&&q.r?.s&&h('p',{textContent:t.sale.replace('#',hm(q.r.s))}),h('div',{className:'act'},bs),!q.prog&&h('p',{textContent:t.apro}),q.tren&&proximos(),q.prog?h('p',{className:'fu'},t.fteT):fuente()].filter(Boolean));pinta()}
      pos.className=q.prog?'tu':'po';const x=q.prog?t.horT:t.pos.replace('#H',hm(TR.P)).replace('#M',Math.max(1,Math.round((ahora()-TR.P)/60)));if(pos.textContent!==x)pos.textContent=x};refresca();
    if(acerca){sigue=id;pinta();alSeguir();const d=q.tren?[120,95,150]:[46,48,72];ir([q.v3.x+d[0],d[1],q.v3.z+d[2]],[q.v3.x,0,q.v3.z]);sigue=id}}
  let alSeguir=()=>{};
  // ---- aviso de estado y lista de todo lo que circula
  const caj2=document.getElementById('vivo');
  function chip(){const t=X.t,e=TR.estado(ahora()),n=lista.length;caj2.className=e.k;caj2.textContent=e.k==='vivo'?t.vivo.replace('#',hm(TR.P||e.dato)):e.k==='nadie'?t.nadie:e.k==='viejo'?t.viejo:e.k==='falla'?t.falla:t.espera;caj2.hidden=!listo}
  function todos(){const t=X.t,e=TR.estado(ahora()),u=h('ul',{}),c=h('div',{className:'cu'});tarjeta([h('h2',{textContent:t.bT}),c],{vh:'todos'});
    c.append(h('p',{className:e.k==='vivo'?'po':'tu',textContent:e.k==='vivo'?t.pos.replace('#H',hm(TR.P)).replace('#M',Math.max(1,Math.round((ahora()-TR.P)/60))):caj2.textContent}));if(e.k==='vivo')c.append(h('p',{textContent:t.atraso}));else if(e.k==='viejo')c.append(h('p',{textContent:t.ultD.replace('#',hm(e.dato))}));
    for(const q of[...lista].sort((a,b)=>b.tren-a.tren||(parseInt(a.r?.l)||0)-(parseInt(b.r?.l)||0)))u.append(h('li',{},h('button',{type:'button',onclick:()=>abre(q.id,true)},h('b',{textContent:nombre(q)}),' ',h('bdi',{textContent:dest(q)}),q.prog?' · '+t.horT:'')));
    c.append(u,proximos(),fuente(),h('p',{className:'fu'},t.fteT))}
  caj2.onclick=todos;setInterval(chip,5e3);
  // los materiales se preparan aparte para que el mapa no se detenga
  const prep=(async()=>{im.visible=true;im.count=0;await R.compileAsync(S,cam).catch(()=>{});listo=true;chip();bucle()})();
  return{TR,prep,paso,chapas,abre,todos,chip,pide,get lista(){return lista},get sigue(){return sigue},suelta(){if(sigue){sigue=null;refresca();const b=document.querySelector('#card .act .p[aria-pressed]');if(b){b.textContent=X.t.seguir;b.setAttribute('aria-pressed',false)}}},cierra(){sigue=null;abierta=null;refresca=()=>{}},noche(n){mat.emissive.setRGB(.035*n,.045*n,.04*n)},
    toca(ray){const l=[im,C.tren].map(m=>m.count?ray.intersectObject(m,false)[0]:null).filter(Boolean).sort((a,b)=>a.distance-b.distance)[0];if(!l)return null;let q;if(l.object===im)q=lista.find(q=>q.i===l.instanceId&&!q.tren);else q=lista.filter(q=>q.tren).sort((a,b)=>Math.hypot(a.x-l.point.x,a.y+l.point.z)-Math.hypot(b.x-l.point.x,b.y+l.point.z))[0];return q&&{d:l.distance,id:q.id}},
    prueba:{horario:j=>{hor=j;pideHor=Promise.resolve(j)},para(){clearTimeout(prox);document.removeEventListener('visibilitychange',bucle);prox=setTimeout(()=>{},0);TR.pide=async()=>{}}}}}
