// Luz del dia, atardecer y noche: cielo con nubes, sol o luna, estrellas, niebla y reflejos
import * as T from 'three';
const c=(h,k=1)=>new T.Color(h).multiplyScalar(k),v=(x,y,z)=>new T.Vector3(x,y,z).normalize();
// lo que otros materiales necesitan saber del cielo, para reflejarlo sin buscarlo en una imagen
export const CIELO={uA:{value:c(0)},uH:{value:c(0)},uG:{value:c(0)},uS:{value:v(0,1,0)},uSo:{value:c(0)},uT:{value:0}};
export const CIELO_GL='uniform vec3 uA,uH,uG,uS,uSo;vec3 cielo(vec3 r){float y=max(r.y,0.);return mix(uH,uA,1.-exp(-y*3.4))+uG*pow(max(dot(r,uS),0.),5.)*.45*exp(-y*2.6);}';
// noche: cuanto brillan ventanas, carteles y faroles. vent: fraccion de ventanas encendidas
export const MODOS={
  dia:{alto:c(0x2f6fb8,.85),hor:c(0xb9cfdd,.95),halo:c(0xffe9c4,.7),disco:c(0xffffff,14),nube:c(0xffffff,1.25),nubes:.8,dir:v(-.6,.62,.5),sol:c(0xffecd2),fs:5.2,cie:c(0xc4dcff),sue:c(0x9a8a6c),fh:.35,amb:0,exp:.98,noche:0,vent:0,est:0,cil:.95,ref:0},
  atardecer:{alto:c(0x3f5f9c),hor:c(0xd9b09c,.92),halo:c(0xff8240,.95),disco:c(0xffdf9e,16),nube:c(0xff9a78),nubes:.85,dir:v(-.94,.2,.3),sol:c(0xffb27c),fs:4.1,cie:c(0xb4c2ea),sue:c(0x6a6058),fh:.6,amb:0,exp:.95,noche:.5,vent:.24,est:.12,cil:1,ref:1},
  noche:{alto:c(0x050b1e),hor:c(0x1f2c4c),halo:c(0x8fa8d8,.16),disco:c(0xf3f1e2,1.5),nube:c(0x2d3a5c),nubes:.45,dir:v(-.45,.6,.66),sol:c(0x9db6ee),fs:.5,cie:c(0x6f8cd0),sue:c(0x414866),fh:.95,amb:0,exp:1,noche:1,vent:.46,est:1,cil:1,ref:2}};
// luz automatica: mezcla los tres ambientes segun la altura real del sol y pone el sol en su direccion verdadera
export function segunSol({alto,az}){const D=MODOS.dia,A=MODOS.atardecer,N=MODOS.noche;if(alto<=-7)return N;const[a,b,e]=alto>=14?[D,D,0]:alto>3?[A,D,(alto-3)/11]:alto>-1?[A,A,0]:[A,N,(-1-alto)/7],o={ref:1};
  for(const k in a)if(a[k].isColor)o[k]=a[k].clone().lerp(b[k],e);else if(typeof a[k]==='number'&&k!=='ref')o[k]=a[k]+(b[k]-a[k])*e;const g=Math.PI/180,y=Math.max(.17,Math.sin(alto*g)),q=Math.sqrt(1-y*y);o.dir=new T.Vector3(Math.sin(az*g)*q,y,-Math.cos(az*g)*q);return o}
