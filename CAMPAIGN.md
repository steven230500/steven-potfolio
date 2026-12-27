# La bahía de Steven · plan de rediseño

## Fase 14 · Navegación y contenido inicial

La portada da paso a tres proyectos destacados, tres experiencias recientes, perfil profesional y contacto. Los demás proyectos y trabajos se despliegan bajo demanda. El filtro de tecnología siempre busca entre los siete proyectos. El perfil incluye habilidades y conserva los enlaces a `#about` y `#stack`. El CV completo conserva la trayectoria y los siete proyectos.

El acceso a Cartagena desde la portada conserva el progreso. El mapa, las misiones y los ajustes agrupan las funciones del juego. La música y el sonido se controlan dentro de la experiencia interactiva.

## Fase 13 · Diseño del portafolio

El portafolio y el CV comparten tres estilos de acción en `app/globals.css`. Usar `data-action="primary"` para la acción principal en dorado, `outline` para descargar o desplegar y `text` para enlaces secundarios. Mantener al menos 44 px de alto y 6 px de radio. El paisaje de la portada y el juego comparten azul, marfil y dorado en ambos temas.

Las secciones profesionales usan títulos sencillos, sin numeración ni navegación de capítulos. Cada proyecto muestra una captura, un resumen y su dominio. El detalle incluye operación, tecnologías y enlaces adicionales. Las misiones y los capítulos interactivos siguen disponibles en Cartagena.

## Fase 12 · Portafolio profesional

La portada da acceso directo a proyectos, experiencia, contacto y descarga del CV en el idioma elegido. Cartagena queda como recorrido opcional. Las fichas muestran el trabajo y sus enlaces antes de desplegar los detalles. La vista breve sigue disponible en `/cv?modo=resumen`.

Después de cambiar los datos del perfil, ejecutar `uv run scripts/generate-cv.py` con las dependencias de Node instaladas. Revisar las dos páginas de cada PDF y versionar ambos archivos de `public`. Validar con `pnpm build` y `node --test tests/release.test.mjs`.

## Objetivo y alcance

Un reclutador debe identificar a Steven, su oficio y cómo contactarlo en la primera pantalla. Quien quiera explorar puede recorrer cinco capítulos en orden libre, como en un RPG táctico. Sin pantalla de carga, registro, combate, puntos inventados ni contenido bloqueado. La referencia inspira la selección por turnos, el paisaje y la jerarquía de los menús; el mundo, los motivos y los sonidos son originales.

## Guion y arquitectura

1. **Portada, `#top`.** Bahía caribeña fantástica al atardecer, viajero con capa y ciudad amurallada. Nombre en serif de gran formato, profesión, menú de campaña y controles de idioma, tema y audio. La selección inicial apunta al trabajo. El enlace de contacto evita todo el recorrido.
2. **Proyectos, `#work`.** Abrir y cerrar expedientes con capturas, tecnologías, responsabilidades y enlaces reales. No esconder el dominio detrás de una interacción de juego.
3. **Experiencia, `#experience`.** Cronología de equipos y funciones. Mantener fechas y empleadores en texto seleccionable.
4. **Habilidades, `#stack`.** Agrupar herramientas por aplicación práctica, sin niveles ficticios.
5. **Perfil, `#about`.** Historia, ubicación, estudios, idiomas y disponibilidad.
6. **Contacto, `#contact`.** Correo visible y copiable, canales alternativos y regreso a la portada. No exigir permisos para leer la dirección.

## Sistema de interacción

- Mantener el documento HTML y sus anclas. El desplazamiento natural es la ruta de lectura; el menú es un atajo, no un segundo sitio. Cada capítulo ofrece continuidad al siguiente y retorno al índice. Conservar historial, enlaces profundos, ES/EN, metadatos y temas.
- En el índice, flechas cambian selección y Enter abre. Tab y Mayús+Tab mantienen el orden normal. Escape vuelve al índice desde un capítulo. No interceptar modificadores, escritura, diálogos o acciones de controles nativos. Mostrar el foco y diferenciar selección con forma además de color.
- Sonido desactivado al entrar. Sintetizar tonos cortos distintos al seleccionar y confirmar, solo tras autorización por gesto. El silencio o la falta de Web Audio nunca impiden navegar. Sin reproducción continua.
- Marfil y oro sobre azul tinta, ornamentos finos, ritmo editorial en los capítulos. Movimiento de respuesta breve, sin destellos ni cámara forzada. Respetar reducción de movimiento.
- Escritorio: texto a la izquierda, escena a la derecha. Móvil: reencuadrar la escena y permitir altura natural, controles de 44 px, instrucciones táctiles, sin depender de hover. En horizontal corta permitir scroll en vez de recortar.

