# Nahariya en 3D

Maqueta 3D navegable de Nahariya. Proyecto independiente del Portal de Nahariya (mapa isométrico).
Publicada en https://nahariya-3d.vercel.app (Vercel, conectado a este repositorio) y en https://sverlij.github.io/nahariya-3d/. Cada cambio en `main` se publica solo en las dos.
Sitio estático: sin compilación ni servidor propio. Necesita servirse por HTTP (no abre con doble clic).

    python -m http.server 8000     # y abrir http://localhost:8000

- `index.html`, `src/` : la página. `ciudad.js` construye la maqueta, `main.js` cámara, buscador y fichas, `caminar.js` el modo a pie, `gente.js` las personas, `arboles.js` los árboles, `emblemas.js` los lugares emblemáticos, `datos.js` descomprime la ciudad, `luz.js` el día, atardecer y noche, `sonido.js` pasos y ambiente (generados, sin archivos), `gps.js` la ubicación del teléfono (no se guarda ni se envía; pide HTTPS), `ruta.js` el camino a pie más corto, `texturas.js` los materiales, `textos.js` los textos en cinco idiomas (es, he, en, ru, fr). La página abre en el idioma del enlace (`?lang=ru`), en el último elegido, en el del teléfono o en español.
- `data/ciudad.json`, `data/lugares.json` : generados, no editar a mano. La página no baja `ciudad.json`: baja `data/centro.json` (lo que se ve al entrar) y después `data/zonas/*.json` (los demás barrios), comprimidos por `herramientas/compactar.py`.
- `data/arboles.json` : árboles **de adorno**, no un inventario; los planta `herramientas/arboles.py` solo en suelo libre. Orden: `preparar.py`, `arboles.py`, `compactar.py`.
- `data/enlaces.json` : enlace propio de cada lugar (`?n=golda`; servicios `?n=s-arnona`, emblemáticos `?n=e-torre`), en el orden de `lugares.json`. Lo genera `herramientas/enlaces.py`, siempre después de `negocios.py`. **No borrar `fuentes/enlaces.json`**: guarda los enlaces ya repartidos o impresos en un QR.
- `lista.html`, `src/lista.js` : la misma información sin 3D. Se abre sola si no hay WebGL. Comparte con el mapa `src/negocios.js` (datos, horarios, búsqueda, filtros, planilla) y `src/ficha.js` (fichas y compartir). `src/qr.js` dibuja el QR sin servicios externos y `src/letreros.js` la figura 3D de cada rubro.
- Planilla de negocios: el mapa la lee por n8n al abrir y manda sobre los datos públicos. Para unir una fila con un local del mapa, poner en `id` el final de su enlace (`golda`); si no, se une por teléfono o nombre cuando hay un solo candidato. Si no coincide con ninguno, la ficha sale en buscador y lista, sin punto en el mapa.
- `api/buses.mjs` : función de Vercel (sin claves) que pide a Open Bus Stride, de Hasadna, las posiciones de buses y trenes dentro del mapa. Guarda la respuesta 60 s en la caché; los navegadores nunca consultan a Hasadna. Datos con licencia CC BY-SA 4.0: mantener la atribución. La copia de GitHub Pages usa la función de Vercel.
- `src/transito.js`, `src/vida.js` : reproducen el recorrido real con el atraso de la fuente (unos 14 min) y lo dicen en pantalla. Con datos de más de 25 min no se dibuja ningún bus. El tren por horario aparece solo si no hay posiciones, rotulado. `data/trenes.json` es una copia del horario oficial (vence el 11/1/2027); el del portal la reemplaza al llegar.
- `marca/` : ícono (`icono.svg`, la torre de agua; los PNG salen de él) y `compartir.jpg`, la imagen que muestran WhatsApp y otras redes. `manifest.webmanifest` permite guardar el mapa en el teléfono como aplicación. WhatsApp guarda la imagen por un tiempo: si se cambia, conviene darle otro nombre de archivo.
- Estilo realista, con dos niveles de calidad (`src/calidad.js`). **Alta**, en computadoras: reflejos del cielo, sombra en los rincones, resplandor y nitidez (`src/acabado.js`). **Ligera**, en teléfonos y tabletas o si una computadora fue lenta en los últimos 7 días: los mismos colores con cuentas más simples. Para comparar: `?calidad=alta` o `?calidad=ligera`.
- `src/agua.js` : mar y canal, con orilla clara y espuma según la distancia a la costa. `src/autos.js` : los autos, uno detallado para verlo de cerca y otro simple para lejos. `src/texturas.js` y `desgaste` en `src/ciudad.js` : paredes, pasto y asfalto con manchas; todo se dibuja al abrir, no se descarga ninguna imagen.
- Luz: por defecto sigue el sol real de Nahariya. Para probar otra hora: `?sol=2026-12-28T18:00:00Z`.
- Servidor local con `/api`: `node herramientas/servidor.mjs 8137`.
- `data/zonas.json`, `data/zonas/` : los demás barrios, en cinco zonas que llegan según dónde se mira. Con ahorro de datos o poca memoria, solo al acercarse. Para sumar una zona, agregar una línea en `ZONAS` de `herramientas/compactar.py`. Nombres de barrios: OpenStreetMap (`fuentes/barrios.json`).
- `propuesta.html` : un negocio propone cambios a su ficha (`?n=golda`). `panel.html` : Marcos aprueba, rechaza o deshace, y ve las estadísticas. `src/valida.mjs` tiene las reglas, comunes a la página y al servidor.
- `api/propuesta.mjs`, `api/panel.mjs`, `api/fichas.mjs`, `api/cuenta.mjs` : servidor. Los datos se guardan fuera del repositorio, en un webhook privado. Variables de entorno: `ALMACEN_URL`, `ALMACEN_CLAVE` y `PANEL_CLAVE` (16 letras o más). **Sin ellas, propuestas y estadísticas quedan apagadas y el mapa funciona igual.**
- El webhook recibe `POST {op, datos}` con el encabezado `x-clave` y responde `{ok:true, r}`. Operaciones: `propuesta.nueva`, `propuesta.lista`, `propuesta.resuelve` (borra la propuesta y su contacto), `ficha.lista`, `ficha.guarda`, `ficha.quita`, `cuenta.suma` (`{dia, l:[[enlace, acción, cantidad]]}`) y `cuenta.lista` (`{desde}`, devuelve `[día, enlace, acción, cantidad]`).
- El flujo de n8n compara la huella SHA-256 de `ALMACEN_CLAVE`. Si se cambia la clave en Vercel, hay que actualizar esa huella en el paso «Clave correcta». El flujo no guarda ejecuciones, para no dejar copias de los contactos.
- Privacidad: las estadísticas son sumas por día, negocio y botón. No se guardan cookies, identificadores ni direcciones, y no se cuenta a quien pide no ser seguido.
- `data/emblemas.json` : los lugares emblemáticos (posición, ficha en cinco idiomas y fuente de cada dato). Se edita a mano; su forma está en `src/emblemas.js`.
- Con `?debug` en la dirección se ven los errores de shaders en la consola; sin eso no se revisan, para cargar más rápido.
- `data/servicios.json` : directorio municipal y de gobierno en cinco idiomas (20 servicios, sus edificios y emergencias). Se edita a mano. Fuente: NANA News, nana.org.il/government-municipal-services, verificado por ellos el 31-07-2026. Al cambiar un edificio (`sitios`) hay que correr `preparar.py`; los textos, teléfonos y horarios se toman directo.
- `data/refugios.json` : los 160 refugios de la lista municipal, con `q` = 2 punto comprobado, 1 aproximado, 0 sin punto confiable. Lo genera `herramientas/refugios.py` desde `fuentes/refugios.json`; ahí se anotan las correcciones a mano (`MANO`). Es información de seguridad: ante la duda, `q=0`.
- `data/negocios.json` : rubro, lo que ofrece, correos, Facebook, WhatsApp y otros enlaces de los negocios, en el mismo orden que `lugares.json`. Lo genera `herramientas/negocios.py` y hay que correrlo siempre después de `preparar.py`. Los rubros mal puestos por la fuente se corrigen en `COR`. Lo que ofrece sale del nombre del negocio (`CHIPS`), de OpenStreetMap o de NANA: no se inventa. Horarios, menús y opiniones no están en los datos abiertos; la ficha abre Google para eso.
- `data/migunyot.json` : las 144 migunyot (casetas de hormigón en la calle) de la lista municipal. La lista no trae coordenadas: la tabla de `herramientas/migunyot.py` guarda el punto deducido de cada una, su dirección y el lugar en español, hebreo e inglés. Para corregir una caseta se cambia su línea y se vuelve a correr. `fuentes/migunyot.json` guarda el texto original.
- `herramientas/idiomas.py` : ruso y francés de los rubros, lo que ofrecen los negocios y los lugares de las migunyot. La clave es el texto en español: si se agrega un rubro o un lugar nuevo hay que sumar aquí su traducción, o el programa se detiene y avisa.
- `data/caminos.json` : red de calles y sendas para ir a pie. La genera `herramientas/caminos.py`.
- `data/alturas.json` : pisos corregidos a mano `{id: pisos}`. Pegar aquí lo que entrega el botón "Copiar correcciones".
- `data/arreglos.json` : corregir la categoría de un lugar u ocultarlo.
- `herramientas/descargar.py` baja los datos a `fuentes/` (Overture y OpenStreetMap por Overpass); `herramientas/preparar.py` genera `data/` (requieren pyarrow, geopandas); `herramientas/direcciones.py` corrige fichas mal ubicadas usando su dirección.

