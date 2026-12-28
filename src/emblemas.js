// Lugares emblematicos modelados por codigo. Posicion y contorno: OpenStreetMap y Wikidata. Forma: fotos libres de Wikimedia Commons, solo como referencia
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const pares=a=>{const r=[];for(let i=0;i<a.length;i+=2)r.push([a[i],a[i+1]]);return r};
export function crearEmblemas(G,E,M,brillo,Y,muni){
  const caras={},TAP=[],OB=[],pasos=[],mOp=M(0xffffff,{vertexColors:true,side:T.DoubleSide}),mLu=brillo(M(0xffffff,{vertexColors:true}),'diffuseColor.rgb*vec3(.95,.85,.62)');
  let L=[],V=[];const Q=new T.Color();
  const mete=(l,g,c)=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal')g.deleteAttribute(k);const n=g.attributes.position.count,a=new Float32Array(n*3);Q.set(c);for(let i=0;i<n;i++)a.set([Q.r,Q.g,Q.b],i*3);g.setAttribute('color',new T.BufferAttribute(a,3));l.push(g)};
  // marco local: origen (x,y) del mapa, eje u girado a radianes
  const marco=(x,y,a)=>{const m=new T.Matrix4().makeRotationY(a).setPosition(x,Y,-y),p=(l,g,c)=>mete(l,g.applyMatrix4(m),c);return{
    caja:(w,h,d,u,z,v,c,luz)=>p(luz?V:L,new T.BoxGeometry(w,h,d).translate(u,z+h/2,-v),c),
    cil:(r0,r1,h,u,z,v,c,n=16,luz)=>p(luz?V:L,new T.CylinderGeometry(r1,r0,h,n).translate(u,z+h/2,-v),c),geo:(g,c,luz)=>p(luz?V:L,g,c)}};
  const pilar=(a,b,r,c,n=5)=>{const A=new T.Vector3(a[0],Y+a[2],-a[1]),B=new T.Vector3(b[0],Y+b[2],-b[1]),d=B.clone().sub(A),g=new T.CylinderGeometry(r,r,d.length(),n);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));g.translate((A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2);mete(L,g,c)};
  const bloque=(p,y0,y1,c,k=1,luz)=>{const cx=p.reduce((s,q)=>s+q[0],0)/p.length,cy=p.reduce((s,q)=>s+q[1],0)/p.length,g=new T.ExtrudeGeometry(new T.Shape(p.map(([x,y])=>new T.Vector2(cx+(x-cx)*k,cy+(y-cy)*k))),{depth:y1-y0,bevelEnabled:false});g.rotateX(-Math.PI/2).translate(0,Y+y0,0);mete(luz?V:L,g,c)};
  const letrero=(txt,w,h,fondo,tinta='#fff')=>{const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);const x=c.getContext('2d');x.fillStyle=fondo;x.fillRect(0,0,c.width,c.height);x.fillStyle=tinta;x.textAlign='center';x.textBaseline='middle';let f=c.height*.7;do x.font=`700 ${f}px Rubik,Arial,sans-serif`;while(x.measureText(txt).width>470&&(f-=2)>10);x.fillText(txt,256,c.height*.54);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return new T.Mesh(new T.PlaneGeometry(w,h),brillo(M(0xffffff,{map:t}),'diffuseColor.rgb*.8'))};
  const cierra=(k,x,y,w,h,d,a=0)=>{const g=new T.Group();if(L.length){const m=new T.Mesh(mergeGeometries(L),mOp);m.castShadow=m.receiveShadow=true;g.add(m)}if(V.length){const m=new T.Mesh(mergeGeometries(V),mLu);m.receiveShadow=true;g.add(m)}L=[];V=[];G.add(g);caras[k]=g;const t=new T.Mesh(new T.BoxGeometry(w,h,d),mOp);t.position.set(x,Y+h/2,-y);t.rotation.y=a;t.visible=false;t.userData.k=k;t.updateMatrixWorld();G.add(t);TAP.push(t);return g};
  const farol=(x,y,h=4.6)=>{const m=marco(x,y,x*3);m.cil(.09,.06,h,0,0,0,0xffffff,6);for(let i=0;i<3;i++){const a=i*2.094;m.cil(.36,.05,.3,Math.cos(a)*.55,h-.15,Math.sin(a)*.55,0xffffff,8);m.cil(.2,.2,.08,Math.cos(a)*.55,h-.24,Math.sin(a)*.55,0xfff0c4,8,1)}};

  // ---- torre de agua: fuste octogonal blanco, tanque redondo, banda azul y ascensor de vidrio. 26,8 m
  pasos.push(()=>{const e=E.torre,m=marco(e.x,e.y,.39),B=0xfbf8f0;m.cil(7.2,7.2,3.4,0,0,0,0xf3ecdd,8);m.cil(7.5,7.5,.25,0,3.4,0,0xffffff,8);for(let i=0;i<8;i++){const a=i*.7854+.39;m.caja(.1,.9,.1,Math.cos(a)*7.2,3.65,Math.sin(a)*7.2,0x55616b)}m.geo(new T.TorusGeometry(7,.06,4,8).rotateX(Math.PI/2).rotateY(.39).translate(0,4.5,0),0x55616b);
    m.cil(4.5,4.1,14.2,0,3.4,0,B,8);m.cil(4.15,4.6,.9,0,17.2,0,0xefe8d9,24);m.cil(4.6,4.6,6.2,0,18.1,0,B,28);m.cil(4.66,4.66,2.3,0,24.3,0,0x2146b5,28);m.cil(4.66,4.3,.25,0,26.6,0,0x18358c,28);
    for(let i=0;i<8;i++){const a=i*.7854;for(const h of[5.4,9.2,13])if((i+h|0)%2)m.geo(new T.BoxGeometry(.18,1.7,.75).translate(4.22-(h-3.4)*.028,h+.85,0).rotateY(a),0x3d5563,1)}
    m.geo(new T.SphereGeometry(1.05,12,8).scale(1,1,.25).translate(0,25.4,4.65).rotateY(.9),0xffa02e);for(const[u,v,h]of[[1.6,.8,3.2],[-1.4,1.3,2.6],[.3,-1.9,3],[2.4,-1.2,2.2],[-2.3,-.9,2.8]])m.caja(.22,h,.22,u,26.8,v,0xe6eaee);
    m.caja(2.8,14.6,2.8,6.2,0,0,0xa9dfe6,1);for(const u of[4.8,7.6])for(const v of[-1.4,1.4])m.caja(.18,15,.18,u,0,v,0xf4f8f8);for(let h=2.5;h<15;h+=2.5)m.caja(3,.14,3,6.2,h,0,0xf4f8f8);m.caja(3.1,.25,3.1,6.2,14.8,0,0xffffff);m.caja(1.6,2.4,2,4.6,12,0,0xc9ecef,1);
    const g=cierra('torre',e.x,e.y,16,28,16);const s=letrero('נהריה',6.4,1.7,'#2146b5'),R=4.72,p=s.geometry=new T.CylinderGeometry(R,R,1.7,16,1,true,-.68,1.36);for(const a of[-.73,2.41]){const c=s.clone();c.position.set(e.x,Y+25.45,-e.y);c.rotation.y=a;g.add(c)}OB.push([e.x,e.y,.39,7.2,7.2])});

  // ---- estacion: el contorno real con vestibulo vidriado, andenes con techo, puente de cuerdas y barco
  pasos.push(()=>{const e=E.estacion,p=pares([397,-94.1,390.4,-133.9,388.2,-146.6,383.9,-145.9,377.7,-182.6,341.9,-176.7,348.6,-136.8,353.1,-137.5,354.7,-127.7,360.5,-128.7,363.3,-111.8,358.8,-111,362.6,-88.4]),n=pares([397,-94.1,390.4,-133.9,360.5,-128.7,363.3,-111.8,358.8,-111,362.6,-88.4]);
    bloque(p,0,.9,0xd9cfbd,1.004);bloque(p,.9,5,0x9fd6e4,1,1);bloque(p,5,5.9,0xffffff,1.045);bloque(n,5.9,8.6,0x8fcbdd,.9,1);bloque(n,8.6,9.4,0xffffff,1.07);bloque(n,8.75,9.2,0x2f6fc4,1.076);for(let i=0;i<5;i++){const m=marco(379+i*1.1-1,-122+i*6.2,1.406);m.caja(2.2,.5,22,0,9.4,0,0xa9dfe6,1)}bloque(p.slice(2,8),5.9,6.1,0xe6ddcc,.8);
    for(let i=0;i<p.length;i++){const[a,b]=p[i],[c,d]=p[(i+1)%p.length],l=Math.hypot(c-a,d-b),m=marco(a,b,Math.atan2(d-b,c-a));for(let s=0;s<l;s+=3.2)m.caja(.28,4.1,.36,s,.9,0,0xffffff)}
    for(const an of e.andenes){const q=pares(an);bloque(q,0,.95,0xbfb6a8);bloque(q,.95,1.05,0xd98f72,.985)}
    // techos de anden, sobre el eje de cada uno
    const eje=[[[416,-128],[398,-219],[386.6,-282.6],[372,-374]],[[401,-124],[383.6,-216.5],[371.8,-283],[360,-352]]];for(const l of eje)for(let i=0;i<l.length-1;i++){const[a,b]=l[i],[c,d]=l[i+1],s=Math.hypot(c-a,d-b),m=marco(a,b,Math.atan2(d-b,c-a));m.caja(s+.4,.3,5.4,s/2,5.1,0,0xffffff);m.caja(s+.4,.12,5.6,s/2,5.4,0,0x2f6fc4);for(let u=4;u<s;u+=11){m.caja(.3,4.1,.3,u,1,0,0x5f7f95);m.caja(1.9,.45,.5,u+4,1.05,0,0xe0a050)}}
    const[ax,ay,bx,by]=e.puente,W=Math.hypot(bx-ax,by-ay),a=Math.atan2(by-ay,bx-ax),m=marco(ax,ay,a),H=7.6,pu=(u,z,v)=>[ax+Math.cos(a)*u-Math.sin(a)*v,ay+Math.sin(a)*u+Math.cos(a)*v,z];
    m.caja(W,.7,4.2,W/2,H,0,0xffffff);m.caja(W,.2,3.4,W/2,H+.7,0,0xcfc5b4);for(const v of[-2,2]){m.caja(W,.12,.12,W/2,H+1.9,v,0xf4f8fa);m.caja(W,.9,.05,W/2,H+.9,v,0xaedde8)}m.caja(W,.16,.1,W/2,H+.1,2.16,0x9fc4ff,1);m.caja(W,.16,.1,W/2,H+.1,-2.16,0x9fc4ff,1);
    const c=W*.68,K=[c+3,27.5];for(const v of[-6.5,6.5]){pilar(pu(c-5,0,v),pu(K[0],K[1]-7,0),.85,0xffffff,6)}pilar(pu(K[0]-.8,K[1]-9,0),pu(K[0]+.6,K[1],0),.8,0xffffff,6);
    for(let i=0;i<7;i++)for(const v of[-1.9,1.9])pilar(pu(6+i*10.5,H+.7,v),pu(K[0],K[1]-1.4-(6-i)*.75,0),.09,0xdfeaff,4);for(let i=0;i<4;i++)for(const v of[-1.9,1.9])pilar(pu(W-2-i*7,H+.7,v),pu(K[0],K[1]-1.4-i*.8,0),.09,0xdfeaff,4);
    for(const u of[1.6,W-1.6])m.caja(3.4,H+3.4,4.6,u,0,0,0xa9dfe6,1);for(const u of[1.6,W-1.6])m.caja(3.9,.3,5.1,u,H+3.4,0,0xffffff);
    const[q,r]=e.barco,b=marco(q,r,.5);b.cil(7,4.2,2.2,0,0,0,0xc9a27c,20);b.geo(new T.SphereGeometry(1,16,8,0,6.2832,1.57,1.57).scale(5.4,2.5,1.7).translate(0,4.7,0),0xffffff);b.cil(1,1,.12,0,0,0,0xffffff,4);b.geo(new T.CylinderGeometry(1,1,.3,16).scale(5.3,1,1.65).translate(0,4.7,0),0x3f7fd0);for(const[u,h]of[[-1.6,7.6],[2,9]]){b.cil(.1,.07,h,u,4.6,0,0xf0f0ea,6);const s=new T.BufferGeometry();s.setAttribute('position',new T.Float32BufferAttribute([u-.1,5.3,0,u-3.4,5.6,.7,u-.1,4.4+h,0],3));s.computeVertexNormals();b.geo(s,0xfdfcff)}
    const g=cierra('estacion',378,-133,44,11,96,.16),s=letrero('נהריה · Nahariya',16,1.9,'#1f5fb8');const[u,v]=[379.8,-91.2],t=Math.atan2(-94.1+88.4,397-362.6);s.position.set(u-Math.sin(t)*1.6,Y+7.3,-(v+Math.cos(t)*1.6));s.rotation.y=t+Math.PI;g.add(s);OB.push([c*Math.cos(a)+ax,c*Math.sin(a)+ay,a,6,7.6],[q,r,0,7,7])});

  // ---- muelle con pergolas de piedra y paseo maritimo
  pasos.push(()=>{const e=E.muelle,q=pares(e.muelle),o=[(q[2][0]+q[3][0])/2,(q[2][1]+q[3][1])/2],f=[(q[0][0]+q[1][0])/2,(q[0][1]+q[1][1])/2],a=Math.atan2(f[1]-o[1],f[0]-o[0]),W=Math.hypot(f[0]-o[0],f[1]-o[1]),m=marco(o[0],o[1],a),r=(i=>()=>(i=i*16807%2147483647)/2147483647)(77);
    m.caja(W+4,2.6,6.4,W/2,-1.7,0,0xd9cdb8);m.caja(W+4,.12,5.6,W/2,.9,0,0xd58b70);
    for(let i=0;i<120;i++){const s=r()*(W+8),k=r()<.5?-1:1,z=.8+r()*1.3;m.geo(new T.DodecahedronGeometry(z,0).scale(1.2,.8,1).rotateY(r()*6).translate(i%9?s:W+3+r()*4,-.6+r()*.7,i%9?k*(3.6+r()*3):(r()-.5)*9),r()<.5?0xd8c3a0:0xc7ae8a)}
    for(let i=0;i<7;i++){const u=9+i*7.4;for(const v of[-2.2,2.2])for(const d of[0,3.2]){m.caja(.75,3.1,.75,u+d,1,v,0xe2bf84);m.caja(.95,.5,.95,u+d,1,v,0xcfa868)}for(let k=0;k<6;k++){const t0=k/6*Math.PI,t1=(k+1)/6*Math.PI,v0=-Math.cos(t0)*2.9,v1=-Math.cos(t1)*2.9,z0=Math.sin(t0)*.95,z1=Math.sin(t1)*.95;m.geo(new T.BoxGeometry(4.4,.16,Math.hypot(v1-v0,z1-z0)+.1).rotateX(Math.atan2(z1-z0,v1-v0)).translate(u+1.6,4.2+(z0+z1)/2,-(v0+v1)/2),0x7b5138)}m.caja(1.8,.12,.5,u+5.4,1.4,1.7,0xffffff);m.caja(1.8,.12,.5,u+5.4,1.4,-1.7,0xffffff)}
    for(const v of[-2.7,2.7])for(let u=0;u<W;u+=2.4){m.caja(.08,1,.08,u,1,v,0x31527a);m.caja(2.4,.07,.07,u+1.2,1.95,v,0x31527a);m.caja(2.4,.05,.05,u+1.2,1.5,v,0x31527a)}
    for(const u of[4,22,41,58]){const s=[o[0]+Math.cos(a)*u-Math.sin(a)*2.2,o[1]+Math.sin(a)*u+Math.cos(a)*2.2];farol(...s,5.4)}
    // paseo: baldosa rojiza, baranda blanca del lado del mar y faroles
    for(const l of e.paseos){const p=pares(l);let resto=0,k=0;for(let i=0;i<p.length-1;i++){const[x,y]=p[i],[X,Z]=p[i+1],s=Math.hypot(X-x,Z-y);if(s<.1)continue;const t=Math.atan2(Z-y,X-x),n=marco(x,y,t),mar=Math.cos(t+Math.PI/2)<0?1:-1;n.caja(s+1,.1,5,s/2,.06,0,k%2?0xdf9a7c:0xe2a184);n.caja(s,.3,.35,s/2,.1,mar*2.6,0xffffff);n.caja(s,.07,.07,s/2,1.05,mar*2.6,0xffffff);for(let u=1;u<s;u+=3)n.caja(.09,.8,.09,u,.3,mar*2.6,0xffffff);k++;while(resto<s){farol(x+Math.cos(t)*resto-Math.sin(t)*mar*2,y+Math.sin(t)*resto+Math.cos(t)*mar*2);resto+=30}resto-=s}}
    cierra('muelle',(o[0]+f[0])/2,(o[1]+f[1])/2,W+6,7,12,a)});

  // ---- Casa Lieberman: piedra dorada, torre con mirador, cornisa gris, ventanas en arco y patio
  pasos.push(()=>{const e=E.lieberman,q=pares(e.casa),a=Math.atan2(q[2][1]-q[1][1],q[2][0]-q[1][0]),m=marco(e.x,e.y,a),P=0xe3bd82,C=0x6f7f84,W=14.3,D=12.2;m.caja(W,8,D,0,0,0,P);m.caja(W+.7,.35,D+.7,0,8,0,C);const te=new T.ConeGeometry(1,2.3,4,1).rotateY(Math.PI/4).scale((W+.9)/1.414,1,(D+.9)/1.414).translate(0,9.5,0);m.geo(te,0xd0653f);
    m.caja(4.6,11.4,4.4,W/2-1.6,0,D/2+.6,P);m.caja(5.3,.4,5.1,W/2-1.6,11.4,D/2+.6,C);m.caja(1.5,1.3,1.5,W/2-1.6,11.8,D/2+.6,0x59676b);m.caja(1.9,.2,1.9,W/2-1.6,13.1,D/2+.6,C);
    m.caja(8,5.4,.9,-W/2-4,0,-D/2+1,0xd9b277);m.caja(3.2,8.6,3.2,-W/2-7.5,0,-D/2+1.4,P);
    const arco=(u,z,v,w,h,eje)=>{const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(w/2,h-w/2);s.absarc(0,h-w/2,w/2,0,Math.PI);const g=new T.ExtrudeGeometry(s,{depth:.12,bevelEnabled:false,curveSegments:5}).rotateY(eje).translate(u,z,-v);m.geo(g,0xdce9ea,1)};
    for(const k of[-1,0,1])arco(k*1.35-1,4.9,-D/2,1,2.4,0);m.caja(5,.25,1.5,-1,4.5,-D/2-.7,0xd2ab70);for(let k=0;k<11;k++)m.caja(.05,.95,.05,-3.4+k*.48,4.75,-D/2-1.4,0x3c4a4e);m.caja(4.9,.07,.07,-1,5.7,-D/2-1.4,0x3c4a4e);
    for(const k of[-.62,.62])arco(W/2-1.6+k,7.6,D/2+2.8,1,2.4,Math.PI);m.caja(2.2,3,.14,W/2-1.6,0,D/2+2.86,0x9db9d2);for(const[u,v]of[[-5,-D/2],[4.4,-D/2],[-4.6,D/2],[-.6,D/2]])for(const z of[1,5]){m.caja(1.2,1.7,.14,u,z,v,0xe6eef0,1);for(const s of[-1,1])m.caja(.5,1.7,.2,u+s*.88,z,v,0x5b4136)}
    m.cil(9,9,.1,-1,.02,-D/2-8,0xdccbb0,24);cierra('lieberman',e.x,e.y,24,14,18,a);OB.push([e.x-W/2-4,e.y-D/2+1,a,5.5,1.6],[e.x+W/2-1.6,e.y+D/2+.6,a,2.6,2.6])});

  // ---- municipalidad: el edificio de los datos con remate azul, marquesina y banderas (aspecto estimado: falta foto)
  if(muni)pasos.push(()=>{const{p,h,fr}=muni;bloque(p,h-.1,h+1.5,0x2f6fc4,1.03);bloque(p,h+1.5,h+1.75,0xffffff,1.05);const m=marco(fr[0],fr[1],fr[2]);m.caja(9,.35,3.4,0,3.9,-1.8,0xffffff);for(const u of[-4,4])m.cil(.16,.16,3.9,u,0,-3.1,0xffffff,8);
    for(const[u,c]of[[-6.5,0x3f7fd0],[-8,0xffffff],[6.5,0x3f7fd0]]){m.cil(.08,.05,8.5,u,0,-4,0xf4f4f0,6);m.caja(2,1.25,.06,u+1.05,7,-4,c);if(c===0xffffff)for(const z of[7.12,7.98])m.caja(2,.16,.08,u+1.05,z,-4,0x2b5fc0)}
    cierra('muni',fr[0],fr[1],.1,.1,.1)});

  return{caras,TAP,OB,pasos}}
