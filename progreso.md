# Progreso: Nahariya en 3D

Última actualización: 29 de diciembre de 2026. Cómo está hecho y de dónde sale cada dato: `README.md`.

## Hecho
- Ciudad en 3D con calles, edificios, bulevar, canal y playa. Modo a pie con sonido, gente y tránsito. Día, atardecer y noche.
- 741 negocios con ficha (qué ofrecen, teléfono, WhatsApp, redes), 20 oficinas públicas, baños, parkings y escuelas.
- GPS y "Refugio más cercano", con los refugios y las 144 migunyot de las listas municipales.
- Cinco idiomas: español, hebreo, inglés, ruso y francés. Un enlace puede abrir en uno: `?lang=he`.
- Publicado en https://nahariya-3d.vercel.app y en https://sverlij.github.io/nahariya-3d/. Cada cambio en `main` se publica solo en las dos.
- Entrada con menos ruido visual: buscador con categorías e "Ir a", pocos carteles de lejos, caminar y vista a la derecha.
- Pieza en la vitrina de Nexlab (antes Bina Labs), en hebreo e inglés.
- Al compartir el enlace se ve una imagen de la ciudad con título. Ícono propio, y se puede guardar en la pantalla del teléfono como aplicación.

## Falta
- Probar la nueva entrada en un teléfono real y que un nativo lea sus textos en hebreo, ruso y francés.
- Que lean los textos una persona que hable ruso y otra que hable francés, sobre todo el aviso de alarma.
- Confirmar en la calle los refugios de punto aproximado y los que no tienen punto.
- Opcional: sumar menús desde las páginas de los negocios. Horarios: hechos los que se pudieron leer (29/12/2026); releer cada tanto.

## Reglas
- Los refugios son información de seguridad: nunca inventar un punto ni una dirección.
- Es independiente del Portal de Nahariya: no tocar ese proyecto desde aquí.
- Todo texto nuevo va en los cinco idiomas.
- Antes de trabajar: `git pull`. Al terminar: guardar y subir a `main`.

28/12/2026 · Claude Code · Fase 1 (centro) terminada en la rama local `fase-1-centro`, sin subir ni publicar. Estilo juguete, árboles de adorno, cinco lugares emblemáticos (estación, torre de agua, muelle, Casa Lieberman, municipalidad), carga por partes (centro primero) y créditos completos en el teléfono. Medido en Edge con teléfono simulado, CPU x4 y 9 Mbps: primera vista de 11,9 a 4,35 s; entrada de 43 a 56 FPS; a pie de 39 a 47. Sin errores en consola. Falta: Android real, foto de la municipalidad para su fachada, revisión nativa de los textos nuevos, y bajar de 4 s. Siguiente: aprobación de Marcos y Fase 2 (negocios y vista de lista).

28/12/2026 · Claude Code · Fase 2 (negocios) terminada en la rama local `fase-2-negocios`, sin subir ni publicar. Figura 3D e icono por categoría, ficha con horario, abierto ahora, teléfono, WhatsApp e idiomas («sin confirmar» cuando falta), filtros de abierto ahora e idioma, enlace propio con WhatsApp y QR, planilla de n8n conectada y vista de lista sin 3D. Probado en Edge con teléfono simulado, cinco idiomas, sin errores; QR leído con OpenCV; la unión con la planilla se probó con datos de prueba porque la API devuelve cero negocios. Primera vista 4,65 s (CPU x4, 9 Mbps). Falta: restaurar la planilla, Android real, revisión nativa de textos. Siguiente: aprobación de Marcos y Fase 3 (buses).

28/12/2026 · Claude Code · Fase 2 aprobada por Marcos. Fase 3 (vida) terminada en la rama local `fase-3-vida`, sin subir ni publicar. Buses y trenes reales de Open Bus (Hasadna, CC BY-SA 4.0) por una función con caché de un minuto, movimiento suavizado sobre las calles, ficha con línea, destino y hora del dato, seguimiento, avisos de falla, datos viejos y sin buses, tren según horario rotulado, luz según el sol. Probado en Edge con teléfono simulado: datos reales, fuente caída (también ocurrió de verdad), noche y hebreo, sin errores. El tren real se probó con posiciones reales guardadas. Primera vista 4,65 s (CPU x4, 9 Mbps). Falta: probar la función en Vercel, Android real, revisión nativa de textos. Siguiente: aprobación de Marcos y Fase 4.

