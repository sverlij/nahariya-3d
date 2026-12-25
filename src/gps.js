// Ubicacion del telefono. No se guarda ni se envia a ningun lado: solo sirve para dibujar el punto en el mapa
const LON=35.0945,LAT=33.0065,KX=111320*Math.cos(LAT*Math.PI/180),KY=110900,G=Math.PI/180;
export const aXY=(lat,lon)=>[(lon-LON)*KX,(lat-LAT)*KY];
// rumbo en grados desde el norte, valido con el telefono acostado o levantado (suma del borde superior y la espalda)
export function rumboDe(a,b,c){const cz=Math.cos(a*G),sz=Math.sin(a*G),cx=Math.cos(b*G),sx=Math.sin(b*G),cy=Math.cos(c*G),sy=Math.sin(c*G);return(Math.atan2(-cx*sz-(cz*sy+sz*sx*cy),cz*cx-(sz*sy-cz*sx*cy))/G+360)%360}
export function crearGps({fija,falla}){
  const E={on:false,rumbo:null};let id=null,ult=null,aviso=false,brujula=false;
  const permitido=()=>'geolocation'in navigator&&isSecureContext&&(document.permissionsPolicy||document.featurePolicy)?.allowsFeature?.('geolocation')!==false;
  const mira=()=>{if(id===null)id=navigator.geolocation.watchPosition(ok,mal,{enableHighAccuracy:true,maximumAge:5000,timeout:20000})},deja=()=>{if(id!==null)navigator.geolocation.clearWatch(id);id=null};
  function ok({coords:c}){if(!E.on)return;const n=Date.now();if(ult&&c.accuracy>ult.r*3&&c.accuracy>40&&n-ult.n<12000)return; // una lectura mucho peor que la anterior se ignora un momento
    const[x,y]=aXY(c.latitude,c.longitude);ult={r:c.accuracy,n};if(!brujula&&c.speed>1&&c.heading>=0)E.rumbo=c.heading;fija({x,y,r:c.accuracy})}
  function mal(e){if(!E.on)return;if(e.code===1){apaga();falla(self===top?'gNo':'gMarco')}else if(!ult&&!aviso){aviso=true;falla('gSenal')}}
  const ev='ondeviceorientationabsolute'in window?'deviceorientationabsolute':'deviceorientation';
  const gira=e=>{const r=e.webkitCompassHeading??(e.absolute&&e.alpha!=null?rumboDe(e.alpha,e.beta,e.gamma):null);if(r!=null){brujula=true;E.rumbo=(r+(screen.orientation?.angle||0))%360}};
  function prende(){if(!permitido()){falla('gMarco');return false}E.on=true;E.rumbo=ult=null;aviso=brujula=false;mira();addEventListener(ev,gira);
    // iPhone y Chrome nuevo piden permiso para la brujula; sin el, el punto funciona igual pero sin direccion
    window.DeviceOrientationEvent?.requestPermission?.().then(r=>{if(r==='granted'&&E.on){removeEventListener(ev,gira);addEventListener(ev,gira)}}).catch(()=>{});return true}
  function apaga(){E.on=false;deja();removeEventListener(ev,gira)}
  document.addEventListener('visibilitychange',()=>{if(E.on)document.hidden?deja():mira()}); // no gasta bateria con la pagina oculta
  return{E,prende,apaga}}
