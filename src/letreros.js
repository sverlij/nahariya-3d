// Letrero sobre cada local, con una figura por categoria que se ve volando. Se unen por celda: un solo dibujo por manzana
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const Q=new T.Color(),pin=(g,c)=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal')g.deleteAttribute(k);const n=g.attributes.position.count,a=new Float32Array(n*3);Q.set(c);for(let i=0;i<n;i++)a.set([Q.r,Q.g,Q.b],i*3);g.setAttribute('color',new T.BufferAttribute(a,3));return g};
const caja=(w,a,d,x,y,z,c)=>pin(new T.BoxGeometry(w,a,d).translate(x,y,z),c),cil=(r0,r1,a,x,y,z,c,n=12)=>pin(new T.CylinderGeometry(r1,r0,a,n).translate(x,y,z),c),plano=(p,g,c,z=0)=>pin(new T.ExtrudeGeometry(new T.Shape(p.map(q=>new T.Vector2(...q))),{depth:g,bevelEnabled:false}).translate(0,0,z-g/2),c);
const FIG={
  comer:()=>[pin(new T.CylinderGeometry(.62,.62,.14,18).rotateX(Math.PI/2).translate(0,.85,0),0xffffff),pin(new T.CylinderGeometry(.42,.42,.18,18).rotateX(Math.PI/2).translate(0,.85,0),0xf4a03c),caja(.12,1.5,.14,.88,.82,0,0xe9eef2),caja(.24,.6,.14,.92,1.25,0,0xe9eef2),caja(.12,.95,.14,-.88,.5,0,0xe9eef2),...[-1.03,-.88,-.73].map(x=>caja(.08,.6,.14,x,1.25,0,0xe9eef2)),caja(.4,.14,.14,-.88,.95,0,0xe9eef2)],
  cafe:()=>[cil(.42,.56,.85,0,.55,0,0xffffff),cil(.48,.48,.06,0,.97,0,0x6b3f22),cil(.78,.7,.1,0,.08,0,0xf4a03c,16),pin(new T.TorusGeometry(.24,.08,6,10).translate(.68,.58,0),0xffffff)],
  helado:()=>[pin(new T.ConeGeometry(.5,1.1,10).rotateX(Math.PI).translate(0,.55,0),0xe0a050),pin(new T.SphereGeometry(.52,12,8).translate(0,1.2,0),0xff9fc0),pin(new T.SphereGeometry(.38,12,8).translate(0,1.72,0),0xfff3d0)],
  hamb:()=>[pin(new T.SphereGeometry(.78,14,6,0,6.2832,0,1.5708).scale(1,.85,1).translate(0,.72,0),0xf0a243),cil(.84,.84,.13,0,.66,0,0x6cbf4b),cil(.8,.8,.2,0,.5,0,0x7a4326),cil(.86,.86,.09,0,.37,0,0xffd23f,4),cil(.7,.78,.28,0,.17,0,0xf0a243)],
  compras:()=>[plano([[-.62,0],[.62,0],[.72,1.15],[-.72,1.15]],.6,0x9a5bd6),pin(new T.TorusGeometry(.32,.06,5,10,Math.PI).translate(0,1.12,.2),0xffffff),pin(new T.TorusGeometry(.32,.06,5,10,Math.PI).translate(0,1.12,-.2),0xffffff),caja(.5,.5,.64,0,.52,0,0xffd23f)],
  salud:()=>[caja(1.5,.52,.4,0,.78,0,0x27b37d),caja(.52,1.5,.4,0,.78,0,0x27b37d)],
  belleza:()=>[cil(.4,.4,.62,0,.31,0,0x33343f),cil(.32,.32,.34,0,.78,0,0xffd23f),pin((()=>{const g=new T.CylinderGeometry(.26,.26,.7,12),p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)>0)p.setY(i,p.getY(i)+p.getX(i)*.8);g.computeVertexNormals();return g.translate(0,1.25,0)})(),0xe8407f)],
  dormir:()=>[caja(1.9,.3,1,0,.35,0,0x8a5a36),caja(1.8,.26,.94,0,.6,0,0xffffff),caja(1.15,.3,.98,.34,.62,0,0x3f86d6),caja(.42,.2,.74,-.62,.8,0,0xfff3d0),caja(.14,1.1,1,-.95,.6,0,0x8a5a36)],
  paseo:()=>[plano([...Array(10)].map((_,i)=>{const a=Math.PI/2+i*Math.PI/5,r=i%2?.4:.92;return[Math.cos(a)*r,.85+Math.sin(a)*r]}),.36,0xffc022)],
  ciudad:()=>[plano([...Array(22)].map((_,i)=>{const a=-i/22*6.2832;return[Math.sin(a)**3*.85,.85+(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*.052]}),.36,0xef5a6a)],
  servicios:()=>[pin(new T.TorusGeometry(.48,.2,6,14).translate(0,.85,0),0x18a3ad),...[0,1,2,3,4,5,6,7].map(i=>pin(new T.BoxGeometry(.28,.3,.38).translate(0,.76,0).rotateZ(i*Math.PI/4).translate(0,.85,0),0x18a3ad))],
  gobierno:()=>[caja(1.7,.18,.7,0,.09,0,0xffffff),...[-.6,0,.6].map(x=>cil(.13,.13,.7,x,.53,0,0xffffff,8)),plano([[-.95,.88],[.95,.88],[0,1.45]],.7,0x2f6fc4)]};
FIG.util=FIG.servicios;const GE={};
// dentro de comer, la figura sigue al rubro (nombre en ingles) para no poner una hamburguesa en una heladeria
const fig=l=>{const r=l.g==='comer'&&l.ru?.[2]||'';return/ice cream/i.test(r)?'helado':/caf|coffee|tea|baker|pastry/i.test(r)?'cafe':/burger/i.test(r)?'hamb':l.g};
// l: [x,y,giro,lugar]. Devuelve la geometria ya puesta en su sitio
export function letreros(l,alto){const M=new T.Matrix4(),P=new T.Matrix4(),L=[];for(const[x,y,a,q]of l){const k=fig(q),g=(GE[k]??=(()=>{const F=mergeGeometries((FIG[k]||FIG.paseo)());return mergeGeometries([F,cil(.9,.9,.12,0,-.06,0,0xffffff,16),cil(.07,.07,.5,0,-.3,0,0xffffff,6)])})()).clone();M.makeRotationY(a).setPosition(x+Math.sin(a)*.75,alto,-(y-Math.cos(a)*.75));L.push(g.applyMatrix4(M))}return L.length?mergeGeometries(L):null}