## Pantalla de entrada
- El buscador es la única puerta: sin escribir muestra las 11 categorías e "Ir a"; al elegir una, el mapa muestra solo esa y queda una etiqueta para quitarla.
- De lejos se rotulan cinco puntos de referencia (`HITOS` en `main.js`); los negocios aparecen al acercarse (`CERCA`) o al elegir una categoría.
- Botón rojo de refugio: apagado a pedido, sin emergencia vigente. Para tenerlo siempre a la vista, `ALERTA=true` en `main.js`.

## Qué es real y qué es estimado
- Real: contornos de edificios, calles y su sentido, costa, canal, vías, cruces, semáforos, paradas, negocios (Overture Maps 2026-12-16: OpenStreetMap, Microsoft, Meta). Escuelas, baños, agua, estacionamientos, plazas y miradores: OpenStreetMap, diciembre 2026.
- Refugios: lista municipal de marzo de 2026 leída en miklat.co.il (el sitio municipal no responde a conexiones desde fuera). Los puntos salen de la dirección y se comprobaron contra la calle: 129 bien, 20 aproximados, 11 sin punto (solo dirección). Falta confirmarlos en la calle.
- Migunyot: lista municipal copiada de https://www.nahariya.muni.il/1001/ en diciembre de 2026, traducida al inglés por el navegador. Los nombres de calles y los textos en hebreo se reconstruyeron. 43 con referencia clara, 64 aproximadas, 37 sin punto. Falta confirmarlas en la calle.
- Sin punto exacto: unas 30 fichas que la fuente dejó en el centro genérico (campo 12 = 1); no llevan globo y su botón busca la dirección.
- Estimado: casi todas las alturas, fachadas, balcones, puertas, techos, alumbrado, bancas, árboles, autos, tren y peatones; el lugar del cartel «I ❤ NHR», los juegos con velas y los toldos de la playa (según fotos aéreas); el lugar exacto de cada vidriera en su fachada.

Fotos: municipalidad, torre de agua, estación, Arena, hotel Madison y cartel se modelaron con fotos aportadas por Marcos, que indicó tener autorización para este proyecto. Seis se muestran en las fichas (`fotos/`, se bajan al abrir cada una; lista en `src/ficha.js`). No están cubiertas por la licencia del código ni de los datos.

Licencias: edificios y calles bajo ODbL; hay que mantener visible el crédito a OpenStreetMap y Overture.
