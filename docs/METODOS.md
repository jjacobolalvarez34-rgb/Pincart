# Diccionario de métodos (web/)

Busca por nombre con `grep -n "function nombre\|const nombre" web/app.js` en vez de leer el archivo completo. Las secciones del archivo están marcadas con `/* ---------- Sección ---------- */`.

## Estado global

| Nombre | Qué guarda |
| --- | --- |
| `D`, `T`, `P` | Datos completos, la tienda (`D.tienda`) y el mapa id → producto |
| `list`, `qty`, `done` | Ids en la lista (en orden), cantidad por id y `Set` de marcados |
| `R`, `s` | Ruta activa (`{steps, final, total, nn, naive, notice}`) e índice de la parada actual (-1 = resumen, `steps.length` = cajas) |
| `sel`, `tabNow`, `sortBy`, `follow` | Producto elegido en el mapa, pestaña actual, orden de la lista y si la cámara sigue al recorrido |
| `store.get()` / `store.set()` | Lee y guarda `{list, qty, done}` en localStorage (`pincart-list:<tienda>`) |
| `TIENDAS`, `MR` | Índice de tiendas y el motor de ruta de la tienda actual (`PincartMotor(T, P)`) |
| `G`, `vista3d` | Guía 3D abierta (o `null`) y si el recorrido se ve en 3D |

## Motor de ruta (web/motor-ruta.js: `PincartMotor(T, P)`)

| Función | Firma | Qué hace |
| --- | --- | --- |
| `buildGraph` | `(stops) → {nodes, adj}` | Arma el grafo con `T.corredores`, proyecta cada parada sobre su corredor más cercano (`stop.pick`) y la inserta como nodo |
| `dijkstra` | `(G, src) → {dist, prev}` | Caminos más cortos desde un nodo |
| `nearest` | `(M, start, cands, end) → ruta` | Vecino más cercano con inicio y fin fijos |
| `twoOpt` | `(ruta, M) → ruta` | Mejora 2-opt sin mover los extremos |
| `plan` | `(ids, start, tail=[]) → {seq, legs, total, nn, naive}` | Ruta completa: ids en orden óptimo y luego `tail` (los no encontrados), hasta cajas. Calcula también el lado (izquierdo o derecho) según la dirección en que se llega. Metros = unidades × `T.metrosPorUnidad` |
| `toSteps` | `(plan) → {steps, final}` | Agrupa en paradas los productos seguidos del mismo pasillo o sección. Cada `step`: `{key, items[{…p, st:'pend'|'ok'|'skip'}], path, len}` |
| `keyOf` | `(p) → 'a3' \| 'sfrutas'` | Clave de ubicación (pasillo o sección) |

## Dirección y datos

| Función | Qué hace |
| --- | --- |
| `tramo(p)` | Letra A–D según la posición dentro del pasillo o la sección (A = lado de la entrada) |
| `addr(p)`, `addrSm(p)`, `addrText(p)` | Insignia grande, insignia pequeña y texto ("Pasillo 3, tramo B") |
| `thumb(p, size)` | Miniatura: `p.imagen` si existe; si no, el ícono (`web/iconos.js`) sobre el color de su tipo (`tono(p.tipo)`, `web/colores.js`) |
| `secOf(id)`, `aisleOf(n)`, `code(id)` | Sección, pasillo y código corto de una ubicación |
| `groups(items)` | Agrupa por pasillo o sección en el orden de la tienda |

## Mapa

| Función | Qué hace |
| --- | --- |
| `mapSVG()` | Dibuja piso, secciones, góndolas (con el color de su pasillo, `tipoGondola`), letreros de pasillo, cajas y entrada |
| `fitTags(svg, k)` | Encoge u oculta los rótulos de sección que no caben a ese zoom |
| `globo(x, y, texto, cls)` | Globo de tamaño fijo ("Usted está aquí", "Vaya aquí") |
| `MapView(el, top)` | Controlador de un mapa: `draw(inner)`, `move(viewBox)` con resorte, `around(puntos)`, `all()`, `set()`, `margen(px)` (espacio de arriba tapado por botones). Mantiene `--k` para que los marcadores conserven su tamaño |
| `at(x, y, z)` | `style` para posicionar un marcador sin que crezca con el zoom |
| `pin(p, cls)` | Pin de producto (pestaña Mapa) |
| `heroMap()` | Plano animado de la bienvenida |

## Pestañas Buscar, Mi lista y Mapa

