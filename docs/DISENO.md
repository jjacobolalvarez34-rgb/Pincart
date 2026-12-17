# Diseño

Referentes: el modo tienda de Target y Walmart (ver REFERENCIAS.md). Profesional, limpio y sin adornos.

## Tokens (en `:root` de web/index.html)

| Token | Valor | Uso |
| --- | --- | --- |
| `--bg` | #FFFFFF | Fondo |
| `--ink` | #17201B | Texto e insignias de pasillo |
| `--mut` | #5E6862 | Texto secundario |
| `--line` | #E4E8E5 | Divisores |
| `--band` | #F5F7F6 | Encabezados de grupo y campo de búsqueda |
| `--g` / `--g2` | #0E6B43 / #0B5A38 | Marca, botón principal y estado presionado |
| `--gl` | #E7F3EC | Píldora de "Modo tienda" y avisos |
| `--lime` | #9BE22D | Solo "Deshacer" sobre fondo oscuro y el punto del logo |

Colores de departamento (`DEPT` en app.js: fondo / ícono): frutas #E2F1DA / #2F7A3A, carnes #F8E3DF / #A3402F, lácteos #E0ECF7 / #2F5F96, panadería #F6ECD8 / #8A5A1C. Cada pasillo del 1 al 8 tiene el suyo. El mapa usa los mismos tonos para sus secciones.

- **Tipografía:** Instrument Sans 400–700 y cifras tabulares.
- **Radios:** 10 px en controles, 12–16 px en paneles y 7 px en insignias.
- **Espaciado:** base de 4 px.

## Componentes

- **Fila de producto:** miniatura de 48 px, nombre, línea con la dirección pequeña y el precio, y a la derecha el botón de agregar (círculo con borde) o el selector de cantidad (píldora verde).
- **Dirección:** insignia oscura "3 | B" (pasillo y tramo) o con borde "FV | C" (sección y tramo). Es la misma en todas las pantallas.
- **Barra de pestañas:** Buscar, Mi lista (con contador) y Mapa. En horizontal pasa a ser un riel lateral.
- **Pie fijo:** total estimado y "Armar mi ruta".
- **Panel del recorrido:** "Parada X de N", metros que faltan, barra de progreso, letrero de la parada, productos con casilla, tramo y lado, "No lo encontré", y "Atrás" con el botón principal. La lista de productos tiene una altura máxima del 32 % de la pantalla para que el mapa siempre se vea.
- **Marcadores:** pin verde (producto), gris (marcado) y oscuro (seleccionado). En el recorrido: círculo con el número de parada, relleno verde en la parada actual (con pulso) y punto azul para "Usted está aquí".

## Texto

Español de Colombia, tratando de usted y sin emojis. Las acciones conservan el mismo nombre en todo el flujo: "Armar mi ruta", "Empezar recorrido", "Ya lo tengo" (o "Ya tengo los N"), "No lo encontré", "Siguiente parada", "Nueva compra".
