// Luz del dia, atardecer y noche: cielo con nubes, sol o luna, estrellas, niebla y reflejos
import * as T from 'three';
const c=(h,k=1)=>new T.Color(h).multiplyScalar(k),v=(x,y,z)=>new T.Vector3(x,y,z).normalize();
// noche: cuanto brillan ventanas, carteles y faroles. vent: fraccion de ventanas encendidas
export const MODOS={
  dia:{alto:c(0x4aa9ec),hor:c(0xdff2f8),halo:c(0xfff1d6,.35),disco:c(0xffffff,1.2),nube:c(0xffffff),nubes:.62,dir:v(-.6,.62,.5),sol:c(0xffe9c4),fs:2.7,cie:c(0xe2f1ff),sue:c(0xe9dcc6),fh:1.8,amb:0,exp:.98,noche:0,vent:0,est:0,ref:0},
  atardecer:{alto:c(0x3f5f9c),hor:c(0xdfa693),halo:c(0xff7a34,1.05),disco:c(0xffdf9e,2.2),nube:c(0xff9a78),nubes:.85,dir:v(-.94,.2,.3),sol:c(0xffa868),fs:2.6,cie:c(0xb3bdea),sue:c(0xb08c84),fh:1.5,amb:0,exp:.95,noche:.5,vent:.24,est:.12,ref:1},
  noche:{alto:c(0x050b1e),hor:c(0x1f2c4c),halo:c(0x8fa8d8,.16),disco:c(0xf3f1e2,1.5),nube:c(0x2d3a5c),nubes:.45,dir:v(-.45,.6,.66),sol:c(0x9db6ee),fs:.5,cie:c(0x6f8cd0),sue:c(0x414866),fh:.95,amb:0,exp:1,noche:1,vent:.46,est:1,ref:2}};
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
 #include <colorspace_fragment>
}`;
export function crearLuz(S,R,cam,movil,C,posSol){const de_=m=>m==='auto'?segunSol(posSol()):MODOS[m];let altoA=99;
  const u={uA:{value:c(0)},uH:{value:c(0)},uG:{value:c(0)},uN:{value:c(0)},uD:{value:c(0)},uS:{value:v(0,1,0)},uC:{value:0},uT:{value:0},uR:{value:.99985}};
  const cielo=new T.Mesh(new T.SphereGeometry(12000,32,24),new T.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:FS,side:T.BackSide,fog:false,toneMapped:false,depthWrite:false}));cielo.renderOrder=-1;cielo.frustumCulled=false;cielo.onBeforeRender=()=>{cielo.position.copy(cam.position);cielo.updateMatrixWorld()};S.add(cielo);
  // estrellas
  const n=movil?700:1300,P=new Float32Array(n*3),K=new Float32Array(n*3);let s=77;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let i=0;i<n;i++){const a=r()*6.2832,y=.03+r()*.97,q=Math.sqrt(1-y*y);P.set([Math.cos(a)*q*11000,y*11000,Math.sin(a)*q*11000],i*3);const b=.25+r()**3*.95;K.set([b,b*(.92+r()*.08),b*(.88+r()*.2)],i*3)}
  const ge=new T.BufferGeometry();ge.setAttribute('position',new T.BufferAttribute(P,3));ge.setAttribute('color',new T.BufferAttribute(K,3));
  const me=new T.PointsMaterial({size:movil?2.6:2,sizeAttenuation:false,vertexColors:true,transparent:true,opacity:0,blending:T.AdditiveBlending,fog:false,toneMapped:false,depthWrite:false}),est=new T.Points(ge,me);est.frustumCulled=false;est.onBeforeRender=()=>{est.position.copy(cam.position);est.updateMatrixWorld()};S.add(est);
  const hem=new T.HemisphereLight(0xffffff,0xffffff,1);S.add(hem);S.background=new T.Color();S.fog=new T.Fog(0xffffff,1500,7000);
  const sol=new T.DirectionalLight(0xffffff,1);sol.castShadow=true;sol.shadow.mapSize.setScalar(movil?2048:4096);sol.shadow.bias=-.0005;sol.shadow.normalBias=.7;sol.shadow.radius=3.2;sol.shadow.intensity=.8;S.add(sol,sol.target);
  const col=['alto','hor','halo','disco','nube','sol','cie','sue'],num=['nubes','fs','fh','amb','exp','noche','vent','est'],A={dir:new T.Vector3()};for(const k of col)A[k]=c(0);
  let de=null,a=MODOS.dia,t=1,modo='dia';
  const aplica=e=>{for(const k of col)A[k].lerpColors(de[k],a[k],e);for(const k of num)A[k]=de[k]+(a[k]-de[k])*e;
    // el sol se va y aparece la luna: a mitad de camino la luz baja para que el cambio de lado no se note
    A.dir.copy(e<.5?de.dir:a.dir);let f=1;if(de.ref!==a.ref&&(de.ref===2||a.ref===2))f=Math.abs(e*2-1);else A.dir.copy(de.dir).lerp(a.dir,e).normalize();
    u.uA.value.copy(A.alto);u.uH.value.copy(A.hor);u.uG.value.copy(A.halo).multiplyScalar(f);u.uN.value.copy(A.nube);u.uD.value.copy(A.disco).multiplyScalar(f);u.uS.value.copy(A.dir);u.uC.value=A.nubes;
    S.background.copy(A.hor);S.fog.color.copy(A.hor);hem.color.copy(A.cie);hem.groundColor.copy(A.sue);hem.intensity=A.fh;sol.color.copy(A.sol);sol.intensity=A.fs*f;
    R.toneMappingExposure=A.exp;me.opacity=A.est;est.visible=A.est>.01;C.noche(A.noche,A.vent)};
  const copia=()=>{const o={dir:A.dir.clone(),ref:t<.5&&de?de.ref:a.ref};for(const k of col)o[k]=A[k].clone();for(const k of num)o[k]=A[k];return o};
  return{sol,dir:A.dir,get modo(){return modo},get noche(){return a.noche},
    // en automatico el sol se corre solo; devuelve true si cambio
    sol_(){if(modo!=='auto'||t<1)return false;const p=posSol();if(Math.abs(p.alto-altoA)<.3)return false;altoA=p.alto;this.poner('auto');return true},
    poner(m,ya){const z=de_(m),o=de?copia():z;if(m==='auto')altoA=posSol().alto;modo=m;de=ya?z:o;a=z;t=ya?1:0;aplica(1*(ya?1:0))},
    paso(dt,quieto){if(!quieto)u.uT.value+=dt;if(t>=1)return false;t=Math.min(1,t+dt/1.8);aplica(t*t*(3-2*t));return true}}}
