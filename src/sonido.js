// Sonido hecho en el momento, sin archivos: pasos, mar, calle, pajaros y grillos
export function crearSonido(){
  let A=null,sal,mar,calle,agua,auto,ult=0,prox=2,on=true,act=false;
  const ruido=(s,marron)=>{const n=A.sampleRate*s,b=A.createBuffer(1,n,A.sampleRate),d=b.getChannelData(0);let v=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;if(marron){v=(v+.02*w)/1.02;d[i]=v*3.2}else d[i]=w}
    const f=A.sampleRate*.05|0;for(let i=0;i<f;i++)d[i]=d[i]*(i/f)+d[n-f+i]*(1-i/f);return b};
  const capa=(b,tipo,fr,q=.6)=>{const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=b;s.loop=true;s.loopEnd=b.duration-.05;f.type=tipo;f.frequency.value=fr;f.Q.value=q;g.gain.value=0;s.connect(f).connect(g).connect(sal);s.start(0,Math.random()*2);return{f,g:g.gain}};
  let bl,bm;const arma=()=>{A=new(window.AudioContext||window.webkitAudioContext)();sal=A.createGain();sal.gain.value=0;sal.connect(A.destination);bl=ruido(3);bm=ruido(5,true);mar=capa(bl,'lowpass',620);calle=capa(bm,'lowpass',190);agua=capa(bl,'bandpass',1500,.9);auto=capa(bm,'bandpass',420,.5)};
  const nota=(f0,f1,t0,d,v)=>{const o=A.createOscillator(),g=A.createGain();o.frequency.setValueAtTime(f0,t0);o.frequency.exponentialRampToValueAtTime(f1,t0+d);g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(v,t0+d*.25);g.gain.linearRampToValueAtTime(0,t0+d);o.connect(g).connect(sal);o.start(t0);o.stop(t0+d+.02)};
  const S={get on(){return on},
    // solo se llama desde un toque del usuario
    entra(){act=true;if(!on)return;try{A||arma();A.resume();sal.gain.setTargetAtTime(.9,A.currentTime,.5)}catch{on=false}},
    sale(){act=false;if(A){sal.gain.setTargetAtTime(0,A.currentTime,.15);setTimeout(()=>act||A.suspend(),900)}},
    cambia(v){on=v;if(on)act&&S.entra();else{const x=act;S.sale();act=x;if(A)setTimeout(()=>on||A.suspend(),900)}},
    pisa(fuerza,suelo){if(!A||!on||!act)return;const t=A.currentTime,s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain(),k=suelo==='arena'?[900,.5,.13,.10]:suelo==='pasto'?[650,.6,.1,.10]:[1500+Math.random()*500,1.1,.055,.17];s.buffer=bl;f.type='bandpass';f.frequency.value=k[0];f.Q.value=k[1];g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(k[3]*fuerza*(.8+Math.random()*.4),t+.006);g.gain.exponentialRampToValueAtTime(.0008,t+k[2]);s.connect(f).connect(g).connect(sal);s.start(t,Math.random()*2,k[2]+.03);
      if(!suelo)nota(105,58,t,.05,.07*fuerza)},
    bocina(){if(!A||!on||!act)return;const t=A.currentTime;for(const f of[392,494])for(const d of[0,.24])nota(f,f*.995,t+d,.17,.05)},
    // distancias en metros al mar, al canal y al auto mas cercano
    ambiente({mar:dm,canal:dc,auto:da,via,noche}){if(!A||!on||!act)return;const t=A.currentTime;if(t-ult<.12)return;ult=t;
      const ola=.62+.38*Math.sin(t*.72)*Math.sin(t*.19+1);mar.g.setTargetAtTime(.55*Math.exp(-dm/110)*ola,t,.5);mar.f.frequency.setTargetAtTime(420+520*ola,t,.6);
      agua.g.setTargetAtTime(.035*Math.exp(-dc/7),t,.4);calle.g.setTargetAtTime((via>=8?.3:.16)*(noche>.8?.5:1),t,.8);auto.g.setTargetAtTime(.75*Math.exp(-da/8),t,.12);auto.f.frequency.setTargetAtTime(300+500*Math.exp(-da/9),t,.15);
      if((prox-=.12)<0){if(noche>.8){prox=.5+Math.random()*.5;for(let i=0;i<3;i++)nota(4300,4250,t+.05+i*.055,.035,.012)}else{prox=noche>.3?3+Math.random()*6:1.6+Math.random()*5;const b=2300+Math.random()*1600,v=.012+Math.random()*.02,n=2+Math.random()*4|0;for(let i=0;i<n;i++)nota(b*(1+Math.random()*.2),b*(.75+Math.random()*.5),t+.05+i*.13,.08,v)}}}};
  document.addEventListener('visibilitychange',()=>{if(!A)return;document.hidden?A.suspend():on&&act&&A.resume()});return S}