## Entrega y verificación

1. Separar arte, sonido y capítulos en tareas independientes. Integrar portada y navegación en componentes cliente; no mover el contenido a un canvas ni introducir un motor de juegos.
2. Revisar en 320, 390, 768 y 1440 px: sin desbordamiento, foco no tapado, contraste de texto habitual ≥ 4.5:1, capítulos legibles y destinos táctiles separados. Probar ambos idiomas y temas, movimiento reducido y enlaces directos.
3. Recorrer con teclado y puntero: índice → proyecto abierto → siguiente capítulo → contacto → inicio. Comprobar retorno de foco, estado de audio, copia, enlaces y persistencia del idioma. Revisar consola, tipos y compilación por separado: la configuración de build omite errores TypeScript.
4. Corregir bloqueos antes de publicar. No desplegar en esta fase. Si falla una comprobación, registrar el límite y cómo repetirla.

## Auditoría de la primera entrega

Para repetirla, ejecutar `pnpm dev`, abrir `/` y empezar con el sonido en silencio. Las comprobaciones de navegador se hicieron en Chromium, no en dispositivos físicos.

| Prueba | Procedimiento y resultado observado |
| --- | --- |
| Reflujo | A 320×640, 390×844, 768×1024 y 1440×900, `scrollWidth` no superó `clientWidth`. A 320 px se ajustó la ilustración para que entrara el último enlace del menú. |
| Teclado | Desde la portada, ↓ y Enter enfocaron Experiencia. Esc volvió al índice. Tras regresar con el enlace de un capítulo, ↑ desde Proyectos seleccionó Contacto y Enter lo abrió. |
| Lectura | Siguiendo los enlaces desde Proyectos hasta Contacto y de vuelta, el fragmento y el foco coincidieron con cada destino. No se encontraron anclas sin destino. |
| Proyectos | Se activaron los siete botones y se contrastó `aria-expanded` con `inert` del panel correspondiente. |
| Preferencias | Se alternaron ES/EN, oscuro/claro y audio. Se comprobó el idioma en almacenamiento local y el estado del botón de sonido, no el volumen percibido. |
| Contacto | Se simuló `clipboard.writeText`: el texto coincidió con el correo visible y apareció «Correo copiado». No se enviaron mensajes. |
| Código | `pnpm exec tsc --noEmit`, `pnpm build` y `git diff --check` pasaron. ESLint directo con las configuraciones de Next y TypeScript pasó sobre los archivos TS/TSX modificados. `pnpm lint` aún invoca `next lint`, no disponible en esta versión; el análisis global directo encuentra errores previos fuera del cambio. |

Antes de publicar: probar Safari/iOS y Android reales, lector de pantalla, reducción de movimiento del sistema y sonido con altavoces. Medir contraste sobre el paisaje en ambas apariencias. No se ha certificado conformidad WCAG ni se ha desplegado.

## Mapa único de Cartagena

«Explorar Cartagena» abre el recorrido a pie. «Mapa de Cartagena y capítulos» y la brújula flotante de lectura enlazan a `/puerto?mapa=1`. Los dos accesos usan el mismo atlas que la tecla M, con los cuatro destinos, el clima y las leyendas. Cerrar el mapa devuelve al recorrido y elimina el parámetro. Si se recibe una misión válida, su enlace tiene prioridad.

«Capítulos del portafolio» abre el cuaderno dentro del atlas. Proyectos y Contacto corresponden a Los Pegasos, Experiencia a San Felipe, Habilidades al Archivo y Sobre mí a Getsemaní. Cada capítulo permite viajar a su zona o leer la sección original. Las flechas eligen capítulo y las teclas 1, 2 y 3 responden los retos con opciones. Contacto pide los cuatro últimos dígitos del teléfono publicado. No hace falta llamar. Escape vuelve de una escena al cuaderno.

El único faro se enciende después de las siete misiones de la ciudad. Los cinco retos de lectura y los siete tableros de Táctica son extras opcionales. El prólogo, las conversaciones, la ficha y la música siguen disponibles en el cuaderno. El tablero acepta tacto, ratón y teclado. Mantener el orden de `TACTICS_LEVELS` alineado con `projects`.