28/12/2026 · Claude Code · Fase 3 aprobada por Marcos. Fase 4 (escalar), parte local terminada en la rama `fase-4-escalar`, sin subir ni publicar. Barrios en cinco zonas y 11 barrios con nombre, página para que un negocio proponga cambios, panel de aprobación con clave, estadísticas anónimas por negocio. Probado el ciclo completo en local (proponer, revisar, publicar, verlo en el mapa) y las pruebas de las fases 2 y 3, sin errores. Primera vista 4,65 s (CPU x4, 9 Mbps). Falta, con permiso de Marcos: crear en n8n tres tablas y un flujo privado con aviso por Telegram, poner tres claves en Vercel y publicar. También: restaurar la planilla, Android real, revisión nativa de textos.

28/12/2026 · Claude Code · Almacén de la Fase 4 activado con permiso de Marcos, mapa sin publicar. Tres tablas y un flujo privado en n8n con aviso por Telegram, y tres variables de producción en Vercel. Ciclo completo probado desde local contra el n8n real: proponer, aprobar, contar, deshacer y rechazar claves malas; datos de prueba retirados. `vercel build` pasa con Node 24 local e incluye los archivos necesarios. Falta: publicar y probar en Vercel, reconectar Google Drive en n8n, Android real, revisión nativa de textos.

28/12/2026 · Claude Code · Lugares reales según las fotos de Marcos (dice tener autorización para usarlas en este proyecto), en la rama local `fotos-centro`, **sin subir ni publicar**. Nuevos o rehechos: municipalidad, Arena, hotel Madison, cartel «I ❤ NHR», juegos y toldos (ubicación aproximada), canal con piedra y barandas, torre de agua, barco, andenes y tren. Ciudad más blanca. Seis fotos en las fichas. Probado en Edge con teléfono simulado: fichas en es, he, ru y fr, toques, noche y a pie, sin errores de página. Rendimiento igual al publicado (CPU x4, 9 Mbps: primera vista 3,6 a 4,0 s; 41 a 50 FPS). Falta: aprobación de Marcos, Android real, y ubicación exacta del cartel, los juegos y las sombrillas del bulevar.

28/12/2026 · Claude Code · **Publicada la versión con lugares según las fotos** con permiso de Marcos (commit 303c2e3) en Vercel y GitHub Pages. Versión anterior: 1f97001. Probada en los dos sitios.

Decisiones de esta tanda (28/12/2026):
- Fotos: Marcos indicó tener autorización para usarlas en este proyecto. Seis se muestran en las fichas, sin nombre de autor porque no se conoce; agregarlo si la autorización lo pide. El resto sirvió solo como modelo.
- Cartel «I ❤ NHR», juegos con velas y toldos de la playa: ubicación deducida de fotos aéreas, sin confirmar. La ficha del cartel dice «ubicación aproximada».
- Sombrillas verdes del bulevar: no se pusieron porque no se sabe dónde están. Tampoco se usó una foto del muelle, por dudas sobre el lugar.
- Arena: horario «sin confirmar». Hotel Madison: su frente se pasó al lado sur, según la foto.
- La municipalidad y el Madison se dibujan en `src/emblemas.js` (`PROPIOS`), no con los edificios de la ciudad.

28/12/2026 · Claude Code · A pedido de Marcos, tocar una calle muestra un letrero con su nombre, su nombre en hebreo y otra calle cercana, desde el aire y a pie. Si la calle no tiene nombre en los datos, lo dice y nombra la más cercana; los empalmes y rotondas toman el de su avenida. En la rama local `tocar-calles`, **sin publicar**. Probado en Edge con teléfono simulado: 126 de 126 calles con nombre correctas, también a pie y en hebreo, sin errores. Límite: los pasajes y accesos a estacionamientos casi nunca tienen nombre. Falta: aprobación de Marcos.

