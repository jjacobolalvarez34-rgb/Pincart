# Bitácora

Lo más reciente arriba. Cada entrada lleva fecha, qué se hizo, decisiones con su motivo y el resultado de las pruebas. Máximo 8 líneas.

## 2026-12-18 (tarde): A main, WhatsApp y JDK 21
- Jacobo pidió subir la rama a main: `marca/identidad` se unió sin conflictos (avance rápido) y se subió. Cloudflare publica desde main.
- WhatsApp 320 487 1882 en la portada: "Escribir por WhatsApp" y "Agendar una visita" abren wa.me con un mensaje listo; también en el pie. La prueba `sin-internet` ahora permite vínculos `<a>` (no se descargan) y sigue rechazando scripts, estilos y fuentes de afuera.
- Con su permiso se descargó **Temurin 21.0.13.1** (zip oficial de Adoptium, 205 MB, checksum SHA-256 verificado) a `D:\Herramientas\jdk-21` (fuera del proyecto). `comun.ps1` fija `JAVA_HOME` ahí. Gradle 8.11.1 y las librerías de Android bajan a `D:\dev-cache\gradle`.
- Primer build: Java 21 y Gradle funcionan (48 tareas), pero falló porque el lector de códigos (`@capacitor/barcode-scanner`, de OutSystems) exige Android 8.0. **Decisión:** `minSdkVersion` 23 → 26 (Android 8.0, de 2017; casi todos los celulares en uso). El segundo build se detuvo a pedido de Jacobo (estaba compilando otra app); queda para cuando el PC esté libre (la sesión de Prodigia avisa cuando termine su APK).
- **Primer APK:** release sin firmar compilado en 10 min 55 s (`android/app/build/outputs/apk/release/app-release-unsigned.apk`, 29,9 MB), después de que terminó el APK de Prodigia. Falta que Jacobo lo firme. Para instalarlo ya, APK debug (4 min 16 s, 32,7 MB, firmado con la llave de depuración de Android) en `android/app/build/outputs/apk/debug/app-debug.apk`. Claude no firma con la llave de Mamut Herd: la clave no pasa por el chat.
- **Firma:** por ahora con la llave de Mamut Herd (decisión de Jacobo; aún no va a Google Play). `firmar-apk.ps1` pide la clave oculta si no está la variable y alguien está en la terminal; no se guarda en ningún lado.

