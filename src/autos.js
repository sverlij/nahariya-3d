// Auto hecho de cortes, como las costillas de un barco: carroceria curva, vidrios, pilares, faros y ruedas.
// cerca: el que se ve a pocos metros. Si no, la version liviana. El color de cada auto tiñe solo la chapa (blanca aqui)
// aB, brillo: 0 pintura, 1 vidrio y faros, -1 goma y plastico
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const CH=0xffffff,VI=0x0d1317,PL=0x15171a;
// x, piso, hombro, techo, medio ancho, medio ancho del techo
const CORTES=[[2.14,.36,.55,.57,.5,.36],[2.1,.27,.62,.66,.68,.52],[1.95,.23,.7,.75,.79,.62],[1.6,.21,.78,.85,.85,.68],[1.12,.2,.86,.95,.87,.7],[.95,.2,.88,.99,.875,.7],[.62,.2,.9,1.17,.88,.665],[.22,.2,.91,1.4,.88,.62],[-.1,.2,.92,1.45,.88,.62],[-.3,.2,.925,1.465,.88,.62],[-.4,.2,.93,1.465,.88,.62],[-.85,.2,.94,1.45,.88,.615],[-1.18,.2,.95,1.41,.875,.6],[-1.3,.2,.955,1.385,.875,.595],[-1.62,.21,.97,1.2,.86,.62],[-1.86,.23,.96,1.03,.83,.66],[-2.05,.27,.86,.93,.77,.6],[-2.13,.36,.7,.74,.62,.48]];
const LEJOS=[0,2,4,7,10,13,15,17];
const pinta=(g,c,b=0)=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal')g.deleteAttribute(k);const n=g.attributes.position.count,a=new Float32Array(n*3),B=new Float32Array(n).fill(b),q=new T.Color(c);for(let i=0;i<n;i++)a.set([q.r,q.g,q.b],i*3);g.setAttribute('color',new T.BufferAttribute(a,3));g.setAttribute('aB',new T.BufferAttribute(B,1));return g};
const caja=(w,h,d,x,y,z,c,b)=>pinta(new T.BoxGeometry(w,h,d).translate(x,y,z),c,b),disco=(r,x,y,z,s,n,c,b)=>pinta(new T.CircleGeometry(r,n).rotateY(s<0?Math.PI:0).translate(x,y,z),c,b);
function casco(cerca){
  const C=cerca?CORTES:LEJOS.map(i=>CORTES[i]),aro=([,p,h,t,w,r])=>cerca?[[w*.86,p],[w*.97,p+.1],[w,.5*(p+h)],[w*.99,h-.07],[w*.95,h],[r+(w*.95-r)*.06,t-.05],[r*.86,t-.008],[0,t+.012]]:[[w*.9,p],[w,.5*(p+h)],[w*.95,h],[r,t-.03],[0,t]],K=aro(C[0]).length,N=2*K-1,P=[],I=[],col=[];
  for(const c of C){const a=aro(c);for(let k=0;k<N;k++){const s=k<K?1:-1,[z,y]=a[k<K?k:N-1-k];P.push(c[0],y,z*s)}}
  const cab=(i,j)=>C[i][0]<1&&C[j][0]>-1.7,pilar=(i,j)=>cerca&&(C[i][0]===-.3||C[i][0]===-1.18);
  for(let i=0;i<C.length-1;i++)for(let k=0;k<N-1;k++){const f=k<K-1?k:N-2-k,a=i*N+k,b=a+1,c=a+N,d=c+1,x0=C[i][0],x1=C[i+1][0];let q=0;
    if(cerca){if(f===0)q=2;else if(f===4&&cab(i,i+1)&&!pilar(i,i+1))q=1;else if(f===6||f===5&&x0<1&&x1>.2){if(x0<=.96&&x1>=.2)q=f===6?1:0;else if(x0<=-1.3&&x1>=-1.87)q=1}}
    else{if(f===0)q=0;else if(f===2&&x0<=1.13&&x1>=-1.4)q=1;else if(f===3&&(x0>=1.1&&x0<1.2||x0<-1.2&&x1>-1.9))q=1}
    I.push(a,b,c,b,d,c);col.push(q,q)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
  const h=g.toNonIndexed(),n=h.attributes.position.count,c=new Float32Array(n*3),B=new Float32Array(n),Q=[CH,VI,PL].map(k=>new T.Color(k));for(let i=0;i<n;i++){const q=col[i/3|0];c.set([Q[q].r,Q[q].g,Q[q].b],i*3);B[i]=[0,1,-1][q]}h.setAttribute('color',new T.BufferAttribute(c,3));h.setAttribute('aB',new T.BufferAttribute(B,1));return h}
export function crearAuto(cerca){const L=[casco(cerca)];
  // puntas: tapan el primer y el ultimo corte
  L.push(caja(.04,.2,.98,2.13,.46,0,CH),caja(.04,.36,1.2,-2.125,.53,0,CH));
  for(const z of[-1,1]){for(const x of[1.32,-1.32]){if(cerca)L.push(pinta(new T.CircleGeometry(.385,20,-.35,Math.PI+.7).rotateY(z<0?Math.PI:0).translate(x,.36,z*.884),0x060708,-1));if(!cerca)L.push(disco(.33,x,.33,z*.885,z,8,0x141516,-1));if(cerca){L.push(pinta(new T.CylinderGeometry(.325,.325,.2,22).rotateX(Math.PI/2).translate(x,.325,z*.79),0x141516,-1));L.push(disco(.225,x,.325,z*.893,z,18,0x55595c,.35));for(let i=0;i<5;i++)L.push(pinta(new T.BoxGeometry(.2,.055,.012).translate(.1,0,0).rotateZ(i*1.2566).translate(x,.325,z*.897),0xb9bdc0,.45));L.push(disco(.05,x,.325,z*.905,z,8,0x8d9194,.4))}}
    L.push(caja(.1,.13,.32,2.02,.63,z*.6,0xe9edf0,1),caja(.08,.2,.2,-2.05,.78,z*.62,0x8e0d0a,.8));
    if(cerca)L.push(caja(.11,.12,.17,.72,1.0,z*.97,CH),caja(.02,.09,.13,.66,1.0,z*.97,VI,1),caja(1.95,.09,.03,-.05,.27,z*.872,PL,-1),caja(.15,.025,.02,.02,.83,z*.885,0x9a9da0,.3),caja(.15,.025,.02,-.92,.84,z*.885,0x9a9da0,.3),caja(.012,.5,.012,.42,.6,z*.881,0x3a3c3e,-1),caja(.012,.58,.012,-.35,.64,z*.881,0x3a3c3e,-1))}
  if(cerca)L.push(caja(.04,.13,.86,2.125,.4,0,0x0b0c0d,-1),caja(.05,.06,.7,2.12,.58,0,0x101214,.2),caja(.05,.14,1.3,-2.11,.34,0,PL,-1));
  if(cerca)L.push(caja(.02,.11,.5,2.155,.44,0,0xe9b92c),caja(.02,.11,.5,-2.15,.6,0,0xe9b92c));return mergeGeometries(L)}