const VS=`varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const FS=`uniform vec3 uA,uH,uG,uN,uD,uS;uniform float uC,uT,uR;varying vec3 vD;
float h2(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.35);return fract(p.x*p.y);}
float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 d=normalize(vD);float y=max(d.y,0.),g=max(dot(d,uS),0.);
 vec3 c=mix(uH,uA,1.-exp(-y*3.4));
 c+=uG*(pow(g,5.)*.45*exp(-y*2.6)+pow(g,90.)*.5);
 if(d.y>.015){vec2 p=d.xz/(d.y+.16)*1.15+vec2(uT*.006,uT*.002);float n=ru(p)*.52+ru(p*2.3+7.)*.28+ru(p*5.1+3.)*.14+ru(p*11.)*.06;float a=smoothstep(.5,.8,n)*smoothstep(.015,.22,d.y)*uC;c=mix(c,uN+uG*pow(g,4.)*.5,a);}
 c+=uD*smoothstep(uR,uR+.00006,dot(d,uS));
 c+=(h2(gl_FragCoord.xy)-.5)/255.;
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
export function crearLuz(S,R,cam,movil,C,posSol,alta){const de_=m=>m==='auto'?segunSol(posSol()):MODOS[m];let altoA=99;
  const u={...CIELO,uN:{value:c(0)},uD:{value:c(0)},uC:{value:0},uR:{value:.99985}};
  const cielo=new T.Mesh(new T.SphereGeometry(12000,32,24),new T.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:FS,side:T.BackSide,fog:false,depthWrite:false}));cielo.renderOrder=3; /* al final: solo se pinta lo que no tapa la ciudad */cielo.frustumCulled=false;cielo.onBeforeRender=()=>{cielo.position.copy(cam.position);cielo.updateMatrixWorld()};S.add(cielo);
  // estrellas
  const n=movil?700:1300,P=new Float32Array(n*3),K=new Float32Array(n*3);let s=77;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let i=0;i<n;i++){const a=r()*6.2832,y=.03+r()*.97,q=Math.sqrt(1-y*y);P.set([Math.cos(a)*q*11000,y*11000,Math.sin(a)*q*11000],i*3);const b=.25+r()**3*.95;K.set([b,b*(.92+r()*.08),b*(.88+r()*.2)],i*3)}
  const ge=new T.BufferGeometry();ge.setAttribute('position',new T.BufferAttribute(P,3));ge.setAttribute('color',new T.BufferAttribute(K,3));
  const me=new T.PointsMaterial({size:movil?2.6:2,sizeAttenuation:false,vertexColors:true,transparent:true,opacity:0,blending:T.AdditiveBlending,fog:false,toneMapped:false,depthWrite:false}),est=new T.Points(ge,me);est.frustumCulled=false;est.onBeforeRender=()=>{est.position.copy(cam.position);est.updateMatrixWorld()};S.add(est);
  const hem=new T.HemisphereLight(0xffffff,0xffffff,1);S.add(hem);S.background=new T.Color();S.fog=new T.Fog(0xffffff,1500,7000);
  const sol=new T.DirectionalLight(0xffffff,1);sol.castShadow=true;sol.shadow.mapSize.setScalar(movil?2048:4096);sol.shadow.bias=-.0005;sol.shadow.normalBias=.7;sol.shadow.radius=3.2;sol.shadow.intensity=1;S.add(sol,sol.target);
  const col=['alto','hor','halo','disco','nube','sol','cie','sue'],num=['nubes','fs','fh','amb','exp','noche','vent','est','cil'],A={dir:new T.Vector3()};for(const k of col)A[k]=c(0);
  let de=null,a=MODOS.dia,t=1,modo='dia',qE=0;
  // nivel ligero: cuanta luz del cielo recibe un techo y cuanta un muro, sumada una vez aqui y no en cada punto de la imagen
  const te=new T.Color(),mu=new T.Color(),q0=new T.Color(),difusa=()=>{te.setScalar(0);mu.copy(A.sue).multiplyScalar(.21*(1-A.noche*.85));for(let i=0;i<12;i++){const y=(i+.5)/12,n=A.nubes*.3*Math.min(1,y*4);q0.copy(A.hor).lerp(A.alto,1-Math.exp(-y*3.4)).lerp(A.nube,n);te.r+=q0.r*y/6;te.g+=q0.g*y/6;te.b+=q0.b*y/6;const k=2*Math.sqrt(1-y*y)/Math.PI/12;mu.r+=q0.r*k;mu.g+=q0.g*k;mu.b+=q0.b*k}
    const k=Math.PI*A.cil;hem.intensity=1;hem.color.multiplyScalar(A.fh);hem.groundColor.multiplyScalar(A.fh);for(const c of['r','g','b']){hem.color[c]+=te[c]*k;hem.groundColor[c]+=Math.max(0,2*mu[c]-te[c])*k}};
  const aplica=e=>{for(const k of col)A[k].lerpColors(de[k],a[k],e);for(const k of num)A[k]=de[k]+(a[k]-de[k])*e;
    // el sol se va y aparece la luna: a mitad de camino la luz baja para que el cambio de lado no se note
    A.dir.copy(e<.5?de.dir:a.dir);let f=1;if(de.ref!==a.ref&&(de.ref===2||a.ref===2))f=Math.abs(e*2-1);else A.dir.copy(de.dir).lerp(a.dir,e).normalize();
    u.uA.value.copy(A.alto);u.uH.value.copy(A.hor);u.uG.value.copy(A.halo).multiplyScalar(f);u.uN.value.copy(A.nube);u.uD.value.copy(A.disco).multiplyScalar(f);u.uS.value.copy(A.dir);u.uC.value=A.nubes;
    S.background.copy(A.hor);S.fog.color.copy(A.hor);hem.color.copy(A.cie);hem.groundColor.copy(A.sue);hem.intensity=A.fh;if(!alta)difusa();sol.color.copy(A.sol);sol.intensity=A.fs*f;u.uSo.value.copy(A.sol).multiplyScalar(A.fs*f);
    R.toneMappingExposure=A.exp;me.opacity=A.est;est.visible=A.est>.01;C.noche(A.noche,A.vent)};
  const copia=()=>{const o={dir:A.dir.clone(),ref:t<.5&&de?de.ref:a.ref};for(const k of col)o[k]=A[k].clone();for(const k of num)o[k]=A[k];return o};
  // el cielo ilumina y se refleja: se fotografia en un cubo cada vez que cambia la luz, con el perfil de los edificios de enfrente
  const pm=alta&&new T.PMREMGenerator(R),EC=new T.Scene();EC.add(new T.Mesh(new T.SphereGeometry(50,32,24),cielo.material));const mS=new T.MeshBasicMaterial({toneMapped:false}),mE=mS.clone(),su=new T.Mesh(new T.CircleGeometry(49,32).rotateX(-Math.PI/2),mS);su.position.y=-1.5;EC.add(su);
  if(alta)for(let i=0,a=0;i<22;i++){const w=.16+r()*.18,h=2+r()*7;const b=new T.Mesh(new T.PlaneGeometry(w*42,h+2),mE);b.position.set(Math.sin(a)*42,h/2-1,Math.cos(a)*42);b.lookAt(0,b.position.y,0);EC.add(b);a+=w+r()*.12}
  let rt=null;const entorno=()=>{if(!alta)return;const d=u.uD.value.clone(),n0=1-A.noche*.85,cp=cielo.material;u.uD.value.setScalar(0);mS.color.copy(A.sue).multiplyScalar(.42*n0);mE.color.copy(A.sue).multiplyScalar(.6*n0);const tm=R.toneMapping;R.toneMapping=T.NoToneMapping;const n=pm.fromScene(EC,.012,.1,100);R.toneMapping=tm;u.uD.value.copy(d);rt?.dispose();rt=n;S.environment=n.texture;S.environmentIntensity=A.cil??1};
  return{entorno,sol,dir:A.dir,get modo(){return modo},get noche(){return a.noche},
    // en automatico el sol se corre solo; devuelve true si cambio
    sol_(){if(modo!=='auto'||t<1)return false;const p=posSol();if(Math.abs(p.alto-altoA)<.3)return false;altoA=p.alto;this.poner('auto');return true},
    poner(m,ya){const z=de_(m),o=de?copia():z;if(m==='auto')altoA=posSol().alto;modo=m;de=ya?z:o;a=z;t=ya?1:0;aplica(1*(ya?1:0));entorno()},
    paso(dt,quieto){if(!quieto)u.uT.value+=dt;if(t>=1)return false;t=Math.min(1,t+dt/1.8);const q=Math.floor(t*4);aplica(t*t*(3-2*t));if(q!==qE){qE=q;entorno()}return true}}}