La partida `cartagena.walk.v1` guarda los retos en `chapters` y las rutas en `tactics`. Cuando estos campos faltan, se importan los valores válidos de `bay.seals.v1` y `bay.tactics.v1`. Las claves anteriores permanecen intactas. Una lista vacía guardada tras reiniciar el cuaderno tiene prioridad sobre los datos antiguos.

### Pruebas de regresión

- Abrir el atlas desde la portada y desde el diario. Recorrer las cuatro zonas y comprobar los enlaces de los cinco capítulos.
- Comprobar la importación de ambos formatos, la recarga después de un reto y el reinicio independiente del cuaderno.
- Probar la navegación con flechas, una respuesta equivocada y otra correcta, el campo numérico, la salida de una escena y las rutas tácticas.
- Girar la pantalla con el atlas, el cuaderno y Táctica abiertos. Confirmar foco visible y ausencia de desbordamiento horizontal a 320 px.

## Fase 5 · Publicación

El tablero ofrece cuatro direcciones táctiles en pantallas de hasta 768 px. La portada social usa una foto local de Cartagena y texto en español. El cambio de idioma se sincroniza entre pestañas; si falla el almacenamiento, se mantiene hasta recargar.

Antes de publicar, ejecutar `pnpm lint`, `pnpm typecheck`, `pnpm build`, `node --test tests/release.test.mjs` y `git status --short`. Incluir también los componentes, CSS, hooks y WebP nuevos: `git commit -am` no los recoge. Nunca incluir `.env`. ESLint usa configuración plana; cuatro incidencias previas en componentes auxiliares se reportan como advertencias, no como bloqueos.

**Servidor:** Docker con acceso de lectura a GHCR, Compose v2 con `--wait-timeout`, red externa `infra_infra_network` conectada al proxy y acceso SSH ya configurado. El flujo no instala software ni crea redes en producción. Verificar el acceso y guardar la referencia de la imagen en ejecución y copias privadas del Compose y `.env` anteriores antes del primer cambio.

**Publicación:** un push a `main` dispara `docker-publish`. La imagen pasa lint y build con validación de tipos. Si el commit sigue en la punta de `main`, `deploy` transfiere su Compose, descarga `sha-<SHA completo>` y espera hasta 90 s a que la portada responda con el identificador `hero-title`. Una ejecución superada se omite. Después verificar manualmente HTTPS en `stevenpatino.dev`, el mapa, Contacto y la imagen social; el chequeo interno no valida Caddy, DNS ni TLS.

**Recuperación manual:** si falla la salud, revisar `docker compose ps` y `docker compose logs --tail 80 app` en la carpeta de producción. Restaurar los archivos de la versión anterior y fijar la imagen conocida por su digest o etiqueta SHA disponible, nunca `latest`. Ejecutar `docker compose up -d --wait --wait-timeout 90` y volver a verificar HTTPS. No hay reversión automática.

**Auditoría local:** servidor standalone, Chromium y WebKit, cinco tamaños de pantalla, siete rutas de teclado, misión táctil directa y con botones, sellos, recarga, idioma, almacenamiento bloqueado y movimiento reducido. Compose validado con datos ficticios y simulación de salida correcta y fallida. No se ejecutó el motor Docker, GitHub Actions ni el servidor remoto.

## Cartagena a pie

Ejecutar `pnpm dev` y abrir `/puerto`. La portada incluye el acceso «Explorar Cartagena» y muestra el progreso al volver. La ruta está en el sitemap. Cada misión permite copiar un enlace directo, por ejemplo `/puerto?mision=ihabitar`. El enlace abre el barrio y dirige al jugador al proyecto sin transmitir los datos de su partida. El diario incluye un acceso a Contacto. Phaser se importa al montar el recorrido. El mapa es una interpretación de Cartagena, no una guía geográfica. El escenario combina Los Pegasos, la Torre del Reloj y La Bodeguita. La agencia de Reserday, los precios y horarios son ilustrativos. No hay pagos, llamadas a la API ni reservas reales.

Caminar con WASD, flechas, joystick o tocando el suelo; Shift para correr. E o Enter junto a un destino para interactuar. Los marcadores, el objetivo inferior y la ayuda también permiten ir directamente a Tomás, a la agencia o al otro barrio. Esc cancela la marcha o cierra el diálogo. La flecha superior izquierda vuelve al portafolio. M abre el mapa y J abre el diario. Ajustes y ayuda agrupa el idioma, el sonido opcional, el modo nocturno, la pausa ambiental y los destinos cercanos.