La búsqueda usa `PincartBusqueda.coincide(p, q, seccion)` (web/busqueda.js): sin tildes ni mayúsculas, singular y plural, palabras en cualquier orden y los `sinonimos` de cada producto (datos/catalogo.json). La misma función la usa `scripts/generar-panel.mjs`.

| Función | Qué hace |
| --- | --- |
| `tab(t, opts)` | Cambia de pestaña (`search`, `list`, `map`) |
| `renderSearch()`, `renderList()`, `renderMapTab(focus)` | Pintan cada pestaña |
| `control(p)` | Botón de agregar o selector de cantidad |
| `sync()` | Guarda, actualiza el total, el contador y la insignia, y repinta la pestaña actual. Se llama después de cada cambio de `list`, `qty` o `done` |
| `onClick(e)` | Clics delegados: `data-add`, `data-inc`, `data-dec`, `data-chk`, `data-show`, `data-go` |
| `toast(msg, antes)` | Aviso con "Deshacer" (restaura la copia `snap()`) |

## Recorrido

| Función | Qué hace |
| --- | --- |
| `openRoute()` | Calcula la ruta de los productos no marcados y abre la pantalla |
| `go(n)` | Va a la parada `n` y repinta mapa, tarjeta, lista de paradas y barra mínima |
| `collectAll()` | "Ya lo tengo": marca lo pendiente de la parada y avanza |
| `toggle(i)` | Marca o desmarca un producto de la parada actual |
| `notFound(i)` | "No lo encontré": lo pasa al final (`tail`) y recalcula desde ese punto. Si es la segunda vez, queda como no encontrado |
| `drawRoute()`, `moveMap()` | Dibujan la ruta y los marcadores, y mueven la cámara a la parada actual |
| `renderCard()`, `renderStops()`, `renderPill()` | Tarjeta de la parada, directorio de paradas y barra de "Solo mapa" |

## Panel inferior

| Función | Qué hace |
| --- | --- |
| `setSheet(estado)` | `'open'`, `'peek'` o `'hidden'` con resorte; en horizontal es un panel lateral |
| `layoutSheet()`, `bindSheet()` | Recolocar sin animación y gestos de arrastre (velocidad, proyección y resistencia al pasar el límite) |
| `spring(from, to, opts, onFrame)` | Resorte genérico (amortiguación y respuesta). Devuelve una función para cancelarlo |

## Guía en 3D (app.js) y web/tienda-3d.js

| Nombre | Qué hace |
| --- | --- |
| `abrir3D()` | Carga three.js y tienda-3d.js la primera vez y crea `G` (promesa) |
| `verVista(en3d)`, `pintarVista()` | Cambian entre 3D y plano (botón `#b3d`), recuerdan la elección y pausan el 3D si no se ve |
| `PincartTienda3D(THREE, host, T, opts)` | Construye la tienda. `opts`: `tono`, `productos`, `alMover` (la persona movió la cámara), `arriba` (px tapados arriba), `abajo`, `rueda` (zoom con rueda, por defecto sí), `noche` (colores oscuros de la portada), `distancia` (aleja la vista general; la portada usa 1,6), `sinPasillos` (sin los números de pasillo flotantes). Los números de parada se separan en pantalla para no taparse (`separarNumeros`) |
| `G.ruta(R, s)` | Dibuja la ruta, la persona, los haces de luz y "Vaya aquí"; si cambió la parada, la cámara recorre el camino |
| `G.seguir(v)`, `G.vista()` | Cámara detrás de la persona (repite el recorrido) o vista de toda la tienda |
| `objetivo()` (interna) | Encuadre de seguimiento: proyecta la persona y el letrero "Vaya aquí" con la cámara `prueba` y busca la distancia mínima en que caben libres de botones y panel |
| `G.activo(v)` | Pausa o reanuda el dibujo |
| `G.estado()` | Para pruebas: si hay recorrido, posición de la cámara y destino |
| `G.destruir()` | Libera geometrías, texturas y el contexto WebGL |
| `G.entrada(ms, alTerminar)` | Cámara de cine: de la calle, cruza la puerta (`T.entrada.puerta`) y sube a la vista general. Un toque la salta y llama `alTerminar` |
| `G.dibujar(ms)`, `G.saltar()` | La ruta ya puesta se dibuja de la entrada a las cajas y los números aparecen al final; `saltar` termina la entrada |

## Cuenta y nativo

