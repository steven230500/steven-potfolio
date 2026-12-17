# La bahía de Steven · plan de rediseño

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

## Segunda fase: mapa de la bahía

«Explorar mapa» abre un diálogo desde la portada. Durante la lectura aparece un acceso flotante. Los cinco destinos son Puerto de los Oficios (Proyectos), Ciudadela del Tiempo (Experiencia), Molino de los Vientos (Habilidades), Observatorio del Norte (Sobre mí) y Faro de la Bahía (Contacto). El mapa es opcional; siguen disponibles los enlaces directos.

La ilustración WebP de 1024 × 1024 (307 KiB) se solicita al abrir el mapa. Las posiciones de los botones están en `world-map.tsx`; el camino de los pies del viajero está en `traveler.tsx`. Al sustituir la ilustración, revisar ambas series de coordenadas porcentuales. La música original dura 16 compases (~55 segundos) antes de repetirse y se controla por separado de los efectos. No se inicia al entrar ni guarda autorización entre visitas.

### Pruebas de regresión

1. Abrir el mapa con Tab y Enter. El foco debe caer sobre el destino actual. Las cuatro flechas recorren el itinerario; Escape cierra y devuelve el foco al control de origen. Comprobado en Chromium.
2. Tocar cada marcador y abrir su capítulo. Verificar fragmento, foco, desaparición del diálogo y reapertura desde el control flotante. Los cinco destinos pasaron. Repetir en inglés y comprobar las etiquetas; se verificó la traducción del mapa y de su acción principal.
3. Comprobar que no se recortan mapa ni controles. Sin desbordamiento del diálogo en las mediciones a 320×568, 320×640, 390×844, 768×1024, 844×390 y 1440×900. Botones de destino de 44 px. La preferencia de movimiento reducido simulada en JavaScript omitió el desplazamiento del viajero y la transición de página.
4. Activar música dejando efectos apagados. Se verificó la independencia de los estados en navegador. Ciclo, pausa en segundo plano y limpieza comprobados con dobles de prueba. Pendiente escuchar en equipos físicos y probar la preferencia de movimiento a nivel de sistema.
5. `pnpm exec tsc --noEmit`, `pnpm build`, ESLint directo de los seis archivos TypeScript de la fase y `git diff --check` pasaron. No se corrigieron los problemas globales de lint de la primera fase. Estas pruebas de navegador son interactivas, no una suite persistente de CI.

## Tercera fase: Enciende el faro

En la portada, «Jugar en el mapa» («Jugar» en móvil estrecho) inicia la misión opcional. Cada destino propone una decisión basada en el contenido profesional. El faro pide una clave de cuatro dígitos que se encuentra en Contacto. Las pistas no requieren llamar ni enviar datos. El orden es libre y abrir un capítulo no consume ni regala sellos.

Usar flechas para moverse, 1/2/3 para responder, o pulsar las opciones. Enter sobre el marcador seleccionado abre el capítulo. Los campos de texto conservan sus propias teclas. Al resolver un reto suena una señal si los efectos están activos. El quinto sello enciende el faro y desbloquea el epílogo, el mapa nocturno y el selector día/noche. Reiniciar requiere confirmar que se borrarán los sellos.

El guardado local `bay.seals.v1` solo contiene identificadores de capítulos completados. No almacena respuestas, claves ni datos personales. Si el almacenamiento está bloqueado se conserva la partida hasta recargar. Para actualizar los retos, revisar `beacon-quest.tsx` cuando cambie el contenido del portafolio.

**Verificación:** ejecución local temporal de Playwright en Chromium y WebKit a 320×568, 390×844, 768×1024, 844×390 y 1366×850. Sin desbordamiento del panel inicial. Se probaron respuesta incorrecta, pista, teclas numéricas, cinco sellos, recarga parcial y completa, cambio de iluminación, cancelar y confirmar reinicio, inglés y acceso directo al capítulo. Chromium también se probó con almacenamiento corrupto y bloqueado. No se añadió una dependencia ni una suite de CI.

## Fase 4 · Rutas de la bahía

Desde el mapa se puede elegir Prólogo, Hablar, Ficha o Táctica. El prólogo es opcional. Steven, Mauro y Tomás ofrecen cinco conversaciones según la isla y una pista por destino. La ficha muestra el equipo real y los dos contadores independientes. Escape regresa al mapa y devuelve el foco al control de origen. Otro Escape cierra el mapa.

