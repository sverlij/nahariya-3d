// Acabado de fotografia. El color de pelicula vale para los dos niveles; la sombra en los rincones, el resplandor y la nitidez, solo para el alto
import * as T from 'three';
// color(alta): la cuenta completa (AgX con mas contraste). En el nivel ligero, una curva ajustada a esa misma cuenta: difiere menos de 1 %
const LL='const vec3 w=vec3(.2126,.7152,.0722);',TONO=alta=>alta?`vec3 c=AgXToneMapping(color*1.42);${LL}float l=dot(c,w);c=mix(c,c*c*(3.-2.*c),.6);c=max(mix(vec3(dot(c,w)),c,1.26),0.);return c*mix(vec3(.98,1.,1.025),vec3(1.012,1.,.975),smoothstep(.02,.5,l));`
  :`color*=toneMappingExposure;${LL}vec3 c=max(mix(vec3(dot(color,w)),color,1.115),0.);return clamp(c*(2.111*c+.0127)/(c*(1.97*c+.943)+.0677),0.,1.)*vec3(1.02,1.,.98);`;
const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const POS='uniform sampler2D tZ;uniform mat4 iP;vec3 pos(vec2 q){vec4 v=iP*vec4(vec3(q,texture2D(tZ,q).x)*2.-1.,1.);return v.xyz/v.w;}';
export function crearAcabado(R,alta){
  T.ShaderChunk.tonemapping_pars_fragment=T.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',`vec3 CustomToneMapping(vec3 color){${TONO(alta)}}`);R.toneMapping=T.CustomToneMapping;if(!alta)return{render:(S,cam)=>R.render(S,cam),destino:null,baja(){return false}};
  const Q=new T.Mesh(new T.PlaneGeometry(2,2)),C=new T.OrthographicCamera(-1,1,1,-1,0,1),E=new T.Scene();Q.frustumCulled=false;E.add(Q);
  const med={type:T.HalfFloatType,depthBuffer:false},gr=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,samples:4,stencilBuffer:true,depthTexture:new T.DepthTexture(1,1,T.UnsignedInt248Type,undefined,undefined,undefined,undefined,undefined,undefined,T.DepthStencilFormat)}),ao=new T.WebGLRenderTarget(1,1,{depthBuffer:false}),br=[0,1,2,3].map(()=>new T.WebGLRenderTarget(1,1,med));
  const u={tZ:{value:gr.depthTexture},iP:{value:new T.Matrix4()},P:{value:new T.Matrix4()},px:{value:new T.Vector2()},rin:{value:1}};
  const m=(f,x={},t=false)=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:f,uniforms:{...u,...x},depthTest:false,depthWrite:false,toneMapped:t});
  // cuanto cielo tapa lo que hay alrededor de cada punto
  const mA=m(`varying vec2 u;uniform vec2 px;uniform mat4 P;${POS}
void main(){if(texture2D(tZ,u).x>.99999){gl_FragColor=vec4(1.);return;}vec3 p=pos(u);vec2 e=px*1.5;vec3 r=pos(u+vec2(e.x,0.))-p,l=p-pos(u-vec2(e.x,0.)),a=pos(u+vec2(0.,e.y))-p,b=p-pos(u-vec2(0.,e.y));
 vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(a.z)<abs(b.z)?a:b));float D=-p.z,W=clamp(D*.022,.9,9.),g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),s=0.;
 for(int i=0;i<12;i++){float k=(float(i)+g)/12.,t=float(i)*2.399963+g*6.2832;vec2 o=vec2(cos(t),sin(t))*sqrt(k)*W*.5/D;vec3 q=pos(u+vec2(o.x*P[0][0],o.y*P[1][1]))-p;float d=length(q);s+=max(0.,dot(q,n)/max(d,1e-3)-.1)*(1.-smoothstep(W*.5,W*1.6,d));}
 gl_FragColor=vec4(vec3(clamp(1.-s*.2,0.,1.)),1.);}`);
  const mR=m(`varying vec2 u;uniform sampler2D tC;uniform vec2 px;uniform float con;void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);vec3 c=min(texture2D(tC,u+o*px).rgb,vec3(20.));s+=max(c-con,0.);}gl_FragColor=vec4(s*.25,1.);}`,{tC:{value:null},px:{value:new T.Vector2()},con:{value:0}});
  const mF=m(`varying vec2 u;uniform sampler2D tC,tA,b0,b1,b2;uniform vec2 px;uniform float rin;${POS}
void main(){vec3 c=texture2D(tC,u).rgb,a=texture2D(tC,u+vec2(px.x,0.)).rgb,b=texture2D(tC,u-vec2(px.x,0.)).rgb,d=texture2D(tC,u+vec2(0.,px.y)).rgb,e=texture2D(tC,u-vec2(0.,px.y)).rgb;
 vec3 lo=min(c,min(min(a,b),min(d,e))),hi=max(c,max(max(a,b),max(d,e)));c=clamp(c+(c-(a+b+d+e)*.25)*.5,lo,hi);
 if(rin>.5&&texture2D(tZ,u).x<.99999){float Z=pos(u).z,A=0.,W=0.;for(int i=0;i<9;i++){vec2 q=u+vec2(float(i%3)-1.,float(i/3)-1.)*px*2.;float w=exp(-abs(pos(q).z-Z)/(.015*-Z+.03))+1e-4;A+=texture2D(tA,q).x*w;W+=w;}A/=W;c*=mix(vec3(A),vec3(1.),smoothstep(.6,3.,dot(c,vec3(.33)))*.5);}
 c+=(texture2D(b0,u).rgb*.5+texture2D(b1,u).rgb*.3+texture2D(b2,u).rgb*.2)*.16;vec2 v=u-.5;c*=1.-dot(v,v)*.3;gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 gl_FragColor.rgb+=(fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00583))))-.5)/200.;}`,{tC:{value:gr.texture},tA:{value:ao.texture},b0:{value:br[1].texture},b1:{value:br[2].texture},b2:{value:br[3].texture}},true);
  // los programas preparados de antemano solo sirven si se arman para el mismo destino
  const ca=R.compileAsync.bind(R);R.compileAsync=(...x)=>{const a=R.getRenderTarget();R.setRenderTarget(gr);const q=ca(...x);R.setRenderTarget(a);return q};
  const pasa=(M,t)=>{Q.material=M;R.setRenderTarget(t);R.render(E,C)},t=new T.Vector2();
  return{destino:gr,baja(){const h=u.rin.value;u.rin.value=0;return!!h},render(S,cam){R.getDrawingBufferSize(t);if(gr.width!==t.x||gr.height!==t.y){gr.setSize(t.x,t.y);ao.setSize(t.x>>1,t.y>>1);br.forEach((b,i)=>b.setSize(Math.max(1,t.x>>i+1),Math.max(1,t.y>>i+1)))}
    R.setRenderTarget(gr);R.render(S,cam);u.px.value.set(1/t.x,1/t.y);u.iP.value.copy(cam.projectionMatrixInverse);u.P.value.copy(cam.projectionMatrix);if(u.rin.value)pasa(mA,ao);
    let q=gr;br.forEach((b,i)=>{mR.uniforms.tC.value=q.texture;mR.uniforms.px.value.set(.5/q.width,.5/q.height).multiplyScalar(i?2:1);mR.uniforms.con.value=i?0:1.6;pasa(mR,b);q=b});pasa(mF,null)}}}
