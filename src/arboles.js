// Arboles de juguete (adorno, no inventario): un modelo por tipo, repetido por zonas de 600 m, con version simple de lejos
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const Z=600;
const pinta=(g,c0,c1)=>{g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');const p=g.attributes.position,n=p.count,a=new Float32Array(n*3),A=new T.Color(c0),B=new T.Color(c1??c0),q=new T.Color();g.computeBoundingBox();const{min,max}=g.boundingBox;for(let i=0;i<n;i++){q.lerpColors(A,B,(p.getY(i)-min.y)/(max.y-min.y||1));a.set([q.r,q.g,q.b],i*3)}g.setAttribute('color',new T.BufferAttribute(a,3));return g};
const bola=(d,x,y,z,sx,sy,sz)=>{const g=new T.IcosahedronGeometry(1,d);if(d){const p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),k=1+.07*Math.sin(a*5+b*3)*Math.cos(c*4);p.setXYZ(i,a*k,b*k,c*k)}}const n=g.attributes.normal,p=g.attributes.position;for(let i=0;i<p.count;i++){const l=Math.hypot(p.getX(i),p.getY(i),p.getZ(i));n.setXYZ(i,p.getX(i)/l,p.getY(i)/l,p.getZ(i)/l)}return g.scale(sx,sy,sz).translate(x,y,z)};
const tronco=(r0,r1,h,n=5)=>new T.CylinderGeometry(r1,r0,h,n,1,true).translate(0,h/2,0);
const palma=(n,cerca)=>{const L=[];for(let i=0;i<n;i++){const a=i/n*6.2832+(i%2)*.2,P=cerca?[[0,0,.12],[1.1,.42,.42],[2.1,.1,.4],[2.9,-.75,.05]]:[[0,0,.2],[1.7,.4,.5],[2.9,-.7,.08]],v=[];for(let k=0;k<P.length-1;k++){const[u,y,w]=P[k],[U,Y,W]=P[k+1];for(const s of[-1,1]){const A=[u,y+.12,0],B=[U,Y+.12,0],C=[U,Y-.06,W*s],D=[u,y-.06,w*s];v.push(...(s>0?[...A,...D,...C,...A,...C,...B]:[...A,...C,...D,...A,...B,...C]))}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();g.rotateY(a);L.push(g)}return mergeGeometries(L)};
const modelo=(t,d)=>mergeGeometries([
  ()=>[pinta(tronco(.2,.14,1.9),0x8a6242),pinta(bola(d,0,3.1,0,1.75,1.65,1.75),0x4f9a45,0x9ccc5c),...(d?[pinta(bola(0,.95,2.5,.5,1.05,.95,1.05),0x4a9342,0x86bf52)]:[])],
  ()=>[pinta(tronco(.36,.22,4.4,6),0xb59c80,0xd8c8ac),pinta(bola(d,0,6.7,0,2.5,2.7,2.5),0x3f8a55,0x8cc26a),pinta(bola(0,1.4,5.2,.6,1.5,1.3,1.5),0x3c8552,0x74b265),...(d?[pinta(bola(0,-1.2,5.6,-.8,1.5,1.4,1.5),0x3c8552,0x7cb866)]:[])],
  ()=>[pinta(tronco(.22,.15,6.2),0xa07a52,0xc49e70),pinta(palma(d?9:6,!!d).translate(0,6.2,0),0x3f9150,0x86c95c)],
  ()=>[pinta(tronco(.14,.12,.8),0x7d5a3c),pinta(new T.ConeGeometry(.85,6.2,d?8:5,1,true).translate(0,3.7,0),0x2f7547,0x64a85c)]][t]().map(g=>{for(const k of Object.keys(g.attributes))if(!['position','normal','color'].includes(k))g.deleteAttribute(k);return g}));
export function crearArboles(G,D,Y,M,movil){
  const m=M(0xffffff,{vertexColors:true,side:T.DoubleSide}),O=new T.Object3D(),c=new T.Color(),zonas=new Map(),pos=[];
  D.forEach((l,t)=>{let x=0,y=0;for(let i=0;i<l.length;i+=3){x+=l[i];y+=l[i+1];const X=x/10,W=y/10,s=l[i+2]/20,k=Math.floor(X/Z)+','+Math.floor(W/Z)+','+t;if(movil&&t!==1&&(i/3)%3===2&&Math.hypot(X,W)>900)continue;zonas.has(k)||zonas.set(k,[]);zonas.get(k).push([X,W,s]);pos.push([X,W,t,s])}});
  const GE=[0,1,2,3].map(t=>[modelo(t,1),modelo(t,0)]),cola=[...zonas].map(([k,l])=>{const[i,j,t]=k.split(',').map(Number);return{x:(i+.5)*Z,z:-(j+.5)*Z,t,l,m:null}}).sort((a,b)=>Math.hypot(a.x,a.z)-Math.hypot(b.x,b.z)),hechas=[];
  // cada zona se arma cuando le toca, para no frenar la primera imagen
  function arma(z){const n=z.l.length,a=new T.InstancedMesh(GE[z.t][1],m,n);z.l.forEach(([x,y,s],i)=>{const r=Math.abs(Math.sin(x*12.9898+y*78.233)*43758.5453)%1;O.position.set(x,Y,-y);O.rotation.y=r*6.28;O.scale.set(s,s*(.9+r*.25),s);O.updateMatrix();a.setMatrixAt(i,O.matrix);a.setColorAt(i,c.setHSL(.12+r*.14,.35,.8+r*.16))});a.castShadow=true;a.receiveShadow=false;a.computeBoundingSphere();z.m=a;G.add(a);hechas.push(z)}
  return{pos,sigue(){const z=cola.shift();if(z)arma(z);return!!z},
    detalle(p,k){for(const z of hechas){const d=Math.hypot(Math.max(0,Math.abs(z.x-p.x)-Z/2),Math.max(0,Math.abs(z.z-p.z)-Z/2),p.y);z.m.visible=d<2300*k;const g=GE[z.t][d<(movil?110:220)?0:1];if(z.m.geometry!==g)z.m.geometry=g}}}}