Táctica carga el tablero bajo demanda. Cada proyecto tiene un recorrido ilustrativo de su arquitectura, no un diagrama de producción. Mantener el orden de `TACTICS_LEVELS` alineado con `projects`. Tocar casillas contiguas o enfocar el tablero y usar flechas; atravesar las paradas numeradas en orden y terminar en el destino. Retroceso deshace y R reinicia la ruta actual. Se acepta cualquier ruta válida. El progreso `bay.tactics.v1` guarda dominios de misiones completadas, no movimientos parciales. Si falla la escritura se conserva en memoria hasta recargar. Borrar los sellos del faro no borra misiones.

El mapa permite pausar el ambiente y respeta movimiento reducido. La música es opcional, varía por isla y añade una coda al reunir los sellos. Los efectos se habilitan por separado.

**Verificación local:** Playwright temporal en Chromium y WebKit, 320×568, 390×844, 768×1024, 844×390 y 1366×850. Mapa inicial sin desbordamiento; las escenas largas permiten desplazamiento vertical en pantallas bajas. Se comprobaron las siete soluciones por teclado, una ruta táctil con almacenamiento bloqueado, persistencia tras recarga, foco al volver, pausa, idioma, música y regresión de los cinco sellos. Compilación, TypeScript y ESLint directo sobre los módulos de fase 4 pasaron. No incluye dispositivos físicos, lector de pantalla ni evaluación auditiva. Las pruebas temporales no forman parte de CI.

## Fase 5 · Publicación

El tablero ofrece cuatro direcciones táctiles en pantallas de hasta 768 px. La portada social usa una foto local de Cartagena y texto en español. El cambio de idioma se sincroniza entre pestañas; si falla el almacenamiento, se mantiene hasta recargar.

Antes de publicar, ejecutar `pnpm lint`, `pnpm typecheck`, `pnpm build` y `git status --short`. Incluir también los componentes, CSS, hooks y WebP nuevos: `git commit -am` no los recoge. Nunca incluir `.env`. ESLint usa configuración plana; cuatro incidencias previas en componentes auxiliares se reportan como advertencias, no como bloqueos.

**Servidor:** Docker con acceso de lectura a GHCR, Compose v2 con `--wait-timeout`, red externa `infra_infra_network` conectada al proxy y acceso SSH ya configurado. El flujo no instala software ni crea redes en producción. Verificar el acceso y guardar la referencia de la imagen en ejecución y copias privadas del Compose y `.env` anteriores antes del primer cambio.

**Publicación:** un push a `main` dispara `docker-publish`. La imagen pasa lint y build con validación de tipos. Si el commit sigue en la punta de `main`, `deploy` transfiere su Compose, descarga `sha-<SHA completo>` y espera hasta 90 s a que la portada responda con el identificador `hero-title`. Una ejecución superada se omite. Después verificar manualmente HTTPS en `stevenpatino.dev`, el mapa, Contacto y la imagen social; el chequeo interno no valida Caddy, DNS ni TLS.

**Recuperación manual:** si falla la salud, revisar `docker compose ps` y `docker compose logs --tail 80 app` en la carpeta de producción. Restaurar los archivos de la versión anterior y fijar la imagen conocida por su digest o etiqueta SHA disponible, nunca `latest`. Ejecutar `docker compose up -d --wait --wait-timeout 90` y volver a verificar HTTPS. No hay reversión automática.

**Auditoría local:** servidor standalone, Chromium y WebKit, cinco tamaños de pantalla, siete rutas de teclado, misión táctil directa y con botones, sellos, recarga, idioma, almacenamiento bloqueado y movimiento reducido. Compose validado con datos ficticios y simulación de salida correcta y fallida. No se ejecutó el motor Docker, GitHub Actions ni el servidor remoto.

## Cartagena a pie

Ejecutar `pnpm dev` y abrir `/puerto`. La portada incluye el acceso «Explorar Cartagena» y muestra el progreso al volver. La ruta está en el sitemap. Cada misión permite copiar un enlace directo, por ejemplo `/puerto?mision=ihabitar`. El enlace abre el barrio y dirige al jugador al proyecto sin transmitir los datos de su partida. El diario incluye un acceso a Contacto. Phaser se importa al montar el recorrido. El mapa es una interpretación de Cartagena, no una guía geográfica. El escenario combina Los Pegasos, la Torre del Reloj y La Bodeguita. La agencia de Reserday, los precios y horarios son ilustrativos. No hay pagos, llamadas a la API ni reservas reales.

Caminar con WASD, flechas, joystick o tocando el suelo; Shift para correr. E o Enter junto a un destino para interactuar. Los marcadores, el objetivo inferior y la ayuda también permiten ir directamente a Tomás, a la agencia o al otro barrio. Esc cancela la marcha o cierra el diálogo. El botón Portafolio vuelve a la web normal. El sonido requiere activación.

