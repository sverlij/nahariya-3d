// Buses y trenes reales: reproduce el recorrido ya informado, con el atraso de la fuente a la vista.
// Entre dos posiciones reales el vehiculo sigue la calle; nunca avanza mas alla de la ultima posicion conocida
const LON=35.0945,LAT=33.0065,KX=111320*Math.cos(LAT*Math.PI/180),KY=110900;
export const aXY=(la,lo)=>[(lo-LON)*KX,(la-LAT)*KY];
export const VIEJO=25*60,COLCHON=75; // segundos: desde cuando un dato es viejo, y cuanto se espera para tener la posicion siguiente

// red de calles con sentido. tramos: [ancho, [x,y,...], , sentido]
export function redVial(tramos,min=0){const N=[],id=new Map(),ady=[],E=[],celda=new Map(),L=50,nodo=(x,y)=>{const k=Math.round(x*10)+','+Math.round(y*10);if(!id.has(k)){id.set(k,N.length);N.push([x,y]);ady.push([])}return id.get(k)};
  for(const[w,p,,sen=0]of tramos){if(w<min)continue;for(let i=0;i<p.length-2;i+=2){const a=nodo(p[i],p[i+1]),b=nodo(p[i+2],p[i+3]);if(a===b)continue;const l=Math.hypot(p[i+2]-p[i],p[i+3]-p[i+1]),c=l*(w<6?1.5:1),e=E.push([a,b,l,c,sen])-1;if(sen>=0)ady[a].push([b,c]);if(sen<=0)ady[b].push([a,c]);
    const n=Math.ceil(l/25);for(let j=0;j<=n;j++){const k=Math.floor((p[i]+(p[i+2]-p[i])*j/n)/L)+','+Math.floor((p[i+1]+(p[i+3]-p[i+1])*j/n)/L);celda.has(k)||celda.set(k,new Set());celda.get(k).add(e)}}}
  // puntos de la red cerca de una posicion: [x, y, tramo, fraccion, distancia]
  function cerca(x,y,r=38,max=5){const s=new Set(),X=Math.floor(x/L),Y=Math.floor(y/L);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const e of celda.get(X+i+','+(Y+j))||[])s.add(e);const o=[];for(const e of s){const[a,b]=E[e],A=N[a],B=N[b],dx=B[0]-A[0],dy=B[1]-A[1],f=Math.max(0,Math.min(1,((x-A[0])*dx+(y-A[1])*dy)/(dx*dx+dy*dy))),px=A[0]+dx*f,py=A[1]+dy*f,d=Math.hypot(px-x,py-y);if(d<=r)o.push([px,py,e,f,d])}return o.sort((a,b)=>a[4]-b[4]).slice(0,max)}
  // camino legal mas corto desde un punto de la red hasta el mejor de varios; null si no hay uno razonable
  function camino(o,D,tope){let mej=null;const prueba=(c,d,n)=>{const k=c+d[4]*2.5;if(!mej||k<mej.k)mej={k,c,d,n}},[a,b,l,c,sen]=E[o[2]],dist=new Map(),prev=new Map(),H=[];
    for(const d of D)if(d[2]===o[2]&&(d[3]>=o[3]?sen>=0:sen<=0))prueba(Math.abs(d[3]-o[3])*c,d,-1);
    const mete=(k,n,p)=>{if(k>tope||dist.has(n)&&dist.get(n)<=k)return;dist.set(n,k);prev.set(n,p);H.push([k,n]);let i=H.length-1;while(i){const q=i-1>>1;if(H[q][0]<=H[i][0])break;[H[q],H[i]]=[H[i],H[q]];i=q}},saca=()=>{const r=H[0],u=H.pop();if(H.length){H[0]=u;let i=0;for(;;){let m=i;for(const c of[2*i+1,2*i+2])if(c<H.length&&H[c][0]<H[m][0])m=c;if(m===i)break;[H[m],H[i]]=[H[i],H[m]];i=m}}return r};
    if(sen>=0)mete((1-o[3])*c,b,-1);if(sen<=0)mete(o[3]*c,a,-1);const fin=new Map();for(const d of D){const[p,q,,k,s]=E[d[2]];for(const[n,v]of[[p,s>=0?d[3]*k:null],[q,s<=0?(1-d[3])*k:null]])if(v!==null){fin.has(n)||fin.set(n,[]);fin.get(n).push([d,v])}}
    while(H.length){const[k,n]=saca();if(k>dist.get(n))continue;if(mej&&k>mej.k)break;for(const[d,v]of fin.get(n)||[])prueba(k+v,d,n);for(const[m,v]of ady[n])mete(k+v,m,n)}
    if(!mej)return null;const p=[[mej.d[0],mej.d[1]]];for(let n=mej.n;n>=0;n=prev.get(n))p.unshift(N[n]);p.unshift([o[0],o[1]]);return{p,fin:mej.d}}
  return{N,E,cerca,camino}}

