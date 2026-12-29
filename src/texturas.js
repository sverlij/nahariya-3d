// Texturas dibujadas en el momento: no se descarga ninguna imagen
import * as T from 'three';
export const rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const lienzo=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
const tex=(c,srgb=true)=>{const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
export const moteado=(base,manchas,n=5000,lado=512,grano=2)=>{const[c,x]=lienzo(lado,lado),r=rng(11);x.fillStyle=base;x.fillRect(0,0,lado,lado);
  for(const[col,k,R]of manchas)for(let i=0;i<k;i++){const X=r()*lado,Y=r()*lado,q=R*(.4+r());for(const dx of[-lado,0,lado])for(const dy of[-lado,0,lado]){if(X+dx+q<0||X+dx-q>lado||Y+dy+q<0||Y+dy-q>lado)continue;const g=x.createRadialGradient(X+dx,Y+dy,0,X+dx,Y+dy,q);g.addColorStop(0,col);g.addColorStop(1,col.replace(/[\d.]+\)$/,'0)'));x.fillStyle=g;x.fillRect(X+dx-q,Y+dy-q,q*2,q*2)}}
  for(let i=0;i<n;i++){x.fillStyle=r()<.5?'rgba(0,0,0,.09)':'rgba(255,255,255,.09)';x.fillRect(r()*lado,r()*lado,grano,grano)}return tex(c)};
export const asfalto=()=>moteado('#4b4c4e',[['rgba(34,34,36,.35)',16,90],['rgba(104,102,98,.22)',14,70],['rgba(20,20,22,.4)',9,22]],26000,512,1.4);
export const cesped=()=>moteado('#5f7436',[['rgba(62,88,34,.55)',30,60],['rgba(142,134,78,.4)',22,50],['rgba(46,66,26,.4)',40,18]],30000,512,1.6);
export const tierra=()=>moteado('#75803f',[['rgba(70,98,38,.65)',34,80],['rgba(168,152,102,.5)',18,60],['rgba(56,78,30,.5)',46,24]],30000,512,1.6);
export const arena=()=>moteado('#d3bd90',[['rgba(188,162,116,.45)',26,60],['rgba(232,216,178,.4)',20,50]],26000,512,1.4);
export function baldosa(){const[c,x]=lienzo(512,512),r=rng(4);for(let j=0;j<8;j++)for(let i=0;i<4;i++){const v=150+r()*46|0;x.fillStyle=`rgb(${v},${v-6},${v-18})`;x.fillRect(i*128+(j%2)*64,j*64,128,64);if(j%2&&i===3)x.fillRect(-64,j*64,128,64)}
  x.strokeStyle='rgba(70,62,50,.55)';x.lineWidth=2.5;for(let j=0;j<8;j++){x.beginPath();x.moveTo(0,j*64);x.lineTo(512,j*64);x.stroke();for(let i=0;i<=4;i++){x.beginPath();x.moveTo(i*128+(j%2)*64,j*64);x.lineTo(i*128+(j%2)*64,j*64+64);x.stroke()}}
  for(let i=0;i<24000;i++){x.fillStyle=r()<.5?'rgba(0,0,0,.05)':'rgba(255,255,255,.08)';x.fillRect(r()*512,r()*512,2,2)}return tex(c)}
