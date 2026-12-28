// Deshace la geometria comprimida por herramientas/compactar.py: decimetros enteros y diferencias entre puntos
const d=a=>{let x=0,y=0;for(let i=0;i<a.length;i+=2){a[i]=(x+=a[i])/10;a[i+1]=(y+=a[i+1])/10}return a};
export function abrir(D){for(const e of D.edificios)d(e[3]);for(const e of D.calles||[])d(e[1]);for(const k of['vias','mar','costa'])D[k]?.forEach(d);for(const c of D.canal||[])d(c[1]);for(const k of['verde','arena','vereda','suelo','senda','calzada'])for(const an of D[k])an.forEach(d);return D}
