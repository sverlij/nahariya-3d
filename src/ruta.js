// Camino a pie mas corto por calles y sendas. Cada punto se engancha a varios tramos cercanos, sin cruzar el canal ni las vias del tren
export function crearRed(J,D){
  const N=J.n,A=J.a,ady=[],LADO=60,celda=new Map(),clave=(x,y)=>Math.floor(x/LADO)+','+Math.floor(y/LADO);
  const pts=A.map(([a,b,,p])=>[N[a*2],N[a*2+1],...p,N[b*2],N[b*2+1]]);
  A.forEach(([a,b,l],i)=>{(ady[a]??=[]).push([b,l,i]);(ady[b]??=[]).push([a,l,i]);const s=new Set,p=pts[i];for(let k=0;k<p.length-2;k+=2){const n=Math.ceil(Math.hypot(p[k+2]-p[k],p[k+3]-p[k+1])/20)||1;for(let j=0;j<=n;j++)s.add(clave(p[k]+(p[k+2]-p[k])*j/n,p[k+1]+(p[k+3]-p[k+1])*j/n))}for(const c of s){celda.has(c)||celda.set(c,[]);celda.get(c).push(i)}});
  const MU=[];for(const a of[...D.canal.map(c=>c[1]),...D.vias])for(let i=0;i<a.length-2;i+=2)MU.push([a[i],a[i+1],a[i+2],a[i+3]]);
  const lado=(ax,ay,bx,by,px,py)=>(bx-ax)*(py-ay)-(by-ay)*(px-ax),corta=(x,y,X,Y)=>MU.some(([a,b,c,d])=>lado(x,y,X,Y,a,b)*lado(x,y,X,Y,c,d)<0&&lado(a,b,c,d,x,y)*lado(a,b,c,d,X,Y)<0);
  // tramos donde se puede entrar a la red desde un punto: [tramo, metros recorridos dentro del tramo, metros hasta el, x, y, vertice]
  function engancha(x,y){let r=[];for(let R=1;R<=6&&!r.length;R+=R<2?1:2){const v=new Set;for(let i=-R;i<=R;i++)for(let j=-R;j<=R;j++)for(const e of celda.get(clave(x+i*LADO,y+j*LADO))||[])v.add(e);
      for(const e of v){const p=pts[e];let m=null,s=0;for(let k=0;k<p.length-2;k+=2){const dx=p[k+2]-p[k],dy=p[k+3]-p[k+1],L=Math.hypot(dx,dy),t=L?Math.max(0,Math.min(1,((x-p[k])*dx+(y-p[k+1])*dy)/L/L)):0,X=p[k]+dx*t,Y=p[k+1]+dy*t,d=Math.hypot(X-x,Y-y);if(!m||d<m[2])m=[e,s+L*t,d,X,Y,k];s+=L}m[1]*=A[e][2]/(s||1);r.push(m)}
      r.sort((a,b)=>a[2]-b[2]);const lim=r.length?r[0][2]+35:0,q=r.filter(m=>m[2]<=lim).slice(0,12),libres=q.filter(m=>!corta(x,y,m[3],m[4]));r=libres.length?libres:r.filter(m=>!corta(x,y,m[3],m[4])).slice(0,1)}
    return r}
  function desde(x,y){const D=new Float64Array(N.length/2).fill(1/0),P=new Int32Array(N.length/2).fill(-1),V=new Int32Array(N.length/2).fill(-1),H=[],E0=engancha(x,y);
    const mete=(d,n)=>{let i=H.push([d,n])-1;while(i){const p=i-1>>1;if(H[p][0]<=H[i][0])break;[H[p],H[i]]=[H[i],H[p]];i=p}},saca=()=>{const r=H[0],u=H.pop();if(H.length){H[0]=u;let i=0;for(;;){let m=i;for(const c of[2*i+1,2*i+2])if(c<H.length&&H[c][0]<H[m][0])m=c;if(m===i)break;[H[m],H[i]]=[H[i],H[m]];i=m}}return r};
    E0.forEach((m,i)=>{const[a,b,l]=A[m[0]];for(const[n,d]of[[a,m[2]+m[1]],[b,m[2]+l-m[1]]])if(d<D[n]){D[n]=d;P[n]=-2-i;V[n]=m[0];mete(d,n)}});
    while(H.length){const[d,n]=saca();if(d>D[n])continue;for(const[b,l,e]of ady[n]||[])if(d+l<D[b]){D[b]=d+l;P[b]=n;V[b]=e;mete(d+l,b)}}
    return{x,y,D,P,V,E0}}
  // puntos de un tramo entre dos recorridos s0 -> s1 (en metros del tramo)
  function trozo(e,s0,s1){const p=pts[e],q=[],L=A[e][2];let T=0;for(let k=0;k<p.length-2;k+=2)T+=Math.hypot(p[k+2]-p[k],p[k+3]-p[k+1]);const f=T/(L||1),a=Math.min(s0,s1)*f,b=Math.max(s0,s1)*f;let s=0;for(let k=0;k<p.length-2;k+=2){const l=Math.hypot(p[k+2]-p[k],p[k+3]-p[k+1]),en=v=>[p[k]+(p[k+2]-p[k])*(v-s)/(l||1),p[k+1]+(p[k+3]-p[k+1])*(v-s)/(l||1)];if(a>=s&&a<=s+l&&!q.length)q.push(en(a));if(q.length&&s+l<b&&s+l>a)q.push([p[k+2],p[k+3]]);if(b>=s&&b<=s+l+.01&&q.length){q.push(en(Math.min(b,s+l)));break}s+=l}return s1<s0?q.reverse():q}
  function hasta(o,x,y,E=engancha(x,y)){let m=null;const dir=Math.hypot(x-o.x,y-o.y);if(dir<30&&!corta(o.x,o.y,x,y))return{m:dir,p:[[o.x,o.y],[x,y]]};
    for(const g of E){const[a,b,l]=A[g[0]];for(const[n,s]of[[a,g[1]],[b,l-g[1]]]){const d=o.D[n]+s+g[2];if(!m||d<m.m)m={m:d,g,n}}o.E0.forEach((h,i)=>{if(h[0]===g[0]){const d=h[2]+Math.abs(h[1]-g[1])+g[2];if(!m||d<=m.m)m={m:d,g,h}}})}
    if(!m||!isFinite(m.m))return null;const g=m.g;let p;
    if(m.h)p=trozo(g[0],m.h[1],g[1]);else{const[a]=A[g[0]],fin=trozo(g[0],m.n===a?0:A[g[0]][2],g[1]),R=[];let n=m.n;while(o.P[n]>=0){const e=o.V[n],q=o.P[n];R.unshift(trozo(e,A[e][0]===q?0:A[e][2],A[e][0]===q?A[e][2]:0));n=q}const h=o.E0[-2-o.P[n]];R.unshift(trozo(h[0],h[1],n===A[h[0]][0]?0:A[h[0]][2]));p=[...R.flat(),...fin]}
    p=[[o.x,o.y],...p,[x,y]].filter((c,i,v)=>!i||Math.hypot(c[0]-v[i-1][0],c[1]-v[i-1][1])>.3);return{m:m.m,p}}
  return{desde,hasta,engancha,corta}}