El paso de la Torre del Reloj conecta con la plaza de la Trinidad en Getsemaní. En Casa Añil se puede asignar una fuga a mantenimiento y resolverla con iHabitar. La solicitud y su recorrido técnico son ilustrativos. En la iglesia de la Trinidad, Introduce propone una simulación ficticia de cuatro señales de proyección con un cambio de última hora. Las siete misiones son independientes y se pueden repetir.

### San Felipe y el archivo

La salida de Getsemaní lleva a San Felipe. En la terraza, el túnel izquierdo abre la sala de mapas de What to do Cartagena. Cada ronda tiene una ruta de cuatro pistas. El túnel derecho baja a un archivo ficticio que se recorre a pie. La agenda de Casa Vida propone encontrar una cita, la botica de Reformar IPS plantea conectar un servicio de citas y el cofre de Grupo La Fe enseña a evitar que un anuncio identifique a los asistentes. Son simulaciones locales. El archivo y las estaciones son una interpretación artística para el juego.

La escalera sur vuelve a la terraza y la rampa del castillo lleva al puerto. En pantallas pequeñas, los tres accesos del archivo están en una fila bajo el encabezado. Para comprobar la transición entre escenarios, elegir el cofre desde Los Pegasos y regresar a Reserday desde el archivo. Pulsar Esc a mitad del trayecto debe cancelar también el siguiente tramo.

El libro de la barra superior abre el diario. Cada sello dirige al proyecto correspondiente, pasando por la puerta si hay que cambiar de barrio. Moverse manualmente o pulsar Esc cancela la ruta completa. Al completar los tres sellos del puerto y la plaza, el diario muestra una postal de la bahía. Al reunir los siete se puede alternar entre esa postal y la del castillo.

Los guardados anteriores conservan las misiones ya completadas. Los cuatro sellos de San Felipe se guardan en el campo opcional `seals`. La clave local `cartagena.walk.v1` guarda el último barrio, la conversación con Tomás y las misiones completadas, no las respuestas ni las posiciones. Con almacenamiento bloqueado el progreso dura hasta salir o recargar.

### Vecinos y luz de la ciudad

El botón de luna o sol cambia la iluminación de las cuatro zonas. El día es el estado inicial. El cambio es manual para que se pueda explorar cualquier escena a cualquier hora. El puerto y la plaza tienen luz propia. Las misiones mantienen la misma dificultad.

Rosa, la vendedora junto al puesto del puerto, y Nico, el músico de la plaza, ofrecen pistas y rutas a los proyectos. Se puede tocar al personaje o al globo de diálogo, pulsar E al acercarse o elegirlo en el diario o en la ayuda. Sus saludos cambian al anochecer. El peatón es decorativo y se vuelve translúcido al pasar junto al jugador. En Ayuda se pueden pausar el paseo del peatón y los reflejos. El movimiento reducido del dispositivo tiene prioridad. Las dos preferencias se guardan en `cartagena.walk.v1` como `night` y `still`.

Para verificar, alternar la luz en cada barrio, girar la pantalla con una conversación abierta y recargar. Desde Rosa, llegar a Reserday. Desde Nico, llegar a Introduce y a iHabitar. Comprobar que el diario siga accesible aunque el personaje quede fuera de cámara.

La geometría está en `lib/harbor/plaza.ts`, en coordenadas de 1800 × 1200 referidas a los pies del personaje. Si cambia la ilustración, ajustar el contorno de la plaza y el muelle, las posiciones y el acceso a la agencia. Para verificar, recorrer los bordes, cancelar una ruta, entrar y salir con teclado y toque, simular una reserva de cuatro personas, validar el pase y volver a la portada.

Verificación responsive local con Playwright temporal: Chromium y WebKit, de 320×568 a 1440×900, incluidos cambios de orientación con el diálogo abierto. Comprobar que el canvas iguale al área visible, que los controles no se solapen y que solo los diálogos largos necesiten desplazamiento vertical. Probar una asignación incorrecta y luego Mantenimiento, girar durante el envío, resolver, completar las cuatro señales de Introduce, volver al puerto y recargar. Verificar la postal y elegir un proyecto del otro barrio desde el diario.

## Referencias de implementación

- [Square Enix, Final Fantasy Tactics](https://www.finalfantasytactics.com/): referencia de género, no fuente de recursos.
- [WAI, navegación con teclado](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/): separar movimiento local y navegación por Tab.
- [WCAG, reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html): lectura a 320 px sin desplazamiento lateral.
- [MDN, Web Audio](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices): iniciar contexto mediante gesto y ofrecer control explícito.
