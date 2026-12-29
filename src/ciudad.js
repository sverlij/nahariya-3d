// Construye la maqueta: suelo, agua, calles, edificios por celdas, arboles, emblematicos, comercios, transito y peatones
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import * as X from './texturas.js';
import {crearGente} from './gente.js';
import {crearArboles,mHojas} from './arboles.js';
import {crearEmblemas,PROPIOS} from './emblemas.js';
import {letreros} from './letreros.js';
import {alta} from './calidad.js';
import {CIELO,CIELO_GL} from './luz.js';
import {crearAgua} from './agua.js';
import {crearAuto} from './autos.js';
const rng=X.rng;
export const CEL=300,H=3.1,Y0=.56,CALZ=.46; // piso de los edificios y nivel de la calzada
const semilla=t=>{let h=7;for(const c of t)h=(h*31+c.charCodeAt(0))%2147483646;return h+1};
// Materiales. En el nivel alto llevan brillo y reflejo; en el ligero solo luz difusa del sol y del cielo. En los dos, manchas segun el lugar para que nada quede liso
// gasto: 0 nada, 1 manchas, 2 ademas chorreado y suciedad al pie (muros), 3 ademas briznas de pasto cerca de la camara
const uRu={value:null},DV='#include <common>\nvarying vec3 vP;varying vec3 vM;',DF='#include <common>\nvarying vec3 vP;varying vec3 vM;uniform sampler2D uRu;';
const desgaste=(s,g)=>{if(!g)return;s.uniforms.uRu=uRu;s.vertexShader=s.vertexShader.replace('#include <common>',DV).replace('#include <project_vertex>',`#include <project_vertex>
{vec4 a=vec4(transformed,1.);vec3 b=objectNormal;
#ifdef USE_INSTANCING
a=instanceMatrix*a;b=mat3(instanceMatrix)*b;
#endif
vP=(modelMatrix*a).xyz;vM=mat3(modelMatrix)*b;}`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>',DF).replace('#include <map_fragment>',`#include <map_fragment>
/*piel*/{vec3 m=normalize(vM);bool mu=abs(m.y)<.6;vec2 h=mu?vec2(vP.x*abs(m.z)+vP.z*abs(m.x),vP.y):vP.xz;vec4 A=texture2D(uRu,h*${alta?'.0117':'.031'}),B=${alta?'texture2D(uRu,h*.083+.37)':'A.gbra'};
diffuseColor.rgb*=mix(vec3(.7,.69,.68),vec3(1.2,1.19,1.16),A.r*.55+B.r*.45);
${g===3?`float l=distance(cameraPosition,vP);vec2 q=h*vec2(1.7,2.3)${alta?'':'*1.9'},dx=dFdx(q),dy=dFdy(q);if(l<${alta?48:26}.){float f=textureGrad(uRu,q,dx,dy).r${alta?'*.55+textureGrad(uRu,q.yx*3.7+.2,dx.yx*3.7,dy.yx*3.7).g*.45':''};diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.5,.56,.5),vec3(1.5,1.42,1.36),f),smoothstep(${alta?'48.,10.':'26.,7.'},l));}`:''}${g===2?`if(mu){float c=texture2D(uRu,vec2(h.x*.19,h.y*.012)).b;diffuseColor.rgb*=1.-.24*smoothstep(.52,.85,c)*smoothstep(.3,.65,A.g);diffuseColor.rgb*=mix(vec3(.7,.67,.62),vec3(1.),smoothstep(.55,2.3,vP.y+B.r*.8));}`:''}}`)};
const M=(c,{gasto=1,roughness=.88,metalness=0,envMapIntensity=1,...o}={})=>{uRu.value??=X.ruido();const m=alta?new T.MeshStandardMaterial({color:c,roughness,metalness,envMapIntensity,...o}):new T.MeshLambertMaterial({color:c,...o});m.gasto=gasto;m.onBeforeCompile=s=>desgaste(s,gasto);m.customProgramCacheKey=()=>'dg'+gasto;return m};
// brillo de la chapa y los vidrios: 0 pintura, 1 vidrio, -1 goma. En el nivel ligero el cielo se refleja con una cuenta simple
const REFL='{vec3 V=normalize(vViewPosition),r=(vec4(reflect(-V,normal),0.)*viewMatrix).xyz;float F=.04+.8*pow(1.-max(dot(V,normal),0.),4.);outgoingLight+=mix(cielo(r),uH*.25,smoothstep(.1,-.12,r.y))*F*(BR);}\n#include <opaque_fragment>';
const pulido=m=>{const g=m.gasto;m.onBeforeCompile=s=>{desgaste(s,g);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aB;varying float vB;').replace('#include <begin_vertex>','#include <begin_vertex>\nvB=aB;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vB;'+(alta?'':CIELO_GL));
  if(alta)s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=vB<0.?.9:mix(.34,.05,vB);');else{Object.assign(s.uniforms,CIELO);s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',REFL.replace('BR','vB<0.?0.:mix(.45,1.,vB)'))}};m.customProgramCacheKey=()=>'pu'+g;return m};
const pares=a=>{const r=[];for(let i=0;i<a.length;i+=2)r.push(new T.Vector2(a[i],a[i+1]));return r};
// lo que no se mueve calcula su posicion una sola vez, no en cada imagen. Volver a llamarla si cambian sus hijos
export const quieta=o=>{T.Object3D.prototype.updateMatrixWorld.call(o,true);o.updateMatrixWorld=()=>{}};
export const enP=(p,x,y)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i].y>y)!==(p[j].y>y)&&x<(p[j].x-p[i].x)*(y-p[i].y)/(p[j].y-p[i].y)+p[i].x)c=!c;return c};
const dentro=(p,x,y,m)=>enP(p,x-m,y-m)&&enP(p,x+m,y-m)&&enP(p,x-m,y+m)&&enP(p,x+m,y+m);
// tonos segun las fotos aereas: casi todo blanco y crema, algo de arena y gris claro
const PAL=[0xe9e4d8,0xe2dccd,0xd9d1bf,0xe6dfcf,0xdcd6c8,0xcfc4ae,0xd6c6a8,0xc9b797,0xdedbd2,0xc6c6c0,0xc7a988,0xe4e0d6].map(c=>new T.Color(c)),TEJA=[0x9c4a30,0x8a3f2a,0xa85a3c].map(c=>new T.Color(c)),CEM=[0xb9b4a8,0xa7a297,0xcac6ba].map(c=>new T.Color(c)),AMA=new T.Color(0xffc53d);

// ---- brillo nocturno: uN intensidad general, uV fraccion de ventanas con luz
const uN={value:0},uV={value:0};
const brillo=(m,f)=>{const g=m.gasto;m.onBeforeCompile=s=>{desgaste(s,g);s.uniforms.uN=uN;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uN;').replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\ntotalEmissiveRadiance+=uN*(${f});`)};m.customProgramCacheKey=()=>'br'+g+f;return m};
const ventanas=(m,casa)=>{m.onBeforeCompile=s=>{desgaste(s,2);s.uniforms.uN=uN;s.uniforms.uV=uV;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aS;varying vec2 vS;').replace('#include <begin_vertex>','#include <begin_vertex>\nvS=aS;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uN,uV;varying vec2 vS;'+(alta?'':CIELO_GL)+'float hv(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}').replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
if(uN>.01){vec2 q=vMapUv,w=vec2(fract(q.x),1.-fract(q.y))*256.;bool iz=w.x<128.;
 vec4 z=${casa?'iz?vec4(44.,94.,52.,72.):vec4(162.,122.,52.,44.)':'iz?vec4(28.,83.,80.,158.):vec4(168.,115.,50.,51.)'};
 vec2 a=fwidth(q)*150.+.7,i=smoothstep(z.xy-a,z.xy+a,w)*(1.-smoothstep(z.xy+z.zw-a,z.xy+z.zw+a,w));
 vec3 k=vec3(floor(q.x*2.),floor(q.y),floor(vS.x+.5));float h=hv(k+3.1),h2=hv(k+71.7);
 float cor=mix(1.,.62,smoothstep(z.x+z.z*.3+a.x,z.x+z.z*.3-a.x,w.x)),pal=1.-.75*(1.-smoothstep(1.5,2.5+a.x,abs(w.x-z.x-z.z*.5)));
 totalEmissiveRadiance+=step(h,uV)*i.x*i.y*cor*pal*mix(vec3(1.,.62,.28),vec3(.86,.9,1.),step(.8,h2))*(.35+.75*h2)*uN;}`);// revestimiento por edificio (piedra, revoque o franjas), y cada ventana distinta: persiana a otra altura, cortina o vidrio que refleja
  s.fragmentShader=s.fragmentShader.replace('/*piel*/',`float vid=0.;
{vec2 q=vMapUv,w=vec2(fract(q.x),1.-fract(q.y))*256.,fq=fwidth(q);bool iz=w.x<128.;vec4 z=${casa?'iz?vec4(44.,82.,52.,84.):vec4(162.,115.,52.,51.)':'iz?vec4(28.,58.,80.,183.):vec4(168.,107.,50.,59.)'};
 vec2 a=fq*150.+.7,i=smoothstep(z.xy-a,z.xy+a,w)*(1.-smoothstep(z.xy+z.zw-a,z.xy+z.zw+a,w)),i2=step(z.xy-12.,w)*step(w,z.xy+z.zw+14.);float ma=i.x*i.y,pared=step(.01,abs(q.x-.004))*(1.-i2.x*i2.y);
 vec2 p=q*vec2(11.3,10.),fp=fq*vec2(11.3,10.);float fi=floor(p.y);p.x+=.5*mod(fi,2.);vec2 c=fract(p);float ve=1.-smoothstep(.2,.6,max(fp.x,fp.y)),jt=max(smoothstep(.035+fp.x,0.,min(c.x,1.-c.x)),smoothstep(.07+fp.y,0.,min(c.y,1.-c.y)));
 if(vS.y<.42)diffuseColor.rgb*=mix(vec3(.93),mix(vec3(.86,.83,.77),vec3(1.05,1.02,.96),hv(vec3(floor(p),vS.x)))*(1.-.34*jt),ve*pared)*vec3(1.,.97,.9);
 else if(vS.y>.72)diffuseColor.rgb*=mix(1.,.8,pared*(1.-smoothstep(.1,.1+fq.y,fract(q.y))));
 if(q.y<1.&&vS.y>.3)diffuseColor.rgb*=mix(vec3(1.),vec3(.84,.8,.74),pared*step(.01,abs(q.x-.004)));
 vec3 k=vec3(floor(q.x*2.),floor(q.y),floor(vS.x+.5));float h=hv(k+3.1),h2=hv(k+17.7),y=(w.y-z.y)/z.w,baja=h<.16?1.:h<.6?h2*.6:.07,per=ma*smoothstep(baja+.012,baja-.012,y);
 vec3 lama=mix(vec3(.5,.48,.44),vec3(.8,.78,.74),hv(vec3(vS.x,vS.x,3.)))*(1.-.24*smoothstep(.55,.75,fract(w.y/5.5))*(1.-smoothstep(.02,.05,fq.y))),vi=mix(vec3(.02,.03,.036),vec3(.34,.31,.26)*(.75+.25*sin(w.x*.9)),step(.62,h2)*smoothstep(.12,.3,abs((w.x-z.x)/z.z-.5)));
 vi=mix(vi,vec3(.6),smoothstep(.022,.012,abs((w.x-z.x)/z.z-.5))*.9);
 diffuseColor.rgb=mix(diffuseColor.rgb,vi,ma*(1.-per));diffuseColor.rgb=mix(diffuseColor.rgb,lama,per);vid=ma*(1.-per);}
`);if(alta)s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(roughness,.06,vid);');else{Object.assign(s.uniforms,CIELO);s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',REFL.replace('BR','vid'))}};m.customProgramCacheKey=()=>'vn'+casa;return m};
const LUZ=0xffc98a;
// pide por adelantado los shaders de la vista de dia: se compilan en paralelo mientras se arma la ciudad.
// Si un material cambia y no coincide, solo se pierde el adelanto: se compila despues, como siempre
// autos y buses dejan una marca en la imagen: la luz pintada en el suelo no debe caer sobre sus ruedas
export const marca=m=>Object.assign(m,{stencilWrite:true,stencilRef:1,stencilZPass:T.ReplaceStencilOp});
export function calienta(R,cam,destino){
  const S=new T.Scene(),s=new T.DirectionalLight(),g=new T.BoxGeometry(),tx=new T.Texture(),v={vertexColors:true},d={side:T.DoubleSide};s.castShadow=true;S.add(new T.HemisphereLight(),s,s.target);S.fog=new T.Fog(0);
  const pon=(m,i)=>{const o=i?new T.InstancedMesh(g,m,1):new T.Mesh(g,m);if(i>1)o.setColorAt(0,new T.Color());o.receiveShadow=true;S.add(o)};
  pon(ventanas(M(0,{map:tx,...v}),true));pon(ventanas(M(0,{map:tx,...v}),false));pon(M(0));pon(M(0),1);pon(M(0),2);pon(M(0,d));pon(M(0,{map:tx}));pon(M(0,v),1);pon(M(0,v),2);pon(M(0,{...v,...d}));pon(M(0,{...v,...d}),2);pon(M(0,{transparent:true}));pon(M(0,{map:tx,...d}),2);pon(M(0,{map:tx,gasto:3}));
  pon(brillo(M(0,v),'pow(diffuseColor.rgb,vec3(3.))*vec3(3.2,2.3,1.3)'),1);pon(brillo(M(0),'diffuseColor.rgb*.75'),2);pon(brillo(M(0,{map:tx}),'diffuseColor.rgb*vec3(2.5,1.95,1.25)'),1);pon(brillo(M(0,v),'diffuseColor.rgb*vec3(.95,.85,.62)'));
  pon(pulido(M(0,{...v,gasto:0})),2);pon(mHojas(),2);for(const costa of[[[0,0,1,1]],null]){const a=crearAgua({hondo:0,claro:0,olas:0,costa,movil:true,nm:tx});if(!costa)a.side=T.DoubleSide;pon(a)}
  if(alta){const pm=new T.PMREMGenerator(R);S.environment=pm.fromScene(new T.Scene(),0,.1,100,{size:16}).texture;pm.dispose()}R.setRenderTarget(destino||null);R.compile(S,cam);R.setRenderTarget(null);return S}

export function crear(S,D,LU,movil,EMB){
  const G=new T.Group();S.add(G);const O=new T.Object3D(),tc=new T.Color();
  // el suelo se dibuja despues de los edificios y los arboles: asi no se pinta lo que queda tapado
  const poner=(g,m,y=0)=>{const x=new T.Mesh(g,m);x.position.y=y;x.receiveShadow=true;x.renderOrder=1;G.add(x);return x};
  const uvMundo=(g,k)=>{const p=g.attributes.position,u=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){u[i*2]=p.getX(i)/k;u[i*2+1]=p.getZ(i)/k}g.setAttribute('uv',new T.BufferAttribute(u,2));return g};
  const plano=an=>{const s=new T.Shape(pares(an[0]));for(const h of an.slice(1))if(h.length>5)s.holes.push(new T.Path(pares(h)));const g=new T.ShapeGeometry(s);g.rotateX(-Math.PI/2);return g};
  const capa=(l,m,y,k)=>l.length&&poner(uvMundo(mergeGeometries(l.map(plano)),k),m,y);
  const mSu=M(0xffffff,{map:X.tierra(),gasto:3}),mVe=M(0xffffff,{map:X.cesped(),gasto:3}),mAr=M(0xffffff,{map:X.arena()}),mCa=M(0xffffff,{map:X.asfalto()}),mCo=M(0xe9e4d8,{side:T.DoubleSide});poner(uvMundo(new T.PlaneGeometry(40000,40000,8,8).rotateX(-Math.PI/2),410),mSu,-2.5);
  const mPas=X.baldosa(),mV=M(0xffffff,{map:mPas}),VER=Y0+.06;
  // el suelo de una parte de la ciudad, en pasos sueltos para repartirlos entre imagenes
  const terreno=Q=>[()=>capa(Q.suelo,mSu,Y0,34),()=>{capa(Q.verde,mVe,Y0+.03,16);capa(Q.arena,mAr,Y0+.02,14)},()=>{capa(Q.senda,mV,Y0+.03,3);capa(Q.vereda,mV,VER,3)},()=>capa(Q.calzada,mCa,CALZ,13),()=>muro(Q.calzada,CALZ-.02,VER+.005,mCo,.16)];
  // cordon de vereda y muros del canal: paredes verticales sobre los bordes reales
  const muro=(l,y0,y1,col,ancho)=>{const P=[],N=[],V=(ax,ay,bx,by)=>{const L=Math.hypot(bx-ax,by-ay)||1,nx=-(by-ay)/L,nz=-(bx-ax)/L;P.push(ax,y0,-ay,bx,y0,-by,bx,y1,-by,ax,y0,-ay,bx,y1,-by,ax,y1,-ay);for(let k=0;k<6;k++)N.push(nx,0,nz);
      if(ancho){const ox=(by-ay)/L*ancho,oy=-(bx-ax)/L*ancho;P.push(ax,y1,-ay,bx,y1,-by,bx+ox,y1,-(by+oy),ax,y1,-ay,bx+ox,y1,-(by+oy),ax+ox,y1,-(ay+oy));for(let k=0;k<6;k++)N.push(0,1,0)}};
    for(const an of l)for(const a of an)for(let i=0;i<a.length;i+=2){const j=(i+2)%a.length,b=v=>Math.abs(v/CEL-Math.round(v/CEL))<1e-4;if((a[i]===a[j]&&b(a[i]))||(a[i+1]===a[j+1]&&b(a[i+1])))continue;V(a[i],a[i+1],a[j],a[j+1])}
    // cada triangulo debe mirar hacia su normal; si no, la luz lo pinta por el reves
    for(let i=0;i<P.length;i+=9){const ux=P[i+3]-P[i],uy=P[i+4]-P[i+1],uz=P[i+5]-P[i+2],vx=P[i+6]-P[i],vy=P[i+7]-P[i+1],vz=P[i+8]-P[i+2];if((uy*vz-uz*vy)*N[i]+(uz*vx-ux*vz)*N[i+1]+(ux*vy-uy*vx)*N[i+2]<0)for(let k=0;k<3;k++){const t=P[i+3+k];P[i+3+k]=P[i+6+k];P[i+6+k]=t}}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));return poner(g,col)};
  terreno(D).forEach(f=>f());
  // ---- agua
  const nm=X.ondas(),mar=crearAgua({hondo:0x0a4a63,claro:0x2f9c98,olas:.42,costa:D.costa,movil,nm});
  capa(D.mar.map(a=>[a]),mar,.22,60);let wx=0;D.mar.forEach(a=>{for(let i=0;i<a.length;i+=2)wx=Math.min(wx,a[i])});
  const lejos=new T.PlaneGeometry(20000,40000).rotateX(-Math.PI/2);lejos.translate(wx-9999,0,0);poner(uvMundo(lejos,60),mar,.21);
  const franja=(l,m,k=4)=>{const P=[],I=[];for(const[a,o1,y1,o2,y2]of l){const p=pares(a),n=p.length,b=P.length/3;for(let i=0;i<n;i++){const A=p[Math.max(i-1,0)],B=p[Math.min(i+1,n-1)],L=A.distanceTo(B)||1,nx=-(B.y-A.y)/L,ny=(B.x-A.x)/L;P.push(p[i].x+nx*o2,y2,-(p[i].y+ny*o2),p[i].x+nx*o1,y1,-(p[i].y+ny*o1));if(i<n-1){const q=b+i*2;I.push(q,q+1,q+2,q+1,q+3,q+2)}}}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();m.side=T.DoubleSide;return poner(uvMundo(g,k),m)};
  const agua=crearAgua({hondo:0x24534a,claro:0x3a7a68,olas:.2,movil,nm});
  const corto=a=>{const o=[a[0],a[1]];for(let i=2;i<a.length;i+=2){const n=Math.ceil(Math.hypot(a[i]-a[i-2],a[i+1]-a[i-1])/15)||1;for(let k=1;k<=n;k++)o.push(a[i-2]+(a[i]-a[i-2])*k/n,a[i-1]+(a[i+1]-a[i-1])*k/n)}return o};
  franja(D.canal.map(([f,a])=>[corto(a),-(f?2.7:2.7),-.4,f?2.7:2.7,-.4]),agua,7);
  franja(D.canal.flatMap(([f,a])=>[-1,1].map(s=>[corto(a),s*(f?2.2:2.6),-.6,s*(f?3.8:2.65),Y0+.05])),M(0xffffff,{map:X.piedra()}),3);
  const plana=(l,m,y)=>{const g=franja(l.map(([w,a])=>[a,-w/2,0,w/2,0]),m);const n=g.geometry.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,0,1,0);m.side=T.FrontSide;g.position.y=y;return g};
  const Lr=[];for(const[w,a]of D.calles)if(w>=8){const p=pares(a);for(let i=0;i<p.length-1;i++){const d=p[i].distanceTo(p[i+1]);for(let s=1;s+3<d;s+=9){const q=p[i].clone().lerp(p[i+1],s/d),z=p[i].clone().lerp(p[i+1],(s+3)/d);Lr.push([.16,[q.x,q.y,z.x,z.y]])}}}
  plana(Lr,M(0xfaf6ea),CALZ+.03);const ceb=[];for(const[x,y,a,w]of D.cruces){const c=Math.cos(a),s=Math.sin(a);for(let t=-w/2+.5;t<w/2-.2;t+=1.1){const U=x-s*t,V=y+c*t;ceb.push([.52,[U-c*1.6,V-s*1.6,U+c*1.6,V+s*1.6]])}}plana(ceb,M(0xffffff),CALZ+.04);
  plana(D.vias.map(a=>[5,a]),M(0x9c958a,{map:X.asfalto()}),Y0+.08);for(const o of[-.75,.75])franja(D.vias.map(a=>[a,o-.06,.82,o+.06,.82]),M(0x7c7873,{roughness:.4,metalness:.6}));

  // ---- celdas de edificios
  const matC=ventanas(M(0xffffff,{map:X.fachada(true,movil),vertexColors:true}),true),matA=ventanas(M(0xffffff,{map:X.fachada(false,movil),vertexColors:true}),false),matT=M(0xffffff,{vertexColors:true,side:T.DoubleSide});
  const cel=new Map(),ck=(x,y)=>Math.floor(x/CEL)+','+Math.floor(y/CEL);
  const getC=(x,y)=>{const k=ck(x,y);let c=cel.get(k);if(!c){c={ed:[],au:[],pu:[],lu:[],luz:new T.Group(),x:(Math.floor(x/CEL)+.5)*CEL,z:-(Math.floor(y/CEL)+.5)*CEL,g:new T.Group(),det:new T.Group(),bal:new T.Group(),fijo:new T.Group()};c.g.position.y=Y0;c.g.add(c.det,c.bal);G.add(c.g,c.fijo,c.luz);cel.set(k,c)}return c};
  const grid=new Map(),GR=40;
  const ED=[],edif=l=>l.forEach(([id,f,src,a])=>{const p=pares(a);let cx=0,cy=0;p.forEach(q=>{cx+=q.x/p.length;cy+=q.y/p.length});const e={id,f,src,p,cx,cy,ar:Math.abs(T.ShapeUtils.area(p))};e.c=getC(cx,cy);e.c.ed.push(e);
    const xs=p.map(q=>q.x),ys=p.map(q=>q.y);for(let i=Math.floor(Math.min(...xs)/GR);i<=Math.max(...xs)/GR;i++)for(let j=Math.floor(Math.min(...ys)/GR);j<=Math.max(...ys)/GR;j++){const k=i+','+j;grid.has(k)||grid.set(k,[]);grid.get(k).push(e)}ED.push(e)});edif(D.edificios);
  const caja=(x,y,z,Y=0,Z=0,U=0)=>new T.BoxGeometry(x,y,z).translate(U,Y,Z),cil=(a,b,h,y,n=6)=>new T.CylinderGeometry(a,b,h,n).translate(0,y,0);
  const junta=(...g)=>mergeGeometries(g.map(q=>q.index?q.toNonIndexed():q)),pint=(g,c)=>{const n=g.attributes.position.count,a=new Float32Array(n*3),q=new T.Color(c);for(let i=0;i<n;i++)a.set([q.r,q.g,q.b],i*3);g.setAttribute('color',new T.BufferAttribute(a,3));return g};
  const gT=new T.CylinderGeometry(.3,.3,1.3,8).rotateZ(Math.PI/2).translate(0,1.5,-.5),gP=new T.BoxGeometry(1.2,.08,1.9).rotateX(.7).translate(0,.75,.5),gB=new T.BoxGeometry(4.6,2.5,3.4).translate(0,1.25,0);
  // balcon: losa, baranda y sombra; aire acondicionado
  const sin=(g,...q)=>{const n=g.toNonIndexed(),o=new T.BufferGeometry();for(const k of['position','normal','uv']){const a=n.attributes[k],t=a.itemSize,v=[];for(let c=0;c<6;c++)if(!q.includes(c))v.push(...a.array.slice(c*6*t,c*6*t+6*t));o.setAttribute(k,new T.Float32BufferAttribute(v,t))}return o}; // caras de la caja: +x -x +y -y +z -z
  const gBa=junta(sin(caja(1,.16,1.25,.02,.62),5),sin(caja(1,.86,.1,.53,1.2),3),sin(caja(.03,.86,1.2,.53,.6,-.485),2,3,4,5),sin(caja(.03,.86,1.2,.53,.6,.485),2,3,4,5)),gAi=junta(pint(caja(.85,.6,.34,0,.2),0xf3f2ee),pint(caja(.5,.46,.02,0,.38,-.1),0x8b9094));
  const mT=M(0xd8d8d4),mP=M(0x1d2c3f,{roughness:.25}),mB=M(0xe9e0cc),mBl=M(0xe6e1d6),mVC=M(0xffffff,{vertexColors:true});
  const inst=(g,m,l,fn,dest,som=true)=>{if(!l.length)return;const x=new T.InstancedMesh(g,m,l.length);l.forEach((v,i)=>{O.position.set(0,0,0);O.rotation.set(0,0,0);O.scale.set(1,1,1);fn(v,i,x);O.updateMatrix();x.setMatrixAt(i,O.matrix)});x.castShadow=som;x.receiveShadow=true;x.computeBoundingSphere();(dest||G).add(x);return x};
  // sin balcones encima de un cartel ni en edificios publicos
  const FR=new Map(),kf=(x,y)=>Math.floor(x/9)+','+Math.floor(y/9),PUB=LU.filter(l=>l.st?.pub);for(const l of LU)if(l.fr){const k=kf(l.fr[0],l.fr[1]);FR.has(k)||FR.set(k,[]);FR.get(k).push(l.fr)}
  const cartelEn=(x,y)=>{for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)if(FR.get(kf(x+i*9,y+j*9))?.some(f=>Math.hypot(f[0]-x,f[1]-y)<4.7))return true;return false};
  let sel=null;const OCU=new Set([...Object.values(EMB).flatMap(e=>e.oculta||[]),...Object.values(PROPIOS)]);
  function armar(c){
    c.mesh?.forEach(m=>{c.g.remove(m);m.geometry.dispose()});for(const g of[c.det,c.bal])g.children.slice().forEach(m=>{g.remove(m);m.dispose()});
    const nv=()=>({p:[],u:[],c:[],n:[],r:[],s:[]}),Wc=nv(),Wa=nv(),F=nv(),boi=[],caj=[],bal=[],air=[];
    for(const e of c.ed){if(OCU.has(e.id))continue;const se=semilla(e.id)%911,es=semilla(e.id)*7%997/997,r=rng(semilla(e.id)),p=e.p,n=p.length,h=e.f*H+.7,casa=e.f<=2,W=casa?Wc:Wa,col=e===sel?AMA:PAL[r()*PAL.length|0],conB=r()<.8&&!PUB.some(l=>Math.abs(l.x-e.cx)<80&&Math.abs(l.y-e.cy)<80&&dentro(p,l.x,l.y,0));
      for(let i=0;i<n;i++){const A=p[i],B=p[(i+1)%n],l=A.distanceTo(B);if(l<.05)continue;const U=l<2.6?.06:Math.max(1,Math.round(l/7)),V=e.f,h1=e.f*H,nx=(B.y-A.y)/l,nz=(B.x-A.x)/l;
        W.p.push(A.x,0,-A.y,B.x,0,-B.y,B.x,h1,-B.y,A.x,0,-A.y,B.x,h1,-B.y,A.x,h1,-A.y,A.x,h1,-A.y,B.x,h1,-B.y,B.x,h,-B.y,A.x,h1,-A.y,B.x,h,-B.y,A.x,h,-A.y);W.u.push(0,0,U,0,U,V,0,0,U,V,0,V);for(let k=0;k<6;k++)W.u.push(.004,.5);for(const k of[.8,.8,1,.8,1,1,1.04,1.04,1.04,1.04,1.04,1.04])W.c.push(col.r*k,col.g*k,col.b*k);for(let k=0;k<12;k++){W.n.push(nx,0,nz);W.s.push(se+i*3,es)}W.r.push(e,e,e,e);
        if(l>5.5&&U>=1){const w=l/U,a=Math.atan2(B.y-A.y,B.x-A.x),en=(t,y,d,s,q)=>{q.push([A.x+(B.x-A.x)*t/l,y,-(A.y+(B.y-A.y)*t/l),a,d,s,col])};for(let q=0;q<U;q++)for(let f=0;f<e.f;f++){if(!casa&&conB&&f&&w>4.5&&!(f===1&&cartelEn(A.x+(B.x-A.x)*(q+.266)/U,A.y+(B.y-A.y)*(q+.266)/U)))en((q+.266)*w,f*H,0,Math.min(3.9,w*.52),bal);if(r()<.3)en((q+(casa?.44:.94))*w,f*H+1.15,0,1,air)}}}
      const teja=casa&&e.ar<280&&n<=8&&r()<.55,rc=teja?TEJA[r()*3|0]:CEM[r()*3|0],ht=h-(teja?0:.55);
      if(teja)for(let i=0;i<n;i++){const A=p[i],B=p[(i+1)%n],k=1.07;F.p.push(e.cx+(A.x-e.cx)*k,h-.15,-(e.cy+(A.y-e.cy)*k),e.cx+(B.x-e.cx)*k,h-.15,-(e.cy+(B.y-e.cy)*k),e.cx,h+2.4,-e.cy);for(let q=0;q<3;q++)F.c.push(rc.r,rc.g,rc.b);F.r.push(e)}
      else{for(const t of T.ShapeUtils.triangulateShape(p,[])){for(const k of t){F.p.push(p[k].x,ht,-p[k].y);F.c.push(rc.r,rc.g,rc.b)}F.r.push(e)}
        if(e.ar>70){const d=p[1].clone().sub(p[0]).normalize(),m=Math.min(9,1+(e.ar/85|0));for(let i=0;i<m;i++){const s=(i-(m-1)/2)*2.6,U=e.cx+d.x*s-d.y*3,V=e.cy+d.y*s+d.x*3;if(dentro(p,U,V,1.3))boi.push([U,ht,-V])}if(e.f>2&&dentro(p,e.cx,e.cy,2.6))caj.push([e.cx,ht,-e.cy,Math.atan2(d.y,d.x)])}}}
    c.mesh=[];const mk=(A,m)=>{if(!A.p.length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(A.p,3));g.setAttribute('color',new T.Float32BufferAttribute(A.c,3));if(A.u.length){g.setAttribute('uv',new T.Float32BufferAttribute(A.u,2));g.setAttribute('normal',new T.Float32BufferAttribute(A.n,3));g.setAttribute('aS',new T.Float32BufferAttribute(A.s,2))}else g.computeVertexNormals();const x=new T.Mesh(g,m);x.castShadow=x.receiveShadow=true;x.userData.r=A.r;c.g.add(x);c.mesh.push(x)};
    mk(Wc,matC);mk(Wa,matA);mk(F,matT);
    const pon=v=>O.position.set(v[0],v[1],v[2]);inst(gT,mT,boi,pon,c.det,false);inst(gP,mP,boi,pon,c.det);inst(gB,mB,caj,v=>{pon(v);O.rotation.y=v[3]},c.det);
    inst(gBa,mBl,bal,(v,i,m)=>{pon(v);O.rotation.y=v[3];O.scale.x=v[5];m.setColorAt(i,tc.copy(v[6]).multiplyScalar(.97))},c.bal);inst(gAi,mVC,air,v=>{pon(v);O.rotation.y=v[3]},c.bal,false);if(c.fija)quieta(c.g)}

  // ---- autos: uno detallado para verlo de cerca y otro simple para lejos
  const gAu=crearAuto(false),gAuD=crearAuto(true);
  const mAu=marca(pulido(M(0xffffff,{vertexColors:true,metalness:.05,gasto:0}))),CA=[0xf2f2ef,0xf2f2ef,0xe6e6e2,0xb9bcbe,0x9b9fa2,0x5b6064,0x23262a,0x16181a,0x7e1f1b,0x23406b,0xc4bba8];
  const autosP=Q=>{for(let i=0;i<Q.estac.length;i+=3){getC(Q.estac[i],Q.estac[i+1]).au.push([Q.estac[i],Q.estac[i+1],Q.estac[i+2]]);estorba(Q.estac[i],Q.estac[i+1],Q.estac[i+2],2.1,.86)}for(const p of Q.puertas)getC(p[0],p[1]).pu.push(p)};
  const fuera=(v,d)=>{const a=v[2];O.position.set(v[0]+Math.sin(a)*d,Y0+.05,-(v[1]-Math.cos(a)*d));O.rotation.y=a};
  const gPu=junta(pint(caja(1.9,2.5,.1,1.25),0xe9e2d3),pint(caja(1.5,2.25,.14,1.14),0x50636d),pint(caja(.06,2.25,.18,1.14),0xe9e2d3),pint(caja(.08,.5,.22,1.1,0,.2),0x2b2e31),pint(caja(2.5,.14,1.2,2.62,.6),0xdcd3c0),pint(caja(2.3,.1,.9,.02,.45),0xcfc6b4),pint(caja(.34,.5,.1,1.5,.03,1.3),0x8b9094));
  const montar=c=>{c.lista=true;armar(c);const r=rng(semilla(c.x+'a'+c.z));c.aS=inst(gAu,mAu,c.au,(v,i,m)=>{O.position.set(v[0],CALZ,-v[1]);O.rotation.y=v[2]+(r()<.5?Math.PI:0);O.scale.setScalar(.92+r()*.12);m.setColorAt(i,tc.set(CA[r()*CA.length|0]))},c.fijo);inst(gPu,mVC,c.pu,v=>fuera(v,.04),c.fijo);alumbra(c);ponLetras(c);quieta(c.fijo);quieta(c.luz)};

  // figura de la categoria sobre cada local
  const mLe=brillo(M(0xffffff,{vertexColors:true}),'diffuseColor.rgb*vec3(.95,.85,.62)');for(const l of LU)if(l.fr)(getC(l.fr[0],l.fr[1]).le??=[]).push([...l.fr,l]);
  function ponLetras(c){const g=c.le&&letreros(c.le,VER+4.05);if(!g)return;const m=new T.Mesh(g,mLe);m.castShadow=true;c.letra=m;c.fijo.add(m)}
  // ---- mobiliario
  // autos detallados: un grupo chico que ocupa el lugar de los estacionados mas cercanos
  const ND=movil?22:44,detA=new T.InstancedMesh(gAuD,mAu,ND);detA.setColorAt(0,tc);detA.frustumCulled=false;detA.castShadow=detA.receiveShadow=true;detA.count=0;G.add(detA);let tapados=[],ultD=[1e9,1e9];const nada=new T.Matrix4().makeScale(0,0,0);
  function cercanos(x,y,on){if(on?Math.hypot(x-ultD[0],y-ultD[1])<5:ultD[0]===1e9)return;ultD=on?[x,y]:[1e9,1e9];const toca=new Set();for(const[c,i,m]of tapados){c.aS.setMatrixAt(i,m);toca.add(c)}tapados=[];const l=[];
    if(on)for(const c of cel.values())if(c.aS&&Math.abs(c.x-x)<CEL/2+60&&Math.abs(c.z+y)<CEL/2+60)c.au.forEach((v,i)=>{const d=Math.hypot(v[0]-x,v[1]-y);if(d<60)l.push([d,c,i])});l.sort((a,b)=>a[0]-b[0]);
    l.slice(0,ND).forEach(([,c,i],k)=>{const m=new T.Matrix4();c.aS.getMatrixAt(i,m);detA.setMatrixAt(k,m);c.aS.getColorAt(i,tc);detA.setColorAt(k,tc);tapados.push([c,i,m]);c.aS.setMatrixAt(i,nada);toca.add(c)});
    detA.count=tapados.length;detA.instanceMatrix.needsUpdate=true;detA.instanceColor.needsUpdate=true;for(const c of toca)c.aS.instanceMatrix.needsUpdate=true}
  const obs=new Map(),OB=20,estorba=(x,y,a,hl,hw)=>{const o=[x,y,Math.cos(a),Math.sin(a),hl,hw],R=Math.hypot(hl,hw);for(let i=Math.floor((x-R)/OB);i<=(x+R)/OB;i++)for(let j=Math.floor((y-R)/OB);j<=(y+R)/OB;j++){const k=i+','+j;obs.has(k)||obs.set(k,[]);obs.get(k).push(o)}};
  const obst=(x,y,R)=>{const v=new Set();for(const i of[-R,R])for(const j of[-R,R])for(const o of obs.get(Math.floor((x+i)/OB)+','+Math.floor((y+j)/OB))||[])v.add(o);for(const o of v){const dx=x-o[0],dy=y-o[1];if(Math.abs(dx*o[2]+dy*o[3])<o[4]+R&&Math.abs(dy*o[2]-dx*o[3])<o[5]+R)return true}return false};
  autosP(D);
  const crema=0xfff0d0,mFar=()=>brillo(M(0xffffff,{vertexColors:true}),'pow(diffuseColor.rgb,vec3(3.))*vec3(3.2,2.3,1.3)'),FO=[]; // FO: cada foco [x,y,alto]
  const gLu=junta(pint(cil(.05,.085,6.1,3.05,7),0xe9eef0),pint(cil(.13,.15,.35,.17,7),0xc9d2d6),pint(caja(1.7,.07,.07,6.08,0,.82),0xe9eef0),pint(caja(.62,.07,.2,6.1,0,1.75),0xdfe6e9),pint(caja(.52,.03,.15,6.05,0,1.75),crema));
  const farosD=Q=>{for(let i=0;i<Q.luces.length;i+=3){const[x,y,a]=Q.luces.slice(i,i+3);getC(x,y).lu.push([x,y,a]);FO.push([x+Math.cos(a)*1.75,y+Math.sin(a)*1.75,6]);estorba(x,y,a,.09,.09)}};farosD(D);
  for(const[x,y]of D.farolas){getC(x,y).lu.push([x,y,0,1]);FO.push([x,y,4.9]);estorba(x,y,0,.12,.12)}
  // charcos de luz en el suelo: colores por vertice que se apagan hacia el borde, sumados a la imagen
  const suma=()=>new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,stencilWrite:true,stencilRef:1,stencilFunc:T.NotEqualStencilFunc}),abanico=(P,K)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(K,3));return g};
  const gCh=(()=>{const P=[],K=[],n=movil?14:20,an=[[0,1],[.28,.74],[.6,.26],[1,0]];for(let i=0;i<n;i++)for(let k=0;k<3;k++){const p=(j,q)=>{const a=(i+j)/n*6.2832;P.push(Math.cos(a)*an[q][0]*9,0,-Math.sin(a)*an[q][0]*9);const c=an[q][1];K.push(c,c,c)};p(0,k);p(0,k+1);p(1,k+1);if(k){p(0,k);p(1,k+1);p(1,k)}}return abanico(P,K)})(),mCh=suma(),mFa=mFar();
  function alumbra(c){const l=c.lu.filter(v=>!v[3]);inst(gLu,mFa,l,v=>{O.position.set(v[0],VER,-v[1]);O.rotation.y=v[2]},c.fijo);const m=inst(gCh,mCh,c.lu,v=>{const k=v[3]?0:1.75;O.position.set(v[0]+Math.cos(v[2])*k,VER+.03,-(v[1]+Math.sin(v[2])*k))},c.luz,false);if(m)m.receiveShadow=false}
  const cv=document.createElement('canvas');cv.width=cv.height=64;{const x=cv.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.12,'rgba(255,255,255,.55)');g.addColorStop(.4,'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)}
  const gHa=new T.BufferGeometry();const gF=new Map(),halos=l=>{gHa.setAttribute('position',new T.Float32BufferAttribute(FO.flatMap(([x,y,h])=>[x,VER+h,-y]),3));gHa.boundingSphere=null;l.forEach(f=>{const k=Math.floor(f[0]/40)+','+Math.floor(f[1]/40);gF.has(k)||gF.set(k,[]);gF.get(k).push(f)})};halos(FO);const mHa=new T.PointsMaterial({size:3.4,map:new T.CanvasTexture(cv),transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false,color:0}),HA=new T.Points(gHa,mHa);HA.visible=false;G.add(HA);
  // pocas luces verdaderas, siempre en los focos mas cercanos a quien camina
  const PL=[...Array(movil?3:6)].map(()=>{const l=new T.PointLight(LUZ,0,30,1.7);l.visible=false;G.add(l);return l});
  function focos(x,y){const c=[];for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const f of gF.get((Math.floor(x/40)+i)+','+(Math.floor(y/40)+j))||[])c.push([Math.hypot(f[0]-x,f[1]-y),f]);c.sort((a,b)=>a[0]-b[0]);const lim=Math.min(40,c[PL.length]?.[0]??40);PL.forEach((l,i)=>{const q=c[i];if(!q){l.intensity=0;return}l.position.set(q[1][0],VER+q[1][2]-.25,-q[1][1]);l.intensity=17*uN.value*Math.max(0,Math.min(1,(lim-q[0])/9))})}
  // ---- arboles y emblematicos. Se arman primero las celdas del centro; el resto, de a poco, con la ciudad ya en pantalla
  const SA=Object.values(EMB).flatMap(e=>e.sinArbol||[]),AB=crearArboles(G,VER-.05,M,movil,(x,y,t)=>SA.some(([a,b,r,palma])=>Math.hypot(x-a,y-b)<r&&!(palma&&t===2))),planta=l=>{for(const[x,y,t,s]of AB.agrega(l))estorba(x,y,0,(t===1?.34:.2)*s,(t===1?.34:.2)*s)};planta(D.arboles);
  const EB=crearEmblemas(G,EMB,M,brillo,VER,Object.fromEntries(Object.entries(PROPIOS).map(([k,id])=>{const e=ED.find(e=>e.id===id);return[k,e&&{p:e.p.map(q=>[q.x,q.y]),h:e.f*H+.7}]})));
  const orden=()=>[...cel.values()].filter(c=>!c.lista).sort((a,b)=>Math.hypot(a.x+60,a.z)-Math.hypot(b.x+60,b.z)),pasos=EB.pasos.map(f=>()=>{const n=EB.OB.length;f();for(const o of EB.OB.slice(n))estorba(...o)});let colaC=orden(),crece=[],entera=false;
  // los barrios que llegan despues del centro
  function agranda(Q){const n=FO.length;pasos.push(...terreno(Q),()=>{edif(Q.edificios);autosP(Q);farosD(Q);halos(FO.slice(n));planta(Q.arboles);zA.push(...zona(Q.arena));zP.push(...zona(Q.verde));colaC=orden()})}
  // arma un poco mas de ciudad; devuelve false cuando ya esta completa
  function arma2(ms,anima){const t=performance.now();let hizo=!entera;do{const f=pasos.shift();if(f){f();hizo=true;continue}const c=colaC.shift();if(c){montar(c);if(anima){c.g.scale.y=.02;crece.push(c)}else{c.fija=true;quieta(c.g)}}const a=AB.sigue();if(!c&&!a)break;hizo=true}while(performance.now()-t<ms);return hizo}
  const empieza=R=>{while(colaC.length&&Math.hypot(colaC[0].x+60,colaC[0].z)<R){const c=colaC.shift();montar(c);c.fija=true;quieta(c.g)}for(let i=0;i<(movil?14:24);i++)AB.sigue()};
  const brota=dt=>{for(const c of crece)c.g.scale.y=Math.min(1,c.g.scale.y+(1.04-c.g.scale.y)*Math.min(1,dt*7));const n=crece.length;crece=crece.filter(c=>{if(c.g.scale.y<1)return true;c.fija=true;quieta(c.g)});return n>0};
  const DT=new T.Group();G.add(DT);const gir=v=>{O.position.set(v[0],VER,-v[1]);O.rotation.y=v[2]};
  inst(junta(pint(cil(.07,.12,5,2.5,8),0xf4f6f4),pint(caja(1.5,.08,.24,5.02),0xf4f6f4),pint(cil(.2,.24,.3,.15,8),0xe0e4e2),pint(caja(.5,.03,.18,4.965,0,-.48),crema),pint(caja(.5,.03,.18,4.965,0,.48),crema)),mFa,D.farolas,gir,DT);for(const b of D.bancas)estorba(b[0],b[1],b[2],.92,.3);for(const b of D.semaforos)estorba(b[0],b[1],0,.1,.1);for(const b of D.paradas)estorba(b[0]+Math.sin(b[2])*.3*-1,b[1]+Math.cos(b[2])*.3,b[2],1.85,.4);
  inst(junta(...[-.2,0,.2].map(z=>caja(1.8,.05,.15,.46,z)),...[.62,.8].map(y=>caja(1.8,.13,.05,y,-.27)),caja(.07,.46,.5,.23,0,-.7),caja(.07,.46,.5,.23,0,.7)),M(0xa06c3c),D.bancas,gir,DT);
  const bar=[];for(const[x,y,a,w]of D.puentes)for(const s of[-1,1]){const o=w/2+(w>3?1.85:.1);bar.push([x-Math.sin(a)*s*o,y+Math.cos(a)*s*o,a])}
  inst(junta(caja(10,.1,.14,1.05),caja(10,.06,.06,.6),...[-5,-3,-1,1,3,5].map(U=>caja(.14,1.1,.14,.55,0,U))),M(0xf3ecdc),bar,gir,DT);
  // baranda del canal (fotos): blanca con dibujo de olas en el bulevar, azul cerca del mar. Se corta en los puentes
  const bl=[],az=[];for(const[f,a]of D.canal)if(f)for(let i=0;i<a.length-2;i+=2){const l=Math.hypot(a[i+2]-a[i],a[i+3]-a[i+1]),n=Math.round(l/2.4),t=Math.atan2(a[i+3]-a[i+1],a[i+2]-a[i]);for(let k=0;k<n;k++){const u=(k+.5)/n,x=a[i]+(a[i+2]-a[i])*u,y=a[i+1]+(a[i+3]-a[i+1])*u;if(x>425||D.puentes.some(p=>Math.hypot(p[0]-x,p[1]-y)<p[3]/2+2.6))continue;for(const s of[-1,1])(x<-262?az:bl).push([x-Math.sin(t)*s*4,y+Math.cos(t)*s*4,t,l/n/2.4])}}
  const gB1=junta(caja(2.42,.09,.12,1.02),caja(.1,1.02,.1,.51,0,-1.2)),gB2=new T.PlaneGeometry(2.4,.86).translate(0,.52,0),pB=v=>{gir(v);O.scale.x=v[3]},mReja=M(0xffffff,{map:X.reja(true),alphaTest:.4,side:T.DoubleSide}),mReA=M(0xffffff,{map:X.reja(false),alphaTest:.4,side:T.DoubleSide});inst(gB1,M(0xffffff),bl,pB,DT,false);inst(gB2,mReja,bl,pB,DT,false);inst(gB1,M(0x2459b5),az,pB,DT,false);inst(gB2,mReA,az,pB,DT,false);
  inst(junta(pint(cil(.06,.08,3.4,1.7,8),0x2c3338),pint(caja(.32,.95,.28,3.2),0x22272b),...[[3.5,0xd8392b],[3.2,0x6b5418],[2.9,0x1f5c38]].map(([y,c])=>pint(caja(.2,.2,.04,y,.15),c))),mVC,D.semaforos,gir,DT);
  inst(junta(pint(caja(3.6,.1,1.5,2.5),0x2f7f4f),pint(caja(3.6,1.9,.05,1.3,-.7),0x9fb9c2),pint(caja(3,.08,.4,.48,-.4),0xa06c3c),...[-1.75,1.75].map(U=>pint(caja(.08,2.5,.08,1.25,-.68,U),0x2f7f4f)),pint(caja(.9,1.5,.08,1.4,.1,2.2),0xf6c945)),mVC,D.paradas,gir,DT);
  // ---- comercios sobre la fachada real
  const vid=LU.filter(l=>l.fr&&l.c!=='sitio:muni'&&l.n!=='Madison Hotel Nahariya').map(l=>[l.fr[0],l.fr[1],l.fr[2],l]),pinta=(v,i,m)=>{fuera(v,.16);m.setColorAt(i,tc.set(v[3].color))};
  const gv=new T.BoxGeometry(4.9,2.6,.14).translate(0,1.32,0);for(const com of[true,false])inst(gv,brillo(M(0xffffff,{map:X.vidriera(com),roughness:.3,envMapIntensity:.9}),'diffuseColor.rgb*vec3(2.5,1.95,1.25)'),vid.filter(v=>v[3].g!=='gobierno'&&(v[3].g==='comer')===com),v=>fuera(v,.08),DT,false);
  inst(caja(5.1,.72,.2,3.12),brillo(M(0xffffff),'diffuseColor.rgb*.75'),vid,pinta,DT);
  const mSp=suma(),SP=inst(abanico([-2.3,0,.1,2.3,0,.1,3.6,0,4.6,-2.3,0,.1,3.6,0,4.6,-3.6,0,4.6],[1,1,1,1,1,1,0,0,0,1,1,1,0,0,0,0,0,0]),mSp,vid,v=>{fuera(v,.1);O.position.y=VER+.035},G,false);
  const tol=vid.filter(v=>'comer compras belleza'.includes(v[3].g)&&rng(semilla(v[3].n))()<.7),tg=new T.BoxGeometry(5,.05,1.35);tg.rotateX(.3).translate(0,2.44,.75);
  const ft=document.createElement('canvas');ft.width=128;ft.height=4;const fx=ft.getContext('2d');for(let i=0;i<16;i++){fx.fillStyle=i%2?'#fff':'#cfcfcf';fx.fillRect(i*8,0,8,4)}const ftx=new T.CanvasTexture(ft);ftx.colorSpace=T.SRGBColorSpace;inst(tg,M(0xffffff,{map:ftx,side:T.DoubleSide}),tol,pinta,DT);
  // mesas en la vereda para los lugares de comida
  const mes=vid.filter(v=>v[3].g==='comer').flatMap(v=>[-1.2,1.2].map(o=>[v[0]+Math.cos(v[2])*o+Math.sin(v[2])*2.1,v[1]+Math.sin(v[2])*o-Math.cos(v[2])*2.1,v[2]]));
  const silla=x=>[pint(caja(.42,.05,.42,.45,0,x),0x3b4a52),pint(caja(.05,.45,.42,.68,0,x+Math.sign(x)*.2),0x3b4a52),pint(caja(.05,.45,.36,.22,0,x),0x3b4a52)];
  inst(junta(pint(cil(.38,.38,.04,.74,14),0xf5f1e6),pint(cil(.03,.03,.74,.37),0x3b4a52),pint(cil(.22,.22,.03,.02,10),0x3b4a52),...silla(.75),...silla(-.75)),mVC,mes,gir,DT);for(const m of mes)estorba(m[0],m[1],m[2],.98,.36);
  // carteles con nombre, dibujados solo para los comercios cercanos
  const gCa=new T.PlaneGeometry(4.95,.66),mCar=new Map(),LC=new T.Group();G.add(LC);
  function carteles(pos,n){const c=vid.map(v=>[Math.hypot(v[0]-pos.x,v[1]+pos.z),v]).filter(c=>c[0]<110).sort((a,b)=>a[0]-b[0]).slice(0,n),q=new Set(c.map(c=>c[1]));for(const[v,m]of mCar)if(!q.has(v)){LC.remove(m);m.material.map.dispose();m.material.dispose();mCar.delete(v)}
    let nuevos=0;for(const v of q)if(!mCar.has(v)&&nuevos++<4){const m=new T.Mesh(gCa,brillo(M(0xffffff,{map:X.cartel(v[3].n,v[3].color),roughness:.6}),'diffuseColor.rgb*.95'));fuera(v,.275);m.position.copy(O.position);m.position.y+=3.12;m.rotation.y=v[2];m.userData.l=v[3];LC.add(m);mCar.set(v,m)}}

  // ---- transito: respeta el sentido real, sigue de una calle a otra y frena ante personas y otros autos
  const ruta=(w,a,sen=0)=>{const p=pares(a),l=[0];for(let i=1;i<p.length;i++)l.push(l[i-1]+p[i].distanceTo(p[i-1]));return{w,p,l,sen,t:l.at(-1),mx:p[p.length>>1].x,my:p[p.length>>1].y}};
  const TR=D.calles.filter(r=>r[0]>=5).map(([w,a,,sen])=>ruta(w,a,sen)),rutas=TR.filter(r=>r.w>=6.5&&r.t>30),r=rng(5),peso=[];rutas.forEach(q=>{for(let i=0;i<Math.ceil(q.t*(q.w>=8?2:1)/150);i++)peso.push(q)});
  const nodo=new Map(),kn=p=>p.x.toFixed(1)+','+p.y.toFixed(1);TR.forEach(q=>q.p.forEach((p,i)=>{const k=kn(p);nodo.has(k)||nodo.set(k,[]);nodo.get(k).push([q,q.l[i]])}));
  const sigue=(o,min,libreSen)=>{const q=o.q,op=[];for(const[n,s]of nodo.get(kn(o.d>0?q.p.at(-1):q.p[0]))||[])if(n!==q&&n.w>=min&&n.t>4){if(s<n.t-3&&(libreSen||n.sen>=0))op.push([n,s,1]);if(s>3&&(libreSen||n.sen<=0))op.push([n,s,-1])}if(!op.length)return false;[o.q,o.s,o.d]=op[r()*op.length|0];return true};
  const en=(q,s)=>{let i=1;while(i<q.l.length-1&&q.l[i]<s)i++;const A=q.p[i-1],B=q.p[i],f=(s-q.l[i-1])/(q.l[i]-q.l[i-1]||1);return[A.x+(B.x-A.x)*f,A.y+(B.y-A.y)*f,Math.atan2(B.y-A.y,B.x-A.x)]};
  const giroA=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;
  const carril=c=>{const w=c.q.w,z=w===6.5?-.95:0;return z+(c.q.sen?(w>=10?w/4*c.l:w===8?1.05*c.l:0):-(w>=10?w/4:1.1)*c.d)}; // positivo: a la izquierda
  const NA=movil?110:240,LOC=movil?20:32,AU=[...Array(NA)].map((_,i)=>({i,v:6+r()*4.5,u:6,l:r()<.5?1:-1,x:null,ps:0,ig:0})),im=new T.InstancedMesh(gAu,mAu,NA);
  const nace=(c,F)=>{for(let k=0;k<(F?14:1);k++){c.q=F?F.cerca[r()*F.cerca.length|0]:peso[r()*peso.length|0];c.s=r()*c.q.t;c.d=c.q.sen||(r()<.5?1:-1);c.x=null;c.u=c.v;if(!F)return;const[x,y]=en(c.q,c.s),d=Math.hypot(x-F.x,y-F.y);if(d<290&&d>(F.ini?16:110))return}};AU.forEach(c=>nace(c));
  AU.forEach((_,i)=>im.setColorAt(i,tc.set(CA[r()*CA.length|0])));im.frustumCulled=false;im.castShadow=im.receiveShadow=true;G.add(im);
  const mLf=suma(),gLf=(()=>{const P=[],K=[],q=(a,b,c,d,ka,kb,kc,kd)=>{P.push(...a,...b,...c,...a,...c,...d);K.push(...ka,...kb,...kc,...ka,...kc,...kd)},N0=[0,0,0],B=[.62,.55,.42],B2=[.2,.18,.14];
    for(const s of[-1,1]){q([2.2,.05,0],[2.2,.05,.55*s],[6,.05,1*s],[6,.05,0],B,B,B2,B2);q([2.2,.05,.55*s],[2.2,.05,1.1*s],[6,.05,2.4*s],[6,.05,1*s],B,N0,N0,B2);q([6,.05,0],[6,.05,1*s],[15,.05,2*s],[15,.05,0],B2,B2,N0,N0);q([6,.05,1*s],[6,.05,2.4*s],[15,.05,4*s],[15,.05,2*s],B2,N0,N0,N0)}
    for(const z of[-.62,.62]){const F=[1.6,1.5,1.2],Z=[1.5,.12,.06];q([2.14,.58,z+.2],[2.14,.58,z-.2],[2.14,.74,z-.2],[2.14,.74,z+.2],F,F,F,F);q([-2.11,.68,z-.16],[-2.11,.68,z+.16],[-2.11,.84,z+.16],[-2.11,.84,z-.16],Z,Z,Z,Z)}return abanico(P,K)})(),lf=new T.InstancedMesh(gLf,mLf,NA),NM=movil?12:22,imD=new T.InstancedMesh(gAuD,mAu,NM);imD.setColorAt(0,tc);imD.frustumCulled=false;imD.castShadow=imD.receiveShadow=true;G.add(imD);lf.frustumCulled=false;lf.visible=false;G.add(lf);
  const tren=new T.InstancedMesh(junta(pint(caja(21,3.6,2.9,2.65),0xffffff),pint(caja(18.6,.75,2.94,1.95),0x2a3840),pint(caja(18.6,.75,2.94,3.45),0x2a3840),pint(caja(20.6,.2,2.5,4.5),0xb9c0c4),pint(caja(20,.8,2.3,.6),0x33383c)),mAu,30);for(let i=0;i<30;i++)tren.setColorAt(i,tc.set(i%5===4?0xf2f3f4:0xe0362b));tren.count=0;tren.frustumCulled=false;tren.castShadow=true;G.add(tren);let reales=[];
  // los trenes los pone vida.js: posicion real, u horario rotulado
  const vagones=l=>{const n=Math.min(30,l.length);for(let i=0;i<n;i++){const[x,y,a]=l[i];O.scale.set(1,1,1);O.position.set(x,.8,-y);O.rotation.set(0,a,0);O.updateMatrix();tren.setMatrixAt(i,O.matrix)}tren.count=n;tren.instanceMatrix.needsUpdate=true;tren.boundingSphere=null};
  let cercaA=99,espera=0,bocina=false,AC=[];
  function autos(dt,px,py,pie,F){cercaA=99;AC=[];let nd=0;for(const c of AU){if(F&&c.i<LOC&&(c.x===null||Math.hypot(c.x-px,c.y-py)>320))nace(c,F);if(c.x!==null&&Math.hypot(c.x-px,c.y-py)<150)AC.push(c)}
    // los autos de adorno frenan detras de los buses reales
    for(const b of reales)if(Math.hypot(b.x-px,b.y-py)<150)for(const k of[-3.4,3.4])AC.push({...b,x:b.x+Math.cos(b.a)*k,y:b.y+Math.sin(b.a)*k});
    let frena=false;for(const c of AU){let ob=c.v;if(c.x!==null&&AC.includes(c)){const ca=Math.cos(c.a),sa=Math.sin(c.a);
        if(pie){const dx=px-c.x,dy=py-c.y,f=dx*ca+dy*sa,l=Math.abs(dy*ca-dx*sa);cercaA=Math.min(cercaA,Math.hypot(dx,dy));if(f>0&&f<5+c.u*1.3&&l<1.45){ob=f<4.6?0:Math.min(ob,(f-4)*.9);if(f<7)frena=true}}
        c.ig-=dt;if(c.ig<=0)for(const o of AC){if(o===c)continue;const dx=o.x-c.x,dy=o.y-c.y,f=dx*ca+dy*sa,l=Math.abs(dy*ca-dx*sa);if(f>0&&f<6+c.u&&l<1.7){const mismo=Math.cos(o.a-c.a)>.5;if(mismo||o.i<c.i&&Math.cos(o.a-c.a)>-.6)ob=Math.min(ob,Math.max(0,(f-5.4)*1.1))}}
        c.ps=c.u<.3&&ob<.3?c.ps+dt:0;if(c.ps>7){c.ps=0;c.ig=3}}
      c.u+=Math.max(-9*dt,Math.min(2.6*dt,ob-c.u));c.u=Math.max(0,c.u);c.s+=c.u*dt*c.d;
      if((c.s<=0&&c.d<0)||(c.s>=c.q.t&&c.d>0)){if(!sigue(c,6.5))nace(c,F&&c.i<LOC?F:null)}
      const[x,y,a0]=en(c.q,c.s),o=carril(c),X1=x-Math.sin(a0)*o,Y1=y+Math.cos(a0)*o,a=a0+(c.d<0?Math.PI:0);if(c.x===null||Math.hypot(X1-c.x,Y1-c.y)>25){c.x=X1;c.y=Y1;c.a=a}else{const k=1-Math.exp(-dt*4.5);c.x+=(X1-c.x)*k;c.y+=(Y1-c.y)*k;c.a=giroA(c.a,a,1-Math.exp(-dt*(1.2+c.u*.5)))}
      O.scale.set(1,1,1);O.position.set(c.x,CALZ,-c.y);O.rotation.set(0,c.a,0);O.updateMatrix();lf.setMatrixAt(c.i,O.matrix);if(pie&&nd<NM&&Math.hypot(c.x-px,c.y-py)<48){im.getColorAt(c.i,tc);imD.setColorAt(nd,tc);imD.setMatrixAt(nd++,O.matrix);im.setMatrixAt(c.i,nada)}else im.setMatrixAt(c.i,O.matrix)}imD.count=nd;if(nd){imD.instanceMatrix.needsUpdate=true;imD.instanceColor.needsUpdate=true}im.instanceMatrix.needsUpdate=lf.instanceMatrix.needsUpdate=true;
    espera=frena?espera+dt:0;if(espera>3.2){espera=-5;bocina=true}}
  // ---- personas: caminan por la vereda, esquivan y se detienen; otras estan sentadas en mesas y bancos
  let NP=movil?40:78;const NS=movil?20:42,GE=crearGente(G,NP+NS,M),asi=[],rs=rng(31);
  for(const m of mes)for(const s of[-1,1])if(rs()<.42)asi.push([m[0]+Math.cos(m[2])*.75*s,m[1]+Math.sin(m[2])*.75*s,m[2]-s*Math.PI/2]);for(const b of D.bancas)for(const s of[-.45,.45])if(rs()<.34)asi.push([b[0]+Math.cos(b[2])*s,b[1]+Math.sin(b[2])*s,b[2]]);
  const PE=[...Array(NP)].map((_,i)=>{GE.viste(i,r);return{q:null,s:0,v:.95+r()*.6,d:1,l:1,f:r()*6,h:r()<.08?.68+r()*.12:.93+r()*.13,x:0,y:0,g:0,A:0,ev:0}});for(let i=0;i<NS;i++)GE.viste(NP+i,r);
  let foco={x:1e9,y:1e9},cerc=[],visto=false;
  const vereda=(o,s,ev)=>{const[x,y,a]=en(o.q,Math.max(0,Math.min(o.q.t,s))),k=(o.q.w/2+.55+ev)*o.l;return[x-Math.sin(a)*k,y+Math.cos(a)*k,a]};
  function gente(dt,px,py,pie,ver){GE.im.visible=ver;visto=ver;if(!ver)return;const ini=foco.x===1e9;
    if(Math.hypot(px-foco.x,py-foco.y)>30){foco={x:px,y:py};cerc=TR.filter(q=>q.t>18&&q.w<13&&q.p.some(p=>Math.hypot(p.x-px,p.y-py)<130));const c=asi.map(a=>[Math.hypot(a[0]-px,a[1]-py),a]).filter(a=>a[0]<140).sort((a,b)=>a[0]-b[0]);for(let i=0;i<NS;i++){const a=c[i]?.[1];a?GE.pon(NP+i,a[0],VER,-a[1],a[2],.97,0,0,1):GE.saca(NP+i)}}
    PE.forEach((o,i)=>{if(i>=NP)return GE.saca(i);
      if(!o.q||Math.hypot(o.x-px,o.y-py)>150){o.q=null;if(cerc.length)for(let k=0;k<6;k++){const q=cerc[r()*cerc.length|0];o.q=q;o.s=r()*q.t;o.d=r()<.5?1:-1;o.l=r()<.5?1:-1;[o.x,o.y,o.g]=vereda(o,o.s,0);const d=Math.hypot(o.x-px,o.y-py);if(d<140&&(ini?d>3:d>40))break;o.q=null}if(!o.q)return GE.saca(i)}
      // esquivar postes y bancos del camino, y a quien camina
      const b=vereda(o,o.s+o.d*1.3,0);let ev=obst(b[0],b[1],.28)?.95:0,para=false;if(pie){const dx=px-o.x,dy=py-o.y,d=Math.hypot(dx,dy),fx=Math.sin(o.g),fy=-Math.cos(o.g),f=dx*fx+dy*fy;if(d<2.6&&f>-.2){const a=b[2],lat=(-Math.sin(a)*dx+Math.cos(a)*dy)*o.l;ev=lat>0?-.4:1.15;if(d<.85&&f>.25)para=true}}
      o.ev+=(ev-o.ev)*Math.min(1,dt*3);const m=vereda(o,o.s,o.ev);let dx=m[0]-o.x,dy=m[1]-o.y,d=Math.hypot(dx,dy);if(d<1.4)o.s+=o.v*dt*o.d*(para?0:1);if(d>9){o.x=m[0];o.y=m[1];d=0}
      if(o.s<0||o.s>o.q.t){if(r()<.25||!sigue(o,5,true)){o.d*=-1;o.l*=-1;o.s=Math.max(0,Math.min(o.q.t,o.s))}}
      const paso=para?0:Math.min(d,o.v*dt*(d>.35?1.5:1));if(d>.02&&paso>0){o.x+=dx/d*paso;o.y+=dy/d*paso}
      if(d>.08)o.g=giroA(o.g,Math.atan2(dx,-dy),Math.min(1,dt*6));const vel=dt?paso/dt:0;o.A+=(Math.min(1,vel/.9)-o.A)*Math.min(1,dt*8);o.f+=paso*4/o.h;
      choca(o.x,o.y,.15)?GE.saca(i):GE.pon(i,o.x,VER,-o.y,o.g,o.h,o.f,o.A,0)});GE.listo()}
  let Fz=null;
  function mover(dt,pos,ver,pie){const px=pos.x,py=-pos.z;if(pie){const ini=!Fz;if(ini||Math.hypot(px-Fz.x0,py-Fz.y0)>60)Fz={x0:px,y0:py,cerca:rutas.filter(q=>q.p.some(p=>Math.hypot(p.x-px,p.y-py)<300))};Fz.x=px;Fz.y=py;Fz.ini=ini;if(ini)AU.forEach(c=>{if(c.i<LOC)c.x=null})}else Fz=null;
    const F=Fz&&Fz.cerca.length?Fz:null;autos(dt,px,py,pie,F);cercanos(px,py,pie);mCh.color.set(LUZ).multiplyScalar((pie?.1:.24)*uN.value);if(Fz)Fz.ini=false;
    gente(dt,px,py,pie,ver);if(uN.value>.05&&ver)focos(px,py)}
  // quien camina no atraviesa personas ni autos en marcha, pero siempre puede alejarse
  const persona=(x,y,ox,oy)=>{if(visto)for(let i=0;i<NP;i++){const o=PE[i];if(!o.q)continue;const d=Math.hypot(o.x-x,o.y-y);if(d<.52&&d<Math.hypot(o.x-ox,o.y-oy))return true}for(const c of AC){if(c.x===null)continue;const dx=x-c.x,dy=y-c.y,ca=Math.cos(c.a),sa=Math.sin(c.a);if(Math.abs(dx*ca+dy*sa)<2.4&&Math.abs(dy*ca-dx*sa)<1.15&&Math.hypot(dx,dy)<Math.hypot(ox-c.x,oy-c.y))return true}return false};
  function noche(n,v){uN.value=n;uV.value=v;const on=n>.05;mSp.color.set(0xffd9a0).multiplyScalar(.3*n);mHa.color.set(0xffc27a).multiplyScalar(.8*n);mLf.color.setScalar(n);HA.visible=lf.visible=on;if(SP)SP.visible=on;PL.forEach(l=>{l.visible=on;if(!on)l.intensity=0});brilla=on}let brilla=false;

  // ---- choques al caminar: edificios, canal y mar
  const segD=(x,y,ax,ay,bx,by)=>{const dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-ax-dx*t,y-ay-dy*t)};
  const marP=D.mar.map(pares),dLin=(l,x,y)=>{let b=1e9;for(const a of l)for(let i=0;i<a.length-2;i+=2)b=Math.min(b,segD(x,y,a[i],a[i+1],a[i+2],a[i+3]));return b},canalG=D.canal.filter(c=>c[0]).map(c=>c[1]);
  const zona=l=>l.map(an=>{const p=pares(an[0]),xs=p.map(q=>q.x),ys=p.map(q=>q.y);return[p,Math.min(...xs),Math.max(...xs),Math.min(...ys),Math.max(...ys)]}),zA=zona(D.arena),zP=zona(D.verde),hay=(z,x,y)=>z.some(([p,a,b,c,d])=>x>a&&x<b&&y>c&&y<d&&enP(p,x,y));
  function choca(x,y,R){const v=new Set();for(const i of[-R,R])for(const j of[-R,R])(grid.get(Math.floor((x+i)/GR)+','+Math.floor((y+j)/GR))||[]).forEach(e=>v.add(e));
    for(const e of v){if(enP(e.p,x,y))return true;for(let i=0;i<e.p.length;i++){const A=e.p[i],B=e.p[(i+1)%e.p.length];if(segD(x,y,A.x,A.y,B.x,B.y)<R)return true}}return false}
  function aguaEn(x,y,R){for(const[f,a]of D.canal){const lim=(f?3.8:2.65)+R;for(let i=0;i<a.length-2;i+=2)if(segD(x,y,a[i],a[i+1],a[i+2],a[i+3])<lim){for(const[px,py,an,w]of D.puentes){const dx=x-px,dy=y-py,u=dx*Math.cos(an)+dy*Math.sin(an),t=-dx*Math.sin(an)+dy*Math.cos(an);if(Math.abs(u)<9&&Math.abs(t)<w/2+(w>3?1.6:.2))return false}return true}}return marP.some(p=>enP(p,x,y))}
  const cal=D.calles.map(([w,a,n])=>({w,a,n}));
  // que calle toco alguien: la de nombre mas cercana dentro de la tolerancia (tol, en metros) y otra distinta que pase cerca
  // los empalmes y rotondas sin nombre toman el de la avenida que tocan
  function queCalle(x,y,tol){const m=new Map();let sin=1e9,wS=0;for(const c of cal){let d=1e9;for(let i=0;i<c.a.length-2;i+=2)d=Math.min(d,segD(x,y,c.a[i],c.a[i+1],c.a[i+2],c.a[i+3]));d-=c.w/2;if(c.n<0){if(d<sin){sin=d;wS=c.w}}else if(d<(m.get(c.n)??250))m.set(c.n,d)}
    const l=[...m].sort((a,b)=>a[1]-b[1]),junto=wS>=8?25:3,si=l[0]&&(l[0][1]<=tol||wS>=8&&sin<=tol)&&l[0][1]<=Math.max(sin,0)+junto;if(!si&&sin>tol)return null;const o=l[si?1:0];return{n:si?D.rotulos[l[0][0]]:null,cerca:o&&o[1]<(si?120:250)?D.rotulos[o[0]]:null}}
  function calle(x,y){let b=null,bd=1e9;for(const c of cal)for(let i=0;i<c.a.length-2;i+=2){const d=segD(x,y,c.a[i],c.a[i+1],c.a[i+2],c.a[i+3]);if(d<bd){bd=d;b=[c,i]}}const[c,i]=b;return{d:bd,n:c.n>=0?D.rotulos[c.n]:null,w:c.w,a:Math.atan2(c.a[i+3]-c.a[i+1],c.a[i+2]-c.a[i]),seg:c.a.slice(i,i+4)}}
  // ---- detalle segun distancia
  function detalle(pos,k){const niebla=S.fog?.far??1e9;for(const c of cel.values()){const d=Math.hypot(Math.max(0,Math.abs(c.x-pos.x)-CEL/2),Math.max(0,Math.abs(c.z-pos.z)-CEL/2),pos.y);c.g.visible=d<niebla;c.det.visible=d<(pos.y<40?90:800)*k;c.bal.visible=d<(pos.y<30?95:200)*k;c.fijo.visible=d<(pos.y<30?230:280)*k;c.luz.visible=brilla&&d<1100*k;if(c.letra)c.letra.visible=pos.y>25}DT.visible=pos.y<900;AB.detalle(pos,k,niebla)}
  return{ED,mar,EB,sigue:arma2,empieza,brota,agranda,set entera(v){entera=v},tren,vagones,set reales(l){reales=l},mover,detalle,carteles,calle,queCalle,LC,VER,CALZ,noche,persona,async preparaNoche(R,cam){const v=[...PL,HA,lf,SP].filter(Boolean),a=v.map(o=>o.visible),b=[...cel.values()].map(c=>c.luz.visible);v.forEach(o=>o.visible=true);cel.forEach(c=>c.luz.visible=true);const pr=R.compileAsync(S,cam);v.forEach((o,i)=>o.visible=a[i]);[...cel.values()].forEach((c,i)=>c.luz.visible=b[i]);await pr},libre:(x,y,R)=>!choca(x,y,R)&&!aguaEn(x,y,R)&&!obst(x,y,R*.7),
    ambiente:(x,y)=>({mar:dLin(D.costa,x,y),canal:dLin(canalG,x,y)}),suelo:(x,y)=>hay(zA,x,y)?'arena':hay(zP,x,y)?'pasto':'',get autoCerca(){return cercaA},get bocina(){const b=bocina;bocina=false;return b},ligero(){NP=NP>>1},prueba:{AU,PE,obst,TR,get NP(){return NP}},
    elegir(e){const a=sel;sel=e;if(a&&(!e||a.c!==e.c))armar(a.c);if(e)armar(e.c)},
    altura(e,f){e.f=f;e.src=2;armar(e.c)},
    tocar(ray){const m=[];for(const c of cel.values())if(c.mesh)m.push(...c.mesh);const h=ray.intersectObjects(m,false)[0];return h&&{e:h.object.userData.r[h.faceIndex],x:h.point.x,y:-h.point.z,z:h.point.y,pared:h.face.normal.y<.5,d:h.distance}},
    // edificio que contiene el punto, o el mas cercano a menos de m metros
    edificioEn(x,y,m){let b=null,d=m;const v=new Set();for(const i of[-m,m])for(const j of[-m,m])for(const e of grid.get(Math.floor((x+i)/GR)+','+Math.floor((y+j)/GR))||[])v.add(e);for(const e of v){e.ra??=Math.max(...e.p.map(q=>Math.hypot(q.x-e.cx,q.y-e.cy)));if(Math.hypot(e.cx-x,e.cy-y)>e.ra+d)continue;if(enP(e.p,x,y))return e;for(let i=0,j=e.p.length-1;i<e.p.length;j=i++){const a=e.p[i],c=e.p[j],s=segD(x,y,a.x,a.y,c.x,c.y);if(s<d){d=s;b=e}}}return b},
    techo(x,y){let b=0;for(const e of cel.get(ck(x,y))?.ed||[])if(Math.hypot(e.cx-x,e.cy-y)<25)b=Math.max(b,e.f*H);return b}}}