29/12/2026 · Claude Code · A pedido de Marcos, el mapa pasa del estilo juguete a un **estilo realista**, **publicado** con su permiso en Vercel y GitHub Pages. Versión anterior: c298938. Luz del cielo, color de fotografía, fachadas con revestimientos y desgaste, árboles con hojas, mar con orilla y espuma, autos nuevos, pasto con grano, atardecer y noche rehechos. Dos niveles: alta en computadoras y ligera en teléfonos, elegidos solos. Las figuras de los rubros sobre los locales se ven volando y se ocultan a pie. Probado en Chromium sin tarjeta gráfica, los dos niveles: cinco idiomas, buscador, fichas, refugio más cercano con su línea roja, GPS simulado, caminar, tocar el mapa y cambios de luz, sin errores de página. Costo por imagen de la ligera frente a la publicada: 10 % más desde el aire y 20 % más a pie. Falta: Android real y fachadas del bulevar según fotos.

29/12/2026 · Claude Code · A pedido de Marcos, **horarios de 22 negocios** (25 fichas) leídos en la página propia de cada uno, **publicados** con su permiso en Vercel y GitHub Pages (commit 09be004). Versión anterior: 7ea8757. La ficha muestra la fuente con enlace y la fecha de consulta. Cuando la hora depende del Shabat o de «los últimos clientes», dice «Hoy la hora varía» en vez de cerrado, y el filtro «Abierto ahora» no lo cuenta. Probado: cálculo de abierto y cerrado en 28 momentos de la semana, fichas en los cinco idiomas, lista, filtro, propuesta y mapa en alta y ligera, sin errores.

Decisiones de esta tanda (29/12/2026):
- Solo la página del negocio o de su cadena para esa sucursal, con dirección o teléfono que coincidan. Las guías se contradicen y Google Maps no permite copiar sus horarios.
- King Kong: sus dos páginas difieren de domingo a miércoles; se puso la hora en que las dos coinciden (dom a mié 23:00).
- Páginas viejas: Swell (mayo de 2023) y Yesh Po Pizza (agosto de 2024). Conviene confirmarlas por teléfono.
- Quedan «sin confirmar» porque su sitio no deja leerlo o no lo dice: Aroma, Super-Pharm, correo, Icon Fitness, biblioteca, Mizrahi, Landwer (su página no da horas para Nahariya). Se pueden sumar con una foto del cartel de la puerta.

29/12/2026 · Claude Code · A pedido de Marcos se agregaron tres lugares que faltaban, con ubicación, dirección y horario de su página oficial: Opticana (HaGaaton 21), banco Leumi (Weizman 64) y McDonald's Gaaton. Ahora son 899 lugares; los 896 anteriores conservan su enlace. **Publicado** con su permiso.
- El McDonald's se llama «Gaaton» por la estación de servicio, que está en la entrada sur, no en el bulevar. Va sin vidriera porque no se sabe en qué edificio está.
- El punto de Leumi es el que da el banco y cae en la esquina de Weizman y HaGaaton.

29/12/2026 · Claude Code · A pedido de Marcos se sumó la guía de **servicios religiosos de NANA** (nana.org.il/religious-services), **publicada** con su permiso en Vercel y GitHub Pages. Versión anterior: e870619. Categoría nueva «Religión y ayuda» con 73 lugares, 54 con punto en el mapa: sinagogas, mikves, guenizá, oficinas y gmajim. Fichas, búsqueda y filtros en cinco idiomas. Los demás lugares no cambiaron.

Decisiones de esta tanda (29/12/2026):
- Si NANA y el Consejo Religioso difieren, manda el Consejo: horarios de mikves de invierno y verano, mikve Ussishkin y mikve central de hombres cerradas por reformas, nueve puntos de guenizá. De su web salió también la mikve de mujeres Trumpeldor, que NANA no trae.
- No se pusieron: las horas de «apertura» de sinagogas que NANA tomó de otras guías (no son horarios de rezo), el punto de guenizá de Yeshurun 9 (no está en la lista oficial) y «Abraham Synagogue» (sin dirección).
- No se copiaron nombres ni celulares de encargados de sinagogas y mikves: la ficha enlaza la lista oficial, que tiene 78 sinagogas.
- 23 puntos son aproximados y la ficha lo avisa. 19 no tienen punto: falta la dirección, no se pudo ubicar o quedan fuera de la zona dibujada.
- Dos repetidos se unieron con su ficha buena y sus enlaces viejos siguen abriendo: `synagogue-5bbe` y `judaica-f2ec`.
- Sin comprobar: la página municipal de Cultura y Judaísmo (nahariya.muni.il/396), que no respondió desde aquí.
