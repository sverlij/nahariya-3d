// Agua del mar y del canal: olas de cuatro tamaños que no se repiten a la vista, reflejo del cielo, orilla clara y espuma
import * as T from 'three';
import {CIELO,CIELO_GL} from './luz.js';
import {ruido} from './texturas.js';
// mapa de distancia a la costa: trazos cada vez mas finos que se van sumando
function orilla(costa,movil){const m=movil?4:2.5,AN=90;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const a of costa)for(let i=0;i<a.length;i+=2){x0=Math.min(x0,a[i]);x1=Math.max(x1,a[i]);y0=Math.min(y0,a[i+1]);y1=Math.max(y1,a[i+1])}x0-=AN+20;y0-=AN+20;x1+=AN+20;y1+=AN+20;
  const c=document.createElement('canvas');c.width=Math.min(2048,Math.ceil((x1-x0)/m));c.height=Math.min(4096,Math.ceil((y1-y0)/m));const x=c.getContext('2d'),N=30;x.fillStyle='#000';x.fillRect(0,0,c.width,c.height);x.setTransform(c.width/(x1-x0),0,0,-c.height/(y1-y0),-x0*c.width/(x1-x0),y1*c.height/(y1-y0));x.lineJoin=x.lineCap='round';
  for(let k=0;k<N;k++){const v=Math.round((k+1)/N*255);x.strokeStyle=`rgb(${v},${v},${v})`;x.lineWidth=2*AN*(1-k/N);for(const a of costa){x.beginPath();x.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)x.lineTo(a[i],a[i+1]);x.stroke()}}
  const t=new T.CanvasTexture(c);t.generateMipmaps=false;t.minFilter=T.LinearFilter;return{t,r:new T.Vector4(x0,-y1,1/(x1-x0),1/(y1-y0)),AN}}
export function crearAgua({hondo,claro,olas,costa,movil,nm}){
  const m=new T.MeshLambertMaterial({color:0xffffff}),o=costa&&orilla(costa,movil),U={uW:{value:olas},uHo:{value:new T.Color(hondo)},uCl:{value:new T.Color(claro)},uNm:{value:nm},uRu:{value:ruido()},...(o?{uOr:{value:o.t},uOR:{value:o.r}}:{}),...CIELO};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vQ;').replace('#include <project_vertex>','#include <project_vertex>\nvQ=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vQ;uniform sampler2D uNm,uRu;uniform float uW,uT;uniform vec3 uHo,uCl;${o?'uniform sampler2D uOr;uniform vec4 uOR;':''}${CIELO_GL}
vec2 ola(vec2 p){return texture2D(uNm,p).xy-.5;}`).replace('#include <map_fragment>',`
vec2 p=vQ.xz;float D=distance(cameraPosition,vQ),h=texture2D(uRu,p*.0021+uT*.0004).r,h2=texture2D(uRu,p*.017-uT*.0011).g;
vec2 k=ola(p*.083+uT*vec2(.021,.033))*smoothstep(260.,30.,D)*.8+ola(mat2(.8,.6,-.6,.8)*p*.029+uT*vec2(-.008,.011))*smoothstep(1100.,120.,D)*(.3+h2)
 +ola(mat2(.28,.96,-.96,.28)*p*.0083+uT*vec2(.003,-.002))*smoothstep(3800.,400.,D)*(.35+h)*.6;
vec3 nw=normalize(vec3(k.x*uW,1.,k.y*uW));float or=0.;
${o?`vec2 oq=(p-uOR.xy)*uOR.zw;if(oq.x>0.&&oq.x<1.&&oq.y>0.&&oq.y<1.)or=texture2D(uOr,vec2(oq.x,1.-oq.y)).r;`:''}
diffuseColor.rgb=mix(uHo*(.72+.56*h),uCl*(.8+.4*h2),${o?'smoothstep(.02,.95,or+(h2-.5)*.22)':'h2*.6'});
${o?`float m0=(1.-or)*90.,cr=sin(m0*.42+uT*.55+h*22.+h2*5.),es=smoothstep(4.5,.4,m0+h2*5.-2.)+smoothstep(.72,.98,cr)*smoothstep(22.,5.,m0)*smoothstep(.38,.62,texture2D(uRu,p*.061+uT*.004).b)*.75;es=clamp(es,0.,1.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.9,.9),es);`:'float es=0.;'}`)
     .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize((viewMatrix*vec4(nw,0.)).xyz);')
     .replace('#include <opaque_fragment>',`vec3 V=normalize(cameraPosition-vQ);float F=.02+.66*pow(1.-max(dot(nw,V),0.),5.);vec3 rf=reflect(-V,nw);rf.y=abs(rf.y);float g=max(dot(rf,uS),0.);
outgoingLight=mix(outgoingLight,cielo(rf),F*(1.-es))+uSo*(pow(g,mix(420.,90.,smoothstep(100.,1500.,D)))*mix(2.2,.22,smoothstep(60.,900.,D)))*(1.-es);
#include <opaque_fragment>`)};m.customProgramCacheKey=()=>'agua'+(o?1:0);return m}