export function fachada(casa,movil){
  const E=movil?2:3,[c,x]=lienzo(256*E,128*E),r=rng(9);x.scale(E,E/2); // 7 m x 3.1 m
  x.fillStyle='#fff';x.fillRect(0,0,256,256);for(let i=0;i<500;i++){x.fillStyle=`rgba(${r()<.5?'120,95,60':'255,255,255'},${r()*.07})`;x.fillRect(r()*256,r()*256,1.5,r()*26)}
  for(let i=0;i<0;i++){const X=r()*256,g=x.createLinearGradient(0,0,0,90);g.addColorStop(0,'rgba(96,78,52,.16)');g.addColorStop(1,'rgba(96,78,52,0)');x.fillStyle=g;x.fillRect(X,0,3+r()*7,90)}
  const v=(X,W,puerta,pers)=>{const y=puerta?52:76,h=puerta?192:92;x.fillStyle='rgba(120,84,50,.28)';x.fillRect(X-3,y-5,W+10,h+12);x.fillStyle='#f4efe3';x.fillRect(X-5,y-7,W+10,h+12);
    const g=x.createLinearGradient(X,y,X+W,y+h);g.addColorStop(0,'#cdeaf5');g.addColorStop(.35,'#8fc4dc');g.addColorStop(.36,'#aed9ea');g.addColorStop(.6,'#6ea9c6');g.addColorStop(1,'#4a83a4');x.fillStyle=g;x.fillRect(X,y,W,h);
    x.fillStyle='rgba(240,232,214,.55)';x.fillRect(X+3,y,W*.24,h);
    x.fillStyle='#e9e6df';x.fillRect(X,y-1,W,h*pers);x.fillStyle='rgba(80,74,62,.4)';for(let q=y+3;q<y+h*pers;q+=7)x.fillRect(X,q,W,1.6);
    x.fillStyle='#f7f5ef';x.fillRect(X+W/2-1.6,y,3.2,h);x.fillRect(X,y+h-3,W,3);x.fillStyle='#d9cfb9';if(!puerta)x.fillRect(X-8,y+h+4,W+16,6);x.fillStyle='rgba(60,45,25,.25)';if(!puerta)x.fillRect(X-8,y+h+10,W+16,7)};
  if(casa){v(44,52,0,.2);v(162,52,0,.5)}else{v(28,80,1,.16);v(168,50,0,.42)}
  x.fillStyle='rgba(90,75,50,.22)';x.fillRect(0,250,256,3);return tex(c)}
// olas: suma de muchas ondas en direcciones distintas; el borde calza, asi se puede repetir
export function ondas(){const n=256,[c,x]=lienzo(n,n),d=x.createImageData(n,n),r=rng(53),W=[...Array(26)].map(()=>{const a=r()*6.2832,q=2+r()*r()*17;return[Math.round(Math.cos(a)*q),Math.round(Math.sin(a)*q),r()*6.2832,1/(1.5+q*.32)]}),S=new Float32Array(n);for(let i=0;i<n;i++)S[i]=Math.sin(i/n*6.2832);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){let a=0,b=0;for(const[u,v,f,k]of W){const s=S[(((u*i+v*j+(f*n/6.2832|0))%n)+n)%n]*k;a+=s*u;b+=s*v}const q=(j*n+i)*4;d.data[q]=128+a*7;d.data[q+1]=128+b*7;d.data[q+2]=240;d.data[q+3]=255}x.putImageData(d,0,0);return tex(c,false)}
// manchas suaves en cuatro canales, para que nada tenga un color liso. Una sola para todos los materiales
let RU=null;export function ruido(){if(RU)return RU;const n=128,d=new Uint8Array(n*n*4),r=rng(97),v=new Float32Array(n*n);for(let k=0;k<4;k++){v.fill(0);for(const[q,w]of[[4,.42],[8,.26],[16,.16],[32,.1],[64,.06]]){const L=Float32Array.from({length:q*q},r),m=n/q;for(let j=0;j<n;j++){const y=j/m,b=y|0,g=y-b,gy=g*g*(3-2*g),B=((b+1)%q)*q;for(let i=0;i<n;i++){const X=i/m,a=X|0,f=X-a,fx=f*f*(3-2*f),A=(a+1)%q,p=L[b*q+a],s=L[B+a];v[j*n+i]+=w*((p+(L[b*q+A]-p)*fx)*(1-gy)+(s+(L[B+A]-s)*fx)*gy)}}}for(let i=0;i<n*n;i++)d[i*4+k]=Math.max(0,Math.min(255,((v[i]-.5)*2.1+.5)*255))}
  RU=new T.DataTexture(d,n,n);RU.wrapS=RU.wrapT=T.RepeatWrapping;RU.magFilter=T.LinearFilter;RU.minFilter=T.LinearMipmapLinearFilter;RU.generateMipmaps=true;RU.needsUpdate=true;return RU}
