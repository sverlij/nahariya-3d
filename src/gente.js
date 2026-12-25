// Personas: un solo modelo que camina o se sienta, animado en la tarjeta grafica
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
// partes: hueso 0 cuerpo, 1-2 piernas, 3-4 brazos. tinte 0 ropa,1 piel,2 pelo,3 pantalon,4 zapato,5 ojo. opcion 1 pelo largo,2 falda,3 mochila
function modelo(movil){
  const L=[],q=movil?8:12,add=(g,h,t,o=0)=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal')g.deleteAttribute(k);const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([h,t,o],i*3);g.setAttribute('kk',new T.BufferAttribute(a,3));L.push(g)};
  const torno=(p,z=1,n=q)=>{const g=new T.LatheGeometry(p.map(([r,y])=>new T.Vector2(r,y)),n);g.scale(1,1,z);g.computeVertexNormals();const P=g.attributes.position,N=g.attributes.normal;let s=0;for(let i=0;i<P.count;i++)s+=P.getX(i)*N.getX(i)+P.getZ(i)*N.getZ(i);if(s<0){const I=g.index;for(let i=0;i<I.count;i+=3){const a=I.getX(i);I.setX(i,I.getX(i+1));I.setX(i+1,a)}g.computeVertexNormals()}return g},bola=(x,y,z,X,Y,Z,n=q)=>new T.SphereGeometry(1,n,n-2).scale(x,y,z).translate(X,Y,Z);
  add(torno([[.0,.93],[.15,.93],[.155,1.0],[.14,1.12],[.165,1.27],[.178,1.38],[.15,1.445],[.075,1.475],[.05,1.49]],.66),0,0);
  add(torno([[.0,.84],[.13,.85],[.158,.93],[.152,1.0]],.7),0,3);
  add(torno([[.052,1.44],[.046,1.5],[.05,1.56]],1,8),0,1);
  add(bola(.082,.112,.1,0,1.625,.008),0,1);add(bola(.014,.02,.02,0,1.612,.108,6),0,1);
  for(const s of[-1,1]){add(bola(.011,.013,.008,s*.032,1.638,.099,6),0,5);add(bola(.014,.026,.016,s*.083,1.622,.004,6),0,1)}
  add(new T.SphereGeometry(1,q,q-2,0,6.2832,0,1.75).scale(.092,.112,.108).rotateX(-.42).translate(0,1.645,-.006),0,2);
  add(torno([[.088,1.68],[.1,1.58],[.105,1.46],[.08,1.34],[.0,1.32]],.55).translate(0,0,-.052),0,2,1);
  add(torno([[.146,1.03],[.17,.9],[.215,.62],[.222,.55]],.8),0,3,2);
  add(new T.BoxGeometry(.25,.36,.13,1,1,1).translate(0,1.24,-.17),0,4,3);
  for(const s of[-1,1]){const h=s<0?1:2,b=s<0?3:4,x=s*.082;
    add(torno([[.05,.07],[.05,.12],[.057,.3],[.06,.44],[.063,.5],[.072,.62],[.085,.8],[.08,.92]].map(p=>p),1,movil?6:8).translate(x,0,0),h,3);
    add(new T.BoxGeometry(.088,.075,.25).translate(x,.04,.045),h,4);
    add(torno([[.0,1.44],[.042,1.435],[.05,1.38],[.044,1.24],[.04,1.13],[.036,1.0],[.034,.93]].reverse(),1,movil?6:8).rotateZ(s*.07).translate(s*(.2+.093),0,0),b,0);
    add(bola(.032,.055,.036,s*.222,.885,.004,6),b,1)}
  return mergeGeometries(L)}
