# Diccionario de métodos (web/app.js)

Busca por nombre con `grep -n "function nombre\|const nombre" web/app.js` en vez de leer el archivo completo. Las secciones del archivo están marcadas con `/* ---------- Sección ---------- */`.

## Estado global

| Nombre | Qué guarda |
| --- | --- |
| `D`, `T`, `P` | Datos completos, la tienda (`D.tienda`) y el mapa id → producto |
| `list`, `qty`, `done` | Ids en la lista (en orden), cantidad por id y `Set` de marcados |
| `R`, `s` | Ruta activa (`{steps, final, total, nn, naive, notice}`) e índice de la parada actual (-1 = resumen, `steps.length` = cajas) |
| `sel`, `tabNow`, `sortBy`, `follow` | Producto elegido en el mapa, pestaña actual, orden de la lista y si la cámara sigue al recorrido |
| `store.get()` / `store.set()` | Lee y guarda `{list, qty, done}` en localStorage (`pincart-list`) |

## Motor de ruta (sección "Grafo de pasillos")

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
| `thumb(p, size)` | Miniatura: `p.imagen` si existe; si no, el ícono de `ICONS[p.icono]` sobre el color de `DEPT` |
| `groups(items)` | Agrupa por pasillo o sección en el orden de la tienda |

## Mapa

| Función | Qué hace |
| --- | --- |
| `mapSVG()` | Dibuja piso, secciones, góndolas, letreros de pasillo, cajas y entrada (sin marcadores) |
| `MapView(el)` | Controlador de un mapa: `draw(inner)`, `move(viewBox)` con resorte, `around(puntos)`, `all()`, `set()`. Mantiene `--k` para que los marcadores conserven su tamaño |
| `at(x, y, z)` | `style` para posicionar un marcador sin que crezca con el zoom |
| `pin(p, cls)` | Pin de producto (pestaña Mapa) |
| `heroMap()` | Plano animado de la bienvenida |

## Pestañas Buscar, Mi lista y Mapa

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

## Panel inferior y 3D

| Función | Qué hace |
| --- | --- |
| `setSheet(estado)` | `'open'`, `'peek'` o `'hidden'` con resorte; en horizontal es un panel lateral |
| `layoutSheet()`, `bindSheet()` | Recolocar sin animación y gestos de arrastre (velocidad, proyección y resistencia al pasar el límite) |
| `spring(from, to, opts, onFrame)` | Resorte genérico (amortiguación y respuesta). Devuelve una función para cancelarlo |
| `open3D()`, `build3D()` | Vista 3D con three.js r128 (se carga desde cdnjs) |

## Arranque

`init(data)` carga los datos, restaura el estado, crea los dos `MapView` (`AM` para la pestaña Mapa y `RM` para el recorrido) y conecta todos los eventos.