El cambio de zona funde los dos fondos durante 340 ms y conserva la iluminación. Con movimiento reducido o animaciones ambientales pausadas el cambio es inmediato. Para verificar, cruzar a pie y por viaje rápido, girar el dispositivo, probar de noche y abrir el diario durante una ruta. El joystick solo sigue al primer puntero y se centra al soltarlo, perder el foco, girar o abrir un diálogo.

La tecla M o el botón del mapa abre el viaje rápido entre Los Pegasos, Getsemaní, San Felipe y el archivo. El mapa indica la ubicación actual y respeta el modo nocturno. El viaje cancela el trayecto anterior y conserva los sellos.

Cada misión incluye una ficha técnica desplegable con una captura del proyecto, su despliegue, tecnologías y enlace. La captura se solicita al abrir la ficha. Al ganar un sello se puede seguir a la siguiente misión pendiente, con prioridad para la zona actual. Con siete sellos el botón abre el diario.

El paso de la Torre del Reloj conecta con la plaza de la Trinidad en Getsemaní. En Casa Añil se puede asignar una fuga a mantenimiento y resolverla con iHabitar. La solicitud y su recorrido técnico son ilustrativos. En la iglesia de la Trinidad, Introduce propone una simulación ficticia de cuatro señales de proyección con un cambio de última hora. Las siete misiones son independientes y se pueden repetir.

### San Felipe y el archivo

La salida de Getsemaní lleva a San Felipe. En la terraza, el túnel izquierdo abre la sala de mapas de What to do Cartagena. Cada ronda tiene una ruta de cuatro pistas. El túnel derecho baja a un archivo ficticio que se recorre a pie. La agenda de Casa Vida propone encontrar una cita, la botica de Reformar IPS plantea conectar un servicio de citas y el cofre de Grupo La Fe enseña a evitar que un anuncio identifique a los asistentes. Son simulaciones locales. El archivo y las estaciones son una interpretación artística para el juego.

La escalera sur vuelve a la terraza y la rampa del castillo lleva al puerto. En pantallas pequeñas, los tres accesos del archivo están en una fila bajo el encabezado. Para comprobar la transición entre escenarios, elegir el cofre desde Los Pegasos y regresar a Reserday desde el archivo. Pulsar Esc a mitad del trayecto debe cancelar también el siguiente tramo.

El libro de la barra superior abre el diario. Cada sello dirige al proyecto correspondiente, pasando por la puerta si hay que cambiar de barrio. Moverse manualmente o pulsar Esc cancela la ruta completa. Al completar los tres sellos del puerto y la plaza, el diario muestra una postal de la bahía. Al reunir los siete se puede alternar entre esa postal y la del castillo. La descarga genera en el navegador un PNG de 1200 × 800 de la postal seleccionada.

Para verificar, viajar a cada zona con el mapa, recargar y confirmar la posición. Abrir las siete fichas desde enlaces directos y girar la pantalla con la ficha abierta. Continuar de Reserday a iHabitar y comprobar que el enlace anterior desaparece de la barra de dirección. Descargar las dos postales y revisar sus imágenes.

Los guardados anteriores conservan las misiones ya completadas. Los cuatro sellos de San Felipe se guardan en el campo opcional `seals`. La clave local `cartagena.walk.v1` guarda el último barrio, la conversación con Tomás y las misiones completadas, no las respuestas ni las posiciones. Con almacenamiento bloqueado el progreso dura hasta salir o recargar.

### Vecinos y luz de la ciudad

El botón de luna o sol cambia la iluminación de las cuatro zonas. El día es el estado inicial. El cambio es manual para que se pueda explorar cualquier escena a cualquier hora. El puerto y la plaza tienen luz propia. Las misiones mantienen la misma dificultad.

Rosa, la vendedora junto al puesto del puerto, y Nico, el músico de la plaza, ofrecen pistas y rutas a los proyectos. Se puede tocar al personaje o al globo de diálogo, pulsar E al acercarse o elegirlo en el diario o en la ayuda. Sus saludos cambian al anochecer. El peatón es decorativo y se vuelve translúcido al pasar junto al jugador. En Ayuda se pueden pausar el paseo del peatón y los reflejos. El movimiento reducido del dispositivo tiene prioridad. Las dos preferencias se guardan en `cartagena.walk.v1` como `night` y `still`.

Para verificar, alternar la luz en cada barrio, girar la pantalla con una conversación abierta y recargar. Desde Rosa, llegar a Reserday. Desde Nico, llegar a Introduce y a iHabitar. Comprobar que el diario siga accesible aunque el personaje quede fuera de cámara.