const VERT=`attribute vec3 kk;attribute vec3 iA;attribute vec3 iO;
vec2 giro(vec2 a,float t){float c=cos(t),s=sin(t);return vec2(a.x*c-a.y*s,a.x*s+a.y*c);}
vec3 pose(inout vec3 n,vec3 p){float f=iA.x,A=iA.y,S=iA.z,L=kk.x,o=kk.z;
 if(o>.5){float si=o<1.5?iO.x:o<2.5?iO.y:iO.z;if(si<.5)return vec3(0.,1.2,0.);}
 float ph=f+((L>.5&&L<1.5)||L>3.5?0.:3.14159);
 if(L>.5&&L<2.5){float rod=mix(max(0.,cos(ph))*1.*A+.04,1.5,S)*smoothstep(.55,.41,p.y),mus=mix(-sin(ph)*.46*A,-1.5,S);
  p.y-=.48;p.yz=giro(p.yz,rod);n.yz=giro(n.yz,rod);p.y+=.48-.9;p.yz=giro(p.yz,mus);n.yz=giro(n.yz,mus);p.y+=.9;}
 else if(L>2.5){float cod=-mix(.18+.34*A*max(0.,-sin(ph)),1.15,S)*smoothstep(1.17,1.07,p.y),ho=mix(sin(ph)*.5*A,-.45,S);
  p.y-=1.12;p.yz=giro(p.yz,cod);n.yz=giro(n.yz,cod);p.y+=1.12-1.4;p.yz=giro(p.yz,ho);n.yz=giro(n.yz,ho);p.y+=1.4;}
 else p.x+=sin(f)*.012*A*smoothstep(.9,1.4,p.y);
 p.y+=abs(cos(f))*.022*A-.37*S;return p;}
`;
export function crearGente(G,N,M){
  const g=modelo(N>0&&N<110),inst=(k,n)=>{const a=new T.InstancedBufferAttribute(new Float32Array(N*n),n);if(k==='iA')a.setUsage(T.DynamicDrawUsage);g.setAttribute(k,a);return a};
  const iA=inst('iA',3),iO=inst('iO',3),C=['iR','iP','iH','iN'].map(k=>inst(k,3));
  const m=M(0xffffff);m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 iR,iP,iH,iN;varying vec3 vT;\n'+VERT).replace('#include <beginnormal_vertex>',`vec3 objectNormal=normal;vec3 pz=pose(objectNormal,position);vT=kk.y<.5?iR:kk.y<1.5?iP:kk.y<2.5?iH:kk.y<3.5?iN:kk.y<4.5?vec3(.03):vec3(.012);`).replace('#include <begin_vertex>','vec3 transformed=pz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vT;').replace('#include <color_fragment>','diffuseColor.rgb*=vT;')};m.customProgramCacheKey=()=>'gente';
  const im=new T.InstancedMesh(g,m,N),d=new T.MeshDepthMaterial();d.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+VERT).replace('#include <begin_vertex>','vec3 nz=vec3(0.,1.,0.);vec3 transformed=pose(nz,position);')};d.customProgramCacheKey=()=>'genteS';
  im.customDepthMaterial=d;im.frustumCulled=false;im.castShadow=im.receiveShadow=true;im.instanceMatrix.setUsage(T.DynamicDrawUsage);G.add(im);
  const O=new T.Object3D(),c=new T.Color(),RO=[0xc94f3d,0x2f5f9e,0xf2efe6,0x38444c,0x4d8a6a,0xe0b04a,0x7c5aa6,0xe58fa5,0x9fb7c9,0x1f2a36],PI=[0xe8b890,0xd29a70,0xa8724a,0x6f4630,0xf0c8a4],PE=[0x1d1410,0x2f2018,0x5a3a22,0x9a7142,0x141414,0xb9b4ac],PA=[0x2b3a52,0x33383c,0x8a7a5e,0x4a3d32,0x1b2430,0x6f7f92];
  return{im,
    viste(i,r){[[RO,0],[PI,1],[PE,2],[PA,3]].forEach(([l,k])=>{c.set(l[r()*l.length|0]);C[k].setXYZ(i,c.r,c.g,c.b);C[k].needsUpdate=true});const mu=r()<.5;iO.setXYZ(i,mu&&r()<.75?1:0,mu&&r()<.38?1:0,r()<.2?1:0);iO.needsUpdate=true},
    pon(i,x,y,z,giro,alto,fase,anda,sienta){O.position.set(x,y,z);O.rotation.y=giro;O.scale.setScalar(alto);O.updateMatrix();im.setMatrixAt(i,O.matrix);iA.setXYZ(i,fase,anda,sienta)},
    saca(i){O.position.set(0,-50,0);O.scale.setScalar(.0001);O.updateMatrix();im.setMatrixAt(i,O.matrix)},
    listo(){im.instanceMatrix.needsUpdate=true;iA.needsUpdate=true}}}