const largo=p=>{let s=0;for(let i=1;i<p.length;i++)s+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return s};
// un vehiculo: posiciones reales unidas en una sola linea, con los metros recorridos en cada una
export function vehiculo(red){const M=[],P=[],S=[];let ancla=null; // M: {t,s,r,b,roto}  P,S: linea y metros acumulados
  const agrega=(x,y)=>{const u=P.at(-1),d=u?Math.hypot(x-u[0],y-u[1]):0;if(u&&d<.05)return;S.push(u?S.at(-1)+d:0);P.push([x,y])};
  function suma(t,x,y,r,b){const u=M.at(-1);if(u&&t<=u.t)return;if(!u){const c=red.cerca(x,y);ancla=c[0]||[x,y,-1,0,0];agrega(ancla[0],ancla[1]);M.push({t,s:0,r,b,x,y,roto:false});return}
    // parado: el GPS baila unos metros y no debe mover el bus
    if(Math.hypot(x-u.x,y-u.y)<13){M.push({...u,t,r,b,roto:false});return}
    const dt=t-u.t,rec=Math.hypot(x-ancla[0],y-ancla[1]),D=red.cerca(x,y);let roto=dt>330||rec/dt>38;
    if(!roto&&ancla[2]>=0&&D.length){const c=red.camino(ancla,D,rec*2.2+220);if(c&&largo(c.p)<rec*2.2+220&&largo(c.p)/dt<38){for(const p of c.p)agrega(...p);ancla=c.fin;M.push({t,s:S.at(-1),r,b,x,y,roto:false});return}}
    // sin calle que una los dos puntos (andenes, playones): recto si es corto; si no, el tramo no se dibuja
    if(!roto)roto=rec>90;ancla=D[0]||[x,y,-1,0,0];agrega(ancla[0],ancla[1]);M.push({t,s:S.at(-1),r,b,x,y,roto})}
  const vel=i=>{if(!i||i>=M.length-1||M[i].roto||M[i+1].roto)return 0;const a=(M[i].s-M[i-1].s)/(M[i].t-M[i-1].t),b=(M[i+1].s-M[i].s)/(M[i+1].t-M[i].t);return a>0&&b>0?2*a*b/(a+b):0};
  const punto=s=>{s=Math.max(0,Math.min(S.at(-1),s));let a=0,b=S.length-1;while(b-a>1){const m=a+b>>1;S[m]<=s?a=m:b=m}if(!b)return P[0];const f=(s-S[a])/(S[b]-S[a]||1);return[P[a][0]+(P[b][0]-P[a][0])*f,P[a][1]+(P[b][1]-P[a][1])*f]};
  // donde estaba a la hora t; null si no se sabe
  function en(t){const n=M.length;if(!n||t<M[0].t-20)return null;let i=0;while(i<n-1&&M[i+1].t<=t)i++;const A=M[i],B=M[i+1];if(!B){if(t>A.t+150)return null}else if(B.roto)return t-A.t<20?pon(A,A.s,0):null;
    if(!B||B.s===A.s)return pon(A,A.s,0);const h=B.t-A.t,k=Math.max(0,Math.min(1,(t-A.t)/h)),d=B.s-A.s,m=d/h,a=Math.min(vel(i),3*m)*h,b=Math.min(vel(i+1),3*m)*h,k2=k*k,k3=k2*k;return pon(A,A.s+(k3-2*k2+k)*a+(3*k2-2*k3)*d+(k3-k2)*b,m)}
  const pon=(A,s,v)=>{const[x,y]=punto(s);let p=punto(s-5),q=punto(s+5),a=null;if(Math.hypot(q[0]-p[0],q[1]-p[1])>1)a=Math.atan2(q[1]-p[1],q[0]-p[0]);else{a=Math.PI/2-A.b*Math.PI/180;const e=ancla?.[2]>=0&&red.E[ancla[2]];if(e){const c=red.N[e[0]],d=red.N[e[1]],g=Math.atan2(d[1]-c[1],d[0]-c[0]);a=e[4]>0?g:e[4]<0?g+Math.PI:Math.cos(g-a)<0?g+Math.PI:g}}return{x,y,a,s,v,t:A.t,r:A.r}};
  const poda=t=>{while(M.length>3&&M[2].t<t)M.shift()};
  return{suma,en,poda,M,P,punto}}

