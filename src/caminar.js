// Modo caminar: vista a la altura de los ojos, joystick o teclado, sin atravesar paredes ni caer al agua
export function crearCaminata(cam,C,lienzo,palo,perilla,quieto,alPisar){
  const E={on:false,x:0,y:0,g:0,p:0,vx:0,vy:0,fase:0,alt:0},tec={};let jx=0,jy=0,pj=null,pm=null,ult=null,lado=1;const R=.42,OJOS=1.66;
  const libreCerca=(x,y)=>{if(C.libre(x,y,R))return[x,y];for(let r=2;r<90;r+=2)for(let a=0;a<6.28;a+=.45){const X=x+Math.cos(a)*r,Y=y+Math.sin(a)*r;if(C.libre(X,Y,R))return[X,Y]}return[x,y]};
  function entrar(x,y,giro){const k=C.calle(x,y);let g=giro;if(g==null){const[ax,ay,bx,by]=k.seg,L=Math.hypot(bx-ax,by-ay)||1,t=Math.max(0,Math.min(1,((x-ax)*(bx-ax)+(y-ay)*(by-ay))/(L*L))),o=k.w/2+.6;let q=null;for(const s of[1,-1]){const X=ax+(bx-ax)*t-(by-ay)/L*o*s,Y=ay+(by-ay)*t+(bx-ax)/L*o*s;if(!q&&C.libre(X,Y,R))q=[X,Y]}[x,y]=q||[ax+(bx-ax)*t,ay+(by-ay)*t];g=k.a}
    [x,y]=libreCerca(x,y);Object.assign(E,{on:true,x,y,g,p:-.02,vx:0,vy:0,fase:0,alt:C.VER});cam.fov=innerWidth<innerHeight?72:62;palo.hidden=false}
  const suelta=()=>{jx=jy=0;pj=null;perilla.style.transform=''};
  function salir(){E.on=false;cam.fov=40;palo.hidden=true;suelta();for(const k in tec)tec[k]=0;pm=null}
  palo.onpointerdown=e=>{pj=e.pointerId;palo.setPointerCapture(pj);jm(e)};palo.onpointermove=e=>e.pointerId===pj&&jm(e);palo.onpointerup=palo.onpointercancel=palo.onlostpointercapture=suelta;
  function jm(e){const b=palo.getBoundingClientRect(),r=b.width/2;let x=(e.clientX-b.left-r)/r,y=(e.clientY-b.top-r)/r;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}jx=x;jy=y;perilla.style.transform=`translate(${x*r*.6}px,${y*r*.6}px)`}
  lienzo.addEventListener('pointerdown',e=>{if(E.on&&pm===null){pm=e.pointerId;ult=[e.clientX,e.clientY];try{lienzo.setPointerCapture(pm)}catch{}}});
  lienzo.addEventListener('pointermove',e=>{if(!E.on||e.pointerId!==pm)return;const k=2.6/Math.min(innerWidth,innerHeight);E.g+=(e.clientX-ult[0])*k;E.p=Math.max(-1.1,Math.min(1.1,E.p+(e.clientY-ult[1])*k*.8));ult=[e.clientX,e.clientY]});
  for(const n of['pointerup','pointercancel'])lienzo.addEventListener(n,e=>{if(e.pointerId===pm)pm=null});
  const MAP={KeyW:'f',ArrowUp:'f',KeyS:'b',ArrowDown:'b',KeyA:'l',KeyD:'r',ArrowLeft:'gl',ArrowRight:'gr',ShiftLeft:'c',ShiftRight:'c'};
  const tecla=v=>e=>{const k=MAP[e.code];if(!E.on||!k||/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName))return;tec[k]=v;e.preventDefault()};addEventListener('keydown',tecla(1));addEventListener('keyup',tecla(0));addEventListener('blur',()=>{for(const k in tec)tec[k]=0});
  function paso(dt){
    E.g+=((tec.gl||0)-(tec.gr||0))*1.9*dt;let f=(tec.f||0)-(tec.b||0)-jy,s=(tec.r||0)-(tec.l||0)+jx;const l=Math.hypot(f,s);if(l>1){f/=l;s/=l}
    const m=Math.min(1,l),V=(tec.c||m>.97&&pj!==null)?4.6:2.6,c=Math.cos(E.g),n=Math.sin(E.g),tx=(c*f+n*s)*V,ty=(n*f-c*s)*V,k=1-Math.exp(-dt*9);E.vx+=(tx-E.vx)*k;E.vy+=(ty-E.vy)*k;
    // por ejes separados: al rozar una pared se desliza en vez de trabarse
    const N=Math.max(1,Math.ceil(Math.hypot(E.vx,E.vy)*dt/.25));for(let i=0;i<N;i++){const X=E.x+E.vx*dt/N,Y=E.y+E.vy*dt/N;const ok=(x,y)=>C.libre(x,y,R)&&!C.persona(x,y,E.x,E.y);if(ok(X,Y)){E.x=X;E.y=Y;continue}
      // rodear: prueba rumbos cada vez mas abiertos hacia los dos lados y recuerda por cual iba
      let q=false;for(const a of[.45,.9,1.3,1.64]){for(const z of[lado,-lado]){const c=Math.cos(a*z),n=Math.sin(a*z),k=Math.max(.45,Math.cos(a)),x=E.x+(E.vx*c-E.vy*n)*dt/N*k,y=E.y+(E.vx*n+E.vy*c)*dt/N*k;if(ok(x,y)){E.x=x;E.y=y;lado=z;q=true;break}}if(q)break}
      if(!q){E.vx=E.vy=0;break}}
    const v=Math.hypot(E.vx,E.vy),q=C.calle(E.x,E.y);E.via=q;const p0=Math.floor(E.fase/Math.PI+.25);E.fase+=v*dt*2.5;if(v>.4&&Math.floor(E.fase/Math.PI+.25)>p0)alPisar?.(v>3.4?1.35:1,C.suelo(E.x,E.y));const alt=q.d<q.w/2?C.CALZ:C.VER;E.alt+=(alt-E.alt)*Math.min(1,dt*10);const b=quieto?0:Math.min(1,v/2.6);
    cam.position.set(E.x+Math.sin(E.g)*Math.cos(E.fase)*.018*b,E.alt+OJOS+Math.sin(E.fase*2)*.028*b,-E.y+Math.cos(E.g)*Math.cos(E.fase)*.018*b);cam.rotation.set(E.p,E.g-Math.PI/2,Math.cos(E.fase)*.0016*b,'YXZ')}
  return{E,entrar,salir,paso}}