export function vidriera(comida){const[c,x]=lienzo(512,256),r=rng(21),g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#5b6c74');g.addColorStop(1,'#26323a');x.fillStyle=g;x.fillRect(0,0,512,256);
  x.fillStyle='rgba(255,226,170,.5)';for(let i=0;i<6;i++){x.beginPath();x.arc(45+i*84,26,9,0,7);x.fill()}
  if(comida){x.fillStyle='#8a5a34';x.fillRect(10,150,325,106);x.fillStyle='#e8d6b4';x.fillRect(10,144,325,9);x.fillStyle='#c98f4e';for(let i=0;i<9;i++){x.beginPath();x.ellipse(32+i*35,137,13,9,0,0,7);x.fill()}x.fillStyle='#1f2a2f';x.fillRect(30,52,285,58);x.fillStyle='rgba(255,250,235,.8)';for(let c=0;c<4;c++)for(let i=0;i<5;i++)x.fillRect(42+c*68,60+i*9,24+r()*24,3)}else for(const y of[120,176])for(let i=0,X=14;X<330;i++){const w=12+r()*22,h=18+r()*30;x.fillStyle=`hsl(${r()*360},${25+r()*30}%,${45+r()*25}%)`;x.fillRect(X,y-h,w,h);X+=w+5}
  if(!comida){x.fillStyle='#c8b793';x.fillRect(10,120,325,5);x.fillRect(10,176,325,5);x.fillRect(10,232,325,24)}
  x.fillStyle='rgba(20,28,34,.7)';x.fillRect(372,30,110,226);x.fillStyle='rgba(180,205,215,.35)';x.fillRect(380,38,94,218);x.fillStyle='#e9e4d8';x.fillRect(462,130,6,40);
  x.fillStyle='#ece8de';for(const X of[0,346,362,494,506])x.fillRect(X,0,6,256);x.fillRect(0,0,512,6);
  x.fillStyle='rgba(255,255,255,.1)';x.beginPath();x.moveTo(60,0);x.lineTo(180,0);x.lineTo(70,256);x.lineTo(-50,256);x.fill();return tex(c)}
export function cartel(nombre,color){const[c,x]=lienzo(512,72);x.fillStyle=color;x.fillRect(0,0,512,72);x.fillStyle='rgba(255,255,255,.16)';x.fillRect(0,0,512,5);x.fillStyle='rgba(0,0,0,.22)';x.fillRect(0,66,512,6);let f=46;x.textAlign='center';x.textBaseline='middle';do x.font=`700 ${f}px Rubik,system-ui,sans-serif`;while(x.measureText(nombre).width>480&&(f-=2)>17);x.fillStyle='#fff';x.fillText(nombre,256,37,484);const t=tex(c);t.wrapS=t.wrapT=T.ClampToEdgeWrapping;return t}
// muro de piedra del canal y reja de la baranda
export function piedra(){const[c,x]=lienzo(256,256),r=rng(17);x.fillStyle='#b7a27f';x.fillRect(0,0,256,256);for(let j=0;j<6;j++)for(let i=0;i<6;i++)for(const d of[0,-256]){const X=i*43+(j%2)*21+r()*6+d,Y=j*43+r()*5,k=205+r()*40|0;x.fillStyle=`rgb(${k},${k-16},${k-48})`;x.beginPath();x.ellipse(X+21,Y+21,19+r()*3,17+r()*3,r(),0,7);x.fill()}return tex(c)}
export function reja(blanca){const[c,x]=lienzo(256,96);x.fillStyle=blanca?'#fff':'#2459b5';if(blanca){x.fillRect(0,86,256,8);for(let i=0;i<16;i++){const k=Math.abs(i%8-3.5)/3.5;x.fillRect(i*16+3,0,8,96);if(i%8>1&&i%8<6)x.clearRect(i*16+3,58-(1-k)*26,8,(1-k)*30)}}else for(let j=0;j<5;j++)x.fillRect(0,8+j*19,256,6);return tex(c)}