// los datos cortan la via en la estacion: puntas a menos de 8 m son la misma via
const unir=v=>{const e=v.flatMap(p=>[p.slice(0,2),p.slice(-2)]),u=[];e.forEach((a,i)=>e.slice(i+1).forEach(b=>{const d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d>.15&&d<8)u.push([...a,...b])}));return[...v,...u]};
export function crearTransito({calles,vias,url}){
  const RC=redVial(calles,5),RV=redVial(unir(vias).map(p=>[7,p,0,0])),V=new Map();let est={ok:null,dato:0,region:0},P=0,ult=0,recibido=0;
  function recibe(J,ahora){if(!J||!Array.isArray(J.v)||!J.ok){est={...est,ok:false};return}est={ok:!J.fallo,dato:Math.max(est.dato,J.dato||0),region:Math.max(est.region,J.region||0)};recibido=ahora;
    for(const v of J.v){let o=V.get(v.id);if(!o)V.set(v.id,o={id:v.id,tren:!!v.tren,m:vehiculo(v.tren?RV:RC),vj:new Map()});for(const[t,la,lo,i,b]of v.p){const r=v.viajes[i],k=(r.s||0)+'|'+(r.l||'')+'|'+(r.d||'');if(!o.vj.has(k))o.vj.set(k,r);o.m.suma(t,...aXY(la,lo),o.vj.get(k),b)}}
    const meta=est.dato-COLCHON;if(!P||Math.abs(meta-P)>200)P=meta}
  // el reloj del mapa corre a velocidad normal, un poco mas lento o rapido segun lleguen los datos
  function paso(ahora){const dt=ult?Math.min(5,ahora-ult):0;ult=ahora;if(!P)return[];const f=est.dato-COLCHON-P;P=Math.min(est.dato,P+dt*Math.max(.6,Math.min(1.4,1+f/120)));if(estado(ahora).k!=='vivo')return[];const l=[];for(const o of V.values()){o.m.poda(P-120);const q=o.m.en(P);if(q)l.push({id:o.id,tren:o.tren,...q});else if(o.m.M.at(-1)?.t<P-600)V.delete(o.id)}return l}
  // vivo: hay posiciones | nadie: la fuente anda pero no hay buses | viejo: la fuente se atraso demasiado | falla: no responde | espera
  function estado(ahora){const e=ahora-est.dato,r=ahora-est.region;if(est.dato&&e<=VIEJO)return{k:'vivo',dato:est.dato,P};if(est.ok===null)return{k:'espera',dato:0};if(est.region&&r<=VIEJO)return{k:'nadie',dato:est.region};return{k:est.region||est.dato?'viejo':'falla',dato:Math.max(est.dato,est.region)}}
  async function pide(){try{const r=await fetch(url,{signal:AbortSignal.timeout(60e3)});if(!r.ok)throw Error(r.status);recibe(await r.json(),Date.now()/1e3)}catch{if(est.ok===null||Date.now()/1e3-recibido>240)est={...est,ok:false}}}
  return{pide,recibe,paso,estado,RC,RV,V,get P(){return P}}}

// ---- horario de trenes, para cuando no hay posiciones: salidas programadas de Nahariya (GTFS del Ministerio de Transporte)
export const horaIL=(ms=Date.now())=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Jerusalem',hourCycle:'h23',weekday:'short',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'}).formatToParts(ms).map(x=>[x.type,x.value]));return{f:p.year+p.month+p.day,d:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(p.weekday),m:+p.hour*60+ +p.minute+p.second/60}};
export function salidas(J,ms=Date.now(),desde=0,n=3){if(!J?.train)return[];const o=[];for(let k=-1;k<2;k++){const h=horaIL(ms+k*864e5),a=horaIL(ms);for(const[m,d,s]of J.train){const c=J.services[s];if(!c||!(c[0]>>h.d&1)||h.f<c[1]||h.f>c[2])continue;const f=m+k*1440-a.m;if(f>=desde&&f<1080)o.push({en:f,m:m%1440,d:J.headsigns[d]})}}
  o.sort((a,b)=>a.en-b.en);return o.filter((x,i)=>!i||x.en!==o[i-1].en||x.d.he!==o[i-1].d.he).slice(0,n)}

// ---- altura y direccion del sol en Nahariya (error menor a medio grado)
export function solEn(ms=Date.now()){const g=Math.PI/180,d=ms/864e5-10957.5,L=(280.46+.9856474*d)*g,M=(357.528+.9856003*d)*g,l=L+(1.915*Math.sin(M)+.02*Math.sin(2*M))*g,e=23.439*g,ra=Math.atan2(Math.cos(e)*Math.sin(l),Math.cos(l)),de=Math.asin(Math.sin(e)*Math.sin(l)),H=((18.697374558+24.06570982441908*d)*15+LON)*g-ra,f=LAT*g;
  return{alto:Math.asin(Math.sin(f)*Math.sin(de)+Math.cos(f)*Math.cos(de)*Math.cos(H))/g,az:(Math.atan2(Math.sin(H),Math.cos(H)*Math.sin(f)-Math.tan(de)*Math.cos(f))/g+180+360)%360}}