## 2026-12-18: Marca aplicada (rama marca/identidad, sin push)
- Jacobo dejó un kit de marca en logs/diseno/pincart-marca.zip con seis puntos. Va en la rama `marca/identidad`, un commit por punto y **sin push**: la web publicada sale de main y no cambia hasta que él lo revise.
- **Marca:** archivos en `web/brand/`; tokens, Bricolage Grotesque y Figtree locales (se quitó Instrument Sans); logo nuevo en app, panel, datos y portada; "3 | B" con el pasillo en tinta y el tramo en lima; el punto "usted está aquí" sigue azul. `scripts/iconos-marca.mjs` regeneró los íconos de la PWA, los de Android (mipmaps, fondo #0F6B45) y las pantallas de arranque. Animación de inicio con el pin (estaba en espera del logo). **No se compiló Android** (sigue faltando el JDK 21).
- **Búsqueda:** "sin lactosa" no encontraba la leche deslactosada. Ahora ignora tildes, plurales y orden de palabras y busca en sinónimos (101 productos con `sinonimos`, migración `0003_sinonimos.sql`). Prueba `tests/busqueda.test.mjs`. El panel simulado se regeneró con la misma búsqueda.
- **"El ahorro es igual a la ruta":** no era un error. En la lista Desayuno la ruta mide 230 m y en el orden de la lista 457 m: el ahorro (227 m) casi coincide por casualidad. Prueba nueva en `tests/ruta.test.mjs` que recalcula el orden de la lista tramo por tramo. El texto ahora muestra las dos distancias para que no confunda.
- **Detalles:** en computador la app va dentro de un marco de celular (430 px); la búsqueda sin resultado dice "Le avisamos a la tienda que lo busca" solo si la persona aceptó compartir datos (si no, se lo ofrece).
- **Portada nueva** según docs/LANDING.md: recorrido de la entrada a las cajas, cinco pasillos con letrero que se enciende, línea de ruta lateral que se llena al bajar (pantallas de 1320 px o más), parada real de la app y tres cifras del panel simulado. Entrada en 3D de noche: la cámara cruza la puerta de la tienda y luego la ruta se dibuja (`G.entrada`, `G.dibujar`, se salta con un toque). En celular, sin WebGL o en equipos de 2 núcleos: plano 2D oscuro con la ruta dibujándose y paradas que se separan para no taparse (la prueba lo verifica). Sin desborde horizontal a 390 y 1440 px.
- **Decisión:** el brief pedía dejar todo quieto con "reducir movimiento"; se mantiene la regla de Jacobo (animaciones siempre). Los marcadores entre corchetes ([DATO CON FUENTE], [TIEMPO], [PRECIO], [CONFIRMAR], [NÚMERO]) quedaron visibles, en tomate, y en PENDIENTES.
- **3D:** opciones `noche`, `distancia` (vista general más lejos, para que la tienda entre completa en el recuadro ancho) y `sinPasillos`; los números de parada se separan en pantalla; el 3D se pausa fuera de pantalla. **Error corregido** que ya existía: al crear los números de parada se borraba su `userData` (px y asp), y al cambiar el lente en el recorrido de la app su escala daba NaN. **Contratiempo:** el criterio de "equipo lento" (4 núcleos) mandaba al plano 2D a portátiles normales; se bajó a 2 núcleos. Pruebas: `pruebas.ps1` y `prueba-sitio` en verde.

## 2026-12-17 (mañana): Costos y catálogo
- Jacobo pidió calcular los costos y cómo mantener los productos al día. Quedó en docs/COSTOS.md: pagos únicos (Google, Apple, marca SIC, abogado, letreros), costo mensual en tres escenarios (piloto unos USD 10; 50 tiendas USD 45 a 80) y cinco formas de mantener el catálogo.
- Precios de Cloudflare, Supabase y SIC revisados en la web ese día; letreros, abogado y Mac son rangos para cotizar.
- Hallazgo: mostrar precios sin actualización diaria es un riesgo por el artículo 26 de la Ley 1480. Quedó en "Para decidir".

## 2026-12-17 (mañana): Portada más rápida y jerarquía de botones
- Jacobo: el 3D de la portada tardaba en arrancar; y la entrada de la app era toda blanca, sin jerarquía.
- **Carga:** three.js, tienda-3d.js y los datos de la tienda se piden desde el head (preload) y en paralelo; antes three.js esperaba a que la página estuviera quieta y a los datos. La primera parada sale a 1,6 s del 3D (antes 2,8 s). Medido: las descargas tardan 0,1–0,2 s en local; armar la escena la primera vez cuesta unos 2,5 s (el navegador compila los gráficos) y 0,2 s las siguientes. No depende de efectos reducidos.
- **Jerarquía:** "Ingresar" y "Cambiar de tienda" pasaron de texto verde a botones secundarios (blancos con borde); las tiendas van en un panel gris con filas blancas tocables, la actual en verde claro con chulito. En computador la entrada es una columna centrada sobre fondo gris.
- Decisión: excepción a "sin tarjetas" (docs/DISENO.md) solo para la lista de tiendas, porque son opciones para elegir, no contenido.
- Pruebas: pruebas.ps1 en verde, prueba-sitio OK, capturas logs/diseno/jerarquia-escritorio.png y visible-*.png.

## 2026-12-17 (mañana): Despliegue en Cloudflare Workers
- Jacobo creó el proyecto como Worker (Cloudflare corre `npx wrangler deploy`), y el wrangler.toml estaba hecho para Pages: falló con "Missing entry-point to Worker script or to assets directory".
- Decisión: pasar wrangler.toml a Workers con archivos estáticos (`[assets] directory = ./dist/sitio`) y un paso `[build]` que corre `node scripts/sitio.mjs`, así no depende del comando de build del panel de Cloudflare. No se probó con wrangler en local para no descargarlo.

## 2026-12-17 (mañana): Tienda y panel a la vista
- Jacobo: el botón de tienda y el panel de ejemplo estaban escondidos.
- **App:** "Cambiar de tienda" subió de la última línea de la bienvenida a la fila de arriba, junto a "Modo tienda activo", con su lista desplegable ahí mismo. En la barra de la app, la tienda ya no se parte en dos líneas (nombre corto, "La Floresta", con flecha) y es un botón que lleva a la lista de tiendas.
- **Landing:** enlace "Panel" en la barra de arriba ("Panel de tienda" en pantallas anchas); el segundo botón de la portada pasó de "Soy un supermercado" a "Ver el panel de tienda"; en la sección 4 el botón quedó debajo del título y la muestra del panel lleva "Ver el panel completo". Todos los enlaces abren el panel de la tienda elegida.
- Pruebas: pruebas.ps1 en verde, prueba-sitio OK, capturas en logs/diseno/visible-*.png sin errores ni desborde a 360 px.

## 2026-12-17 (mañana): Landing nueva, panel de tienda, datos, lector de QR y cuentas Google/Apple
- Pedido de Jacobo: la landing era muy sencilla; revisar el JDK del PC; entrar con Google o Apple; agregar el lector; diseñar los datos que se recogen con su panel, resúmenes y exportaciones.
- **Landing:** se rehízo como un recorrido por la tienda (letreros de pasillo por sección y riel con el punto azul en pantallas anchas):
  - portada 3D a sangre con la tarjeta de parada de la app;
  - plano interactivo con las dos rutas y los metros que cuentan;
  - banda oscura para supermercados con datos reales del panel;
  - privacidad.
  - Contratiempos: la clase `.sec` de las secciones también afectaba a `.btn.sec` (el botón se volvió gigante), así que pasó a llamarse `.bloque`. Y la escena se salía de la pantalla porque el margen estaba calculado contra la columna. Los dos se vieron en las capturas y se corrigieron.
- **Datos:**
  - `0002_eventos.sql` (tabla de eventos y 8 vistas de resumen), `web/medicion.js` y `docs/DATOS.md`.
  - Decisiones: anónimo de origen (código por visita), nada sale sin un sí al final del recorrido, "no" borra, búsquedas que parecen correo o teléfono no se guardan, el panel oculta búsquedas con menos de 5 casos y los datos se guardan 13 meses.
  - `scripts/generar-panel.mjs` simula 60 días con el motor real y pasa por SQLite. La demo y el servicio real calculan igual.
- **Panel** (`/panel/`): resumen en frases, 7 gráficos en SVG propios (sin librerías), tabla y CSV por gráfico, PDF por impresión y JSON. El CSV es para Excel en español: punto y coma, coma decimal y BOM.
- **Lector:** instalé `@capacitor/barcode-scanner@2.2.6` (lo autorizaste), agregué el permiso de cámara en el manifiesto y hay botón en la barra y en el recorrido. Lo probé con una cámara falsa y un detector simulado: ubica en el pasillo 3.
  - `npm audit` avisa de `tar`, que viene de `@capacitor/cli` y no entra en la app. Queda anotado.
- **Cuentas:** quité el correo con código. Quedan Apple (primero, negro) y Google (blanco con su G); en la sesión, "Borrar mi cuenta" en dos pasos.
- **JDK:**
  - Temurin 17 en `D:\jdks` y JBR 25 en `D:\androidstudio\jbr`: ninguno sirve tal cual con Capacitor 7.
  - Velora (solo lo leí) compila con Gradle 9.7.1 y JBR 25.
  - Propuesta en PENDIENTES: Temurin 21. No descargué nada.
- **Pruebas:**
  - `pruebas.ps1`: 65 de 65, con las nuevas `medicion.test.mjs` y `panel.test.mjs`.
  - `prueba-sitio`: la landing, el panel (cambio de rango y descarga de CSV) y el modo sin internet están bien.
  - Prueba de punta a punta del lector, la pregunta de compartir y la privacidad: bien.

## 2026-12-17 (madrugada): Renders nuevos y botón que explica
- Renders de las dos tiendas regenerados a 2x con el encuadre nuevo (`logs/renders/`): en cada parada se ven en el mismo cuadro "Usted está aquí", la ruta y "Vaya aquí".
- "Armar mi ruta" con la lista vacía ya no es un botón muerto: se ve apagado, pero al tocarlo dice "Agregue al menos un producto para armar su ruta" y lleva a Buscar con el campo listo. Usa `aria-disabled` en vez de `disabled`.
- `docs/MARKETING.md`: agregados el aviso sin conexión y los letreros QR (como demostración técnica, sin decir que ya existen en tiendas).
- Hoja imprimible de letreros con QR: queda pendiente. No hay un lector de QR instalado para verificar un generador propio, y un QR sin verificar es peor que ninguno.

## 2026-12-17 (madrugada): Ubicación por letreros QR
- `web/ubicacion.js` (PincartUbicacion): cada letrero lleva un enlace `.../app/?tienda=<id>&aqui=<código>`. Códigos: `P3` (mitad del pasillo 3), `P3A` y `P3B` (sus puntas), `S<código de sección>` (el letrero cuelga frente a la sección, sobre el corredor más cercano).
- Decisión: el QR es un **enlace normal** y no un código propio, porque la cámara de cualquier teléfono lo abre sin instalar nada, y dentro de la app el lector (pendiente) entrega el mismo texto. Así el QR sirve desde el primer día, con o sin la app.
- La app: al abrir con `?aqui=` la bienvenida dice "Usted está en el pasillo 14" y la ruta arranca desde ahí. A mitad del recorrido, el evento `pincart:aqui` (para el lector y los beacons) rehace lo que falta desde ese punto con el aviso "Usted está en Panadería. Ruta recalculada desde aquí".
- Pruebas: `tests/ubicacion.test.mjs` (8): un letrero por punta y por sección, todos a menos de 3 m de un corredor, la ruta sale del letrero y se rechazan códigos ajenos o dañados. En el navegador, sin errores.
- Contratiempo: los letreros de sección caían dentro del área de la sección (su línea a-b es interna); la prueba lo detectó y se proyectan al corredor.

## 2026-12-17 (madrugada): Horizontal, "Vaya aquí" a la vista, iPhone y accesibilidad
- Prueba de usuario en horizontal: `HORIZONTAL=1 node scripts/prueba-usuario.mjs <nombre>` acuesta los dos teléfonos. Sin errores. Arreglado: el distintivo de la bienvenida se estiraba a todo el ancho; en Buscar los resultados quedaban con ~80 px de alto (al escribir, las sugerencias ceden su lugar y la barra superior es más baja); la franja "Sin conexión" tiene su fila en la cuadrícula horizontal.
- Hallazgo importante: al terminar el vuelo de la cámara, el letrero "Vaya aquí" quedaba por encima del cuadro, en vertical y en horizontal (se veían los haces pero no el letrero). Ahora el letrero va a 4,5 sobre la góndola (antes 7) y el vuelo termina mirando la parte alta de la góndola, así quedan juntos a la vista.
- Hallazgo 2: la vista de seguimiento (después del vuelo) calculaba la distancia como si no hubiera perspectiva; con la cámara inclinada la persona se salía por abajo y el destino quedaba bajo los botones. Ahora `objetivo()` proyecta de verdad la persona y el letrero con una cámara de prueba, busca la distancia mínima en que ambos caben libres de los botones y del panel, y prueba cinco puntos de mira a lo largo del tramo. Se recalcula al cambiar el tamaño del lienzo.
- Contratiempo: al bajar el letrero, un comentario mío dejó comentado `sc.add(letreroDestino)` y el letrero desapareció. Se vio en las capturas por segundo (`D:/dev-cache/tmp/diag/vaya2.mjs`) y se corrigió antes del commit.
- `docs/IOS.md`: pasos en el Mac, permisos de `Info.plist` en español y reglas de la App Store: con Google hay que ofrecer Apple, y si hay cuentas, borrarla desde la app.
- Accesibilidad: contraste AA verificado en todos los pares de texto (el más bajo 5,07:1). El mapa y el 3D se leen como el paso actual ("Usted está aquí. Vaya a Lácteos y huevos, a 43 m"), y la barra de avance es un `progressbar`.

## 2026-12-17 (madrugada): Datos sin internet y aviso discreto
- `web/datos.js` (PincartDatos): cada archivo de datos se guarda en IndexedDB la primera vez. Con copia guardada, la red tiene 0,8 s; si no alcanza se usa la copia y la red termina en segundo plano para la próxima apertura. Solo se reemplaza con datos válidos (versión numérica, la tienda pedida, productos con id, nombre y posición) y que no sean una versión más vieja.
- Decisión: la fecha del aviso es cuándo llegó esa copia al teléfono, no la hora de la última consulta, para que "datos guardados del 17/12" diga la verdad.
- Aviso: franja fina bajo la barra superior "Sin conexión · usando datos guardados del DD/MM" con ícono, y el distintivo de la bienvenida cambia a gris con el mismo texto. Se enciende y apaga solo con los eventos online/offline. Sin red y sin copia: "Conéctese una vez para guardar la tienda en su teléfono."
- Pruebas: `tests/datos-sin-red.test.mjs` (8 casos con fetch simulado y almacén en memoria: plazo, copia, versión vieja, descargas dañadas, actualización tardía). `prueba-sitio.mjs` ahora exige el aviso al abrir sin red. Todo en verde.

## 2026-12-17 (madrugada): Ritmo y respuesta de cada botón
- Cada acción responde sobre lo que cambió, una sola vez: agregar convierte el botón en el control de cantidad con un rebote; más y menos mueven el número hacia arriba o hacia abajo; el contador de la pestaña Mi lista late cuando cambia; marcar un producto hace un pulso en la casilla.
- Al abrir una pestaña o buscar, las filas entran escalonadas (30 ms entre filas, tope 180 ms) y en el mapa los pines caen uno tras otro. Al agregar o quitar no se repite: `sync()` quita la marca `.nueva`.
- En el recorrido, la tarjeta de la parada entra del lado hacia el que avanza (derecha al seguir, izquierda al volver) y la barra de avance crece desde el valor anterior. Los botones de abajo no se mueven, para poder tocar "Ya lo tengo" seguido sin buscar el botón.
- Ayudantes nuevos en `web/app.js`: `late(el, cls)` reinicia una animación corta y `nueva(sel)` marca un panel recién abierto.
- Revisado: el "2" repetido en el plano son dos productos de la misma parada en puntos distintos; queda así.
- Pruebas 40/40, prueba de usuario sin errores ni peticiones externas en las 4 combinaciones, sitio OK.

## 2026-12-17 (madrugada): Base de datos y guía de marketing
- **Base de datos** SQLite / Cloudflare D1: esquema en `db/migraciones/0001_inicial.sql` (catálogo, tiendas, pasillos, secciones, góndolas, corredores, ubicaciones con precio por tienda, listas, y tablas de cuentas para cuando se active el servicio). `scripts/base-datos.mjs` genera `db/semilla.sql`, crea la base local (`db/pincart.sqlite`, fuera de git) y exporta cada tienda al mismo JSON que usa la app. El generador de tiendas regenera la semilla.
- Prueba nueva `tests/base-datos.test.mjs`: JSON -> base -> JSON idéntico en las dos tiendas, llaves foráneas y semilla al día. Usa `node:sqlite` (incluido en Node 22, sin instalar nada).
- Decisión: la fuente de verdad sigue siendo `datos/` hasta que exista un panel para editar tiendas; entonces pasa a ser la base y el JSON se exporta.
- **`docs/MARKETING.md`** para el agente de marketing: qué es, problema, qué hace la demo, estado real, lo que se puede y no se puede decir (nada de cadenas reales ni cifras inventadas; el ejemplo de 514 m frente a 1.007 m siempre marcado como ejemplo), público, tono (usted, sin emojis), marca provisional, material y preguntas frecuentes.
- Pruebas 40/40.

## 2026-12-17 (madrugada): Landing, publicación y sin internet
- **Landing** (`sitio/index.html`): poco texto, la tienda en 3D recorriendo sola la ruta, cambio entre supermercado e hipermercado, metros de la ruta frente al orden de la lista, tres pasos con muestras reales y una sola acción ("Probar la demo"). three.js se carga después del primer pintado. En la landing la rueda del mouse no hace zoom (para no robar el desplazamiento) y el 3D deja pasar el gesto vertical.
- **Publicación:** `node scripts/sitio.mjs` arma `dist/sitio` (landing en `/`, app en `/app/`) con cabeceras de seguridad y caché; `wrangler.toml` (Cloudflare Pages, recomendado) y `vercel.json`. No se publicó nada: falta la cuenta (Para decidir).
- **Sin internet:** `web/sw.js` guarda la app al instalarse (lista y versión por contenido las pone el script) y los datos de tienda se responden de lo guardado y se actualizan en segundo plano. Manifiesto PWA con íconos generados del logo provisional. `scripts/prueba-sitio.mjs` comprueba: landing sin errores ni recursos externos, y la app abre, arma la ruta y muestra el 3D **sin red** después de la primera visita.
- Colores e íconos de producto salen de `app.js` a `web/colores.js` y `web/iconos.js` para compartirlos con la landing.
- Ajustes del 3D vistos en las capturas: lente de 62° durante el recorrido (con 40° en celular vertical se veía como por un tubo), la cámara nunca queda a menos de 15 unidades del destino, letreros de sección, entrada, cajas y pasillos con tamaño fijo en pantalla, lo que vende cada pasillo solo se ve de cerca, y el número de la parada actual ya no se monta sobre "Vaya aquí".
- Pruebas 36/36, prueba de usuario 0 errores, prueba del sitio OK.

## 2026-12-17 (madrugada): App nativa, cuenta y renders
- **Capacitor 7** (no el 8: pide Node 24 y el equipo tiene Node 22) con `@capacitor/app`, `splash-screen` y `status-bar`. `npx cap add android` hecho; `android/local.properties` apunta a `D:\Android\sdk`. **Contratiempo:** no hay JDK 21 (solo Java 1.8), así que el APK aún no compila; quedó en "Necesita a la persona" con la propuesta de instalarlo en D:.
- `web/nativo.js`: barra de estado clara y botón Atrás de Android (recorrido -> lista -> bienvenida -> minimizar). En el navegador no hace nada.
- **Cuenta opcional** (`web/cuenta.js` + pantalla `#cuenta`): Google, Apple o correo con código; valida el correo y explica que las cuentas se activan pronto, sin fingir un envío. "Seguir sin cuenta" siempre visible. El servicio queda en "Para decidir" (recomiendo Supabase).
- Transiciones: cada pantalla entra con un deslizamiento corto y la bienvenida aparece escalonada; la marca pinta de una vez para no retrasar el primer pintado (se vio que lo dejaba en 0 en la prueba).
- Renders (`scripts/renders.mjs`, reloj controlado, salida en `logs/renders/`). **Contratiempo:** en este PC el WebGL va por software y no se alcanza a fotografiar el recorrido de cámara a tiempo; se agregó `estado()` a la guía y la prueba de usuario mide que la cámara baje (altura mínima 5,6 en las cuatro corridas).
- Animación de inicio: en espera del logo, como pidió Jacobo.

## 2026-12-17 (madrugada): Guía en 3D "Usted está aquí -> Vaya aquí"
- Pedido de Jacobo: el plano 2D confunde; quiere ver en 3D dónde está, qué tiene cerca y cómo se ve a donde va. Nuevo `web/tienda-3d.js`, compartido con la futura landing: góndolas armadas (zócalo, panel, parales cada 1,25 m, 5 repisas con cenefa, copete del color de lo que vende el pasillo y productos variados), letreros colgantes con número y categoría, secciones con mostrador o nevera, cajas, persona con su "Usted está aquí", haces de luz en los productos y "Vaya aquí · ...".
- Cámara: al llegar a una parada sale detrás de la persona a 2,8 m de altura y recorre el camino hasta el producto; después queda detrás de ella mostrando a la vez dónde está y a dónde va. Tocar la vista la deja libre; "Seguir mi paso" repite el recorrido.
- La guía arranca en 3D si hay WebGL; el botón "Plano" pasa al 2D y se recuerda. Se quitaron el visor 3D aparte, `liviano()` y toda dependencia de `prefers-reduced-motion` (decisión de Jacobo: animaciones siempre).
- 2D mejorado: góndolas con el color de su pasillo, globos "Usted está aquí" y "Vaya aquí", puntos que corren por el tramo actual, la parada actual aparece con un pequeño salto.
- three.js reempaquetado con las piezas nuevas; la entrada queda en `scripts/three/entrada.mjs` y se regenera con `scripts/empaquetar-three.ps1`.
- **Contratiempos:** (1) Python en Windows guardó archivos con CRLF y rompió una prueba; se volvieron a LF y en adelante se edita con node. (2) Con CPU lenta el resorte del mapa recibía tiempo negativo (el sello de rAF puede ser anterior al arranque) y daba viewBox negativos; se corrigió. (3) En el Chromium de prueba (WebGL por software y CPU 4x más lenta) la cámara llega tarde a su sitio; en un celular real no pasa, igual se suavizó con el tiempo real.
- Pruebas 34/34. Prueba de usuario en las dos tiendas y los dos equipos: 0 errores, 0 recursos externos, 3D abre y alterna con el plano.

## 2026-12-16 (noche): Varias tiendas y dos demos
- Catálogo único (`datos/catalogo.json`, 194 productos en 38 categorías) y planos compactos por tienda (`datos/tiendas/`); `scripts/generar-tiendas.mjs` arma `web/tiendas/*.json` con corredores, posiciones y listas. Se borró `web/data.json`.
- Dos demos ficticias de estructura distinta: Supermercado La Floresta (Medellín, 3.500 m², 8 pasillos) e Hipermercado Gran Plaza (Bogotá, 13.000 m², 27 pasillos en tres bloques, islas, 14 cajas). Se elige con `?tienda=` o desde la bienvenida.
- Motor de ruta separado en `web/motor-ruta.js` (lo usan la app, las pruebas y la landing). Ruta del "Mercado del mes" en el hiper: 514 m frente a 1.007 m en el orden de la lista.

## 2026-12-16 (noche): Herramientas, modo nocturno, sin internet y primera pasada de diseño
- **Fuera del proyecto:** PowerShell 7.7.1 portable en `D:\Herramientas\PowerShell-7` (hash verificado contra el oficial) y agregado al PATH del usuario. Playwright en `D:\dev-cache\playwright-runner` y Chromium en `D:\dev-cache\playwright`. Antesala solo se leyó (sin cambios).
- Scripts validados en Windows: prevuelo 0 fallas. `comun.ps1` busca el keystore también en `D:\Repositorios` (el proyecto no está en `D:\repos`) y ya no usa "el único keystore que encuentre" (podría ser de otro proyecto).
- Modo nocturno: alarmas cada 15 min (salud del PC, avance, bitácora), tokens a las 03:40/03:45/03:50 cada 5 h, nunca se rinde, diagnóstico y "Bloqueadas" si una tarea no avanza. **Contratiempo:** las ventanas de 5 h se corrían de día (24 no es múltiplo de 5); se ancla a la hora más cercana al inicio.
- Sin internet: fuente Instrument Sans y three.js 0.187 (recortado a lo que se usa, 563 KB) dentro de `web/`. Prueba nueva `tests/sin-internet.test.mjs`.
- 3D con lo aprendido de Antesala: libera memoria al cerrar, se adapta al girar, aguanta pérdida de WebGL, zoom con dos dedos, se oculta con ahorro de datos.
- Diseño (prueba de usuario en Android 360 y iPhone 390): todo lo táctil a 44 px, casilla de 28 px con área de 44, cantidad en verde claro, letra del tramo legible, logo P (quedaba la F de Free Market), resumen sin cuadrícula de cifras y con el ahorro destacado, mapa que no queda bajo los botones, letreros de pasillo en los dos extremos. Carga en Android lento: ~0,9 s, 9 toques para el flujo completo, 0 errores.
- **Contratiempo:** el hook bloquea C:, así que no se pudo usar la búsqueda de la guía de diseño (vive en C:) ni guardar memoria de Claude; las reglas de Jacobo quedaron en CLAUDE.md.

## 2026-12-16: Nombre
- La app pasa a llamarse **Pincart** (antes Free Market, que es la traducción literal de Mercado Libre). Se descartó "Pincard" porque ya existe Pincard SAS en Colombia. Carpeta `D:\repos\pincart`, identificador `co.pincart.app`, clave de almacenamiento `pincart-list`.

## 2026-12-16: Alcance nuevo y modo nocturno en ciclo
- Alcance: Android y iPhone con Capacitor, y funcionamiento sin internet (datos empaquetados, copia guardada por tienda y actualización en segundo plano). PENDIENTES reordenado: QR de letreros antes que beacons; beacons en formato Eddystone para que sirvan en iPhone.
- Decisión: el modo nocturno usa `claude -p`, una sesión por tarea, en vez de una sola sesión interactiva, porque esa se detenía al terminar su primera respuesta. Espera 30 min si se acaba el límite de uso y se detiene tras 3 vueltas sin commit.
- Hook: en modo nocturno bloquea push, volver a main, merge, rebase, borrar ramas y publicar.
- Para decidir con el socio: keystore de firma y Mac para iOS.

## 2026-12-14: Harness de Claude Code
- Se creó la estructura: CLAUDE.md, ARCHITECTURE.md, reglas por carpeta, hooks (solo disco D y contexto al iniciar), comandos /prevuelo, /pruebas, /build y /cerrar, y los scripts de prevuelo, modo nocturno, pruebas, build y firma.
- Decisión: app Android con **Capacitor**, porque reutiliza la web tal cual y tiene plugin de Bluetooth LE para los beacons. Se puede cambiar antes de inicializar Android.
- Decisión: el modo nocturno corre en una rama `nocturno/AAAAMMDD-HHMM` y nunca hace push, para que `main` quede intacta hasta revisar.
- Pruebas: 13 de 13 en verde (datos, sintaxis y motor de ruta). Los scripts .ps1 todavía no se han ejecutado en Windows: el primer `prevuelo` los valida.

## 2026-12-14: Prototipo web
- Modo tienda al estilo de Target y Walmart: pestañas Buscar, Mi lista y Mapa; dirección pasillo + tramo; miniaturas por producto; recorrido por paradas con "No lo encontré", horizontal, solo mapa y 3D.
- Publicado como artefacto en claude.ai con su QR.
