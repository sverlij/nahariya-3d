// Dos niveles con los mismos colores. alta: computadora. ligera: telefonos, o una computadora que fue lenta en los ultimos 7 dias
// Para probar: ?calidad=alta o ?calidad=ligera
const K='n3d-calidad',q=new URLSearchParams(location.search).get('calidad');let lenta=false;try{lenta=Date.now()-(+localStorage.getItem(K)||0)<6048e5}catch{}
export const alta=q==='alta'||q!=='ligera'&&!lenta&&!matchMedia('(pointer:coarse)').matches;
export const fueLenta=()=>{if(!q)try{localStorage.setItem(K,Date.now())}catch{}};