La geometría está en `lib/harbor/plaza.ts`, en coordenadas de 1800 × 1200 referidas a los pies del personaje. Si cambia la ilustración, ajustar el contorno de la plaza y el muelle, las posiciones y el acceso a la agencia. Para verificar, recorrer los bordes, cancelar una ruta, entrar y salir con teclado y toque, simular una reserva de cuatro personas, validar el pase y volver a la portada.

Verificación responsive local con Playwright temporal: Chromium y WebKit, de 320×568 a 1440×900, incluidos cambios de orientación con el diálogo abierto. Comprobar que el canvas iguale al área visible, que los controles no se solapen y que solo los diálogos largos necesiten desplazamiento vertical. Probar una asignación incorrecta y luego Mantenimiento, girar durante el envío, resolver, completar las cuatro señales de Introduce, volver al puerto y recargar. Verificar la postal y elegir un proyecto del otro barrio desde el diario.

### Clima, leyendas y faro

En el mapa (M), elegir entre despejado, atardecer y lluvia. El atardecer apaga el modo nocturno. La lluvia también funciona de noche. El archivo es interior y conserva el clima elegido para la salida. La pausa ambiental y el ajuste de movimiento reducido dejan la lluvia estática.

Cada zona ofrece un acertijo que desbloquea una leyenda ficticia ilustrada. La colección de cuatro leyendas es opcional e independiente de los siete sellos. Con los siete sellos, abrir la misión final desde el diario y repetir la señal del barco para encender el faro. El clima, las leyendas y el faro se guardan con la partida anterior en `cartagena.walk.v1`.

Para verificar, probar un error y un acierto en cada acertijo, revisar una leyenda de otra zona y recargar. Confirmar que una partida anterior con siete sellos abre el faro sin repetir misiones. Comprobar que la señal incorrecta reinicia la secuencia y que al recargar tras ganar se mantiene la presentación.

### Llegada, interiores y logros

La primera entrada a `/puerto` muestra un velero durante cinco segundos. Se puede saltar, cerrar con Escape y volver a ver en Ajustes. Las partidas existentes, los enlaces a misiones, el enlace al mapa y la preferencia de movimiento reducido omiten la entrada automática.

En Reserday, Casa Añil y La Trinidad, abrir «Explorar el interior». La misión sigue montada mientras se investiga la escena. El campo `discoveries` de `cartagena.walk.v1` guarda solo los identificadores de los edificios con un secreto descubierto. El diario muestra cuatro logros calculados a partir de misiones, leyendas, interiores y faro. Con los tres secretos, el botón del mapa se convierte en una brújula dorada.

Comprobar el regreso a la reserva con la cantidad de pasajeros intacta, los tres hallazgos en el diario tras recargar y la restauración de una partida sin `discoveries`. Cambiar entre lluvia, despejado, atardecer y noche en el puerto y la plaza. Las poses y los saludos de los vecinos y la velocidad del peatón cambian sin desplazar los puntos de interacción.

### Caminatas y cámara de viaje

La línea de puntos muestra el tramo actual. El control inferior indica el destino final y permite cancelar incluso después de cambiar de barrio. También se cancela al caminar manualmente o con Esc.

Abrir la cámara desde el diario o con C. La captura usa la vista pausada del juego y reproduce el clima exterior. El marco añade el nombre del lugar y la firma. Desactivarlo para descargar la escena limpia. Probar la rotación con la vista previa abierta, la descarga en PNG y el regreso al mapa. Las fotos se generan localmente.

En Proyectos, elegir una tecnología para filtrar por la lista de cada proyecto. Limpiar el filtro debe restaurar el listado, la numeración y los expedientes abiertos.

### CV

La portada y el diario también enlazan a `/cv?modo=resumen`. Comprobar que los desplegables muestran la experiencia, que se puede pasar a todos los proyectos y que la impresión conserva el CV completo.

La cabecera, el diario y Contacto enlazan a `/cv`. La página usa los empleos y proyectos de `lib/content.ts`, sin cargar Phaser. Probar los dos idiomas y la impresión en A4, con experiencia en la primera página y proyectos en la segunda.

## Referencias de implementación

- [Square Enix, Final Fantasy Tactics](https://www.finalfantasytactics.com/): referencia de género, no fuente de recursos.
- [WAI, navegación con teclado](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/): separar movimiento local y navegación por Tab.
- [WCAG, reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html): lectura a 320 px sin desplazamiento lateral.
- [MDN, Web Audio](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices): iniciar contexto mediante gesto y ofrecer control explícito.