| Nombre | Qué hace |
| --- | --- |
| `PincartCuenta` (web/cuenta.js) | `conProveedor('apple'\|'google')`, `actual`, `salir`, `borrar`. Hoy responden `{ok:false, motivo:'pronto'}` (docs/CUENTAS.md) |
| `abrirCuenta()`, `cerrarCuenta()`, `pintarCuenta()`, `bindCuenta()` | Pantalla `#cuenta`: Apple y Google, o la sesión con cerrar sesión y borrar la cuenta en dos pasos; nunca obligatoria |
| `abrirPrivacidad()`, `pendientesPriv()` | Pantalla `#privacidad`: interruptor de compartir y cuántos datos esperan en el celular |
| evento `pincart:atras` | Lo dispara web/nativo.js con el botón Atrás de Android; app.js retrocede o deja salir |

## Medición anónima (web/medicion.js y app.js)

| Nombre | Qué hace |
| --- | --- |
| `PincartMedicion.crear()` → `MED` | `iniciar(tienda, origen)`, `busqueda(t, n)`, `agregar(id, cant)`, `ruta(m, mLista)`, `parada(id, lugar, resultado)`, `ubicacion(codigo)`, `fin(m, s)`, `permiso()`, `fijar('si'\|'no')`, `pendientes()`, `enviar()` |
| `PincartMedicion.origenDe(location, referrer)` | qr_carrito (`?origen=carrito`), qr_letrero (`?aqui=`), enlace o directo |
| `lugarDe(p)` | 'P7' o 'Sfrutas', igual que en la base |
| `preguntaCompartir()`, `responderCompartir(v)` | Pregunta única al final del recorrido; "no" borra lo guardado |

## Lector de letreros (web/lector.js y app.js)

| Nombre | Qué hace |
| --- | --- |
| `PincartLector.leer()` | Nativo: `CapacitorBarcodeScanner.scanBarcode`. Navegador con `BarcodeDetector`: cámara en `#lector`. Si no hay lector: `{sinLector:true}` |
| `leerLetrero()` | Botones `#bQR` (barra de la app) y `#bQR2` (recorrido); explica cada caso con un aviso |
| `leido(texto)` | Texto del QR → `UB.desdeTexto` → `reubicar`; avisa si es de otra tienda o no es de Pincart |

## Datos sin internet (web/datos.js)

| Nombre | Qué hace |
| --- | --- |
| `PincartDatos.crear({traer, almacen, plazo, enLinea})` | Crea la capa. Sin argumentos usa `fetch` e IndexedDB (base `pincart`, almacén `datos`, clave = URL) |
| `.indice(url)`, `.tienda(url, id)` | Copia guardada primero; la red tiene `plazo` (0,8 s) y si no llega termina en segundo plano. Solo guarda lo válido y no más viejo |
| `.estado()`, `.alCambiar(f)` | `{sinRed, fecha}` de la copia en uso; `avisoRed(e)` en app.js pinta `#sinRed` y `#wModo` |

## Ubicación (web/ubicacion.js y app.js)

| Nombre | Qué hace |
| --- | --- |
| `PincartUbicacion.crear(T)` | `desdeCodigo('P3A' \| 'P3' \| 'SPA')`, `desdeTexto(enlace o código)` (de otra tienda: `{otraTienda}`), `letreros()`, `entrada()` |
| `ubicarAlAbrir()` | Lee `?aqui=` del enlace del QR; la ruta arranca desde ahí (`openRoute`) |
| `reubicar(pos)`, evento `pincart:aqui` | A mitad del recorrido rehace lo que falta desde el letrero leído y lo avisa |

## Animación de respuesta

| Nombre | Qué hace |
| --- | --- |
| `late(el, cls)` | Reinicia una animación corta sobre un elemento recién pintado (`pop`, `bump`, `sube1`, `baja1`, `paso`) |
| `nueva(sel)` | Marca un panel recién abierto para que sus filas y pines entren escalonados una sola vez; `sync()` la quita |

## Arranque

`quitarInicio()` retira la animación de inicio (`#inicio`, el pin que cae) cuando la bienvenida está lista, con un mínimo de 0,75 s para que se alcance a ver; a los 4 s se retira sí o sí.

Los datos llegan por `DATOS.indice()` y `DATOS.tienda()` (web/datos.js). `elegirTienda(lista)` decide la tienda (`?tienda=`, la última usada o la primera); `init(data)` carga sus datos, crea el motor de ruta, restaura el estado, crea los dos `MapView` (`AM` para la pestaña Mapa y `RM` para el recorrido) y conecta todos los eventos. En la web publicada registra `sw.js`.
