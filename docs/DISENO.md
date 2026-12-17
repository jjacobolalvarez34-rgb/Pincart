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

Colores por tipo de producto (`web/colores.js`: fondo / ícono). Los usan las miniaturas, las secciones y góndolas del plano, y los productos y copetes del 3D:

| Tipo | Fondo | Ícono | Tipo | Fondo | Ícono |
| --- | --- | --- | --- | --- | --- |
| frutas | #E2F1DA | #2F7A3A | carnes | #F8E3DF | #A3402F |
| pescaderia | #DDEFF3 | #1F6676 | charcuteria | #F4E9DC | #7D5530 |
| panaderia | #F6ECD8 | #8A5A1C | lacteos | #E0ECF7 | #2F5F96 |
| congelados | #E1F0F7 | #256E8C | licores | #F3E4EA | #8A3355 |
| granos | #F3EDDC | #7A5A20 | despensa | #FBE8DA | #A4501E |
| desayuno | #EFE5DC | #6B4426 | snacks | #FCF0D5 | #9A6500 |
| bebidas | #DDF0F2 | #1F6E78 | aseo | #E6EDF7 | #34598C |
| cuidado | #F0E6F5 | #6E4290 | farmacia | #E4F2EC | #1E7356 |
| bebe | #EAF3EE | #3C7A5A | mascotas | #F1EEE2 | #6E6228 |
| hogar | #ECEFF1 | #4A5A66 | electro | #E4E7F4 | #3B4A8C |
| ferreteria | #EEEAE4 | #5E5244 | jugueteria | #FFF1D6 | #9A5B00 |
| deportes | #E8F0DE | #4C6B22 | ropa | #F5E9EF | #7E3F5C |

Colores fijos de la guía: azul #2B6FD6 solo para "Usted está aquí"; verde #0E6B43 para la ruta y "Vaya aquí"; lima #9BE22D para los haces de luz sobre los productos.

- **Tipografía:** Instrument Sans 400–700 y cifras tabulares.
- **Radios:** 10 px en controles, 12–16 px en paneles y 7 px en insignias.
- **Espaciado:** base de 4 px.

## Proceso de diseño (cómo se decide)

1. **Prueba de usuario primero:** cada cambio visual se mira en `pwsh -File scripts/prueba-usuario.ps1 -Nombre <algo>` (Android 360 px con CPU lenta y 4G regular, e iPhone 390 px). Se revisan las capturas en `logs/diseno/`, botones de menos de 44 px y letra de menos de 12 px.
2. **Una mano, celular primero:** lo que se toca está abajo; arriba solo lo que se lee.
3. **Cada botón tiene una razón:** si no cambia lo que la persona puede hacer, no va.
4. **Sin aspecto de IA:** nada de degradados, emojis, cuadrículas de cifras ni textos de relleno.
5. **Animación con sentido:** corta, siempre activa (decisión de Jacobo) y que explique de dónde viene o a dónde va algo.

## Movimiento

- Pantallas: entran con 10 px de desplazamiento y opacidad en 0,34 s; la primera pinta de una vez.
- Bienvenida: aparece escalonada (50 a 60 ms entre elementos); la marca no se anima.
- Mapa: resorte crítico (sin rebote) para mover la cámara; la parada actual aparece con un pequeño salto; puntos blancos corren por el tramo actual; los globos flotan.
- 3D: la cámara recorre el camino al cambiar de parada (2,4 a 6,5 s según el largo) y luego queda detrás de la persona; tocar la vista la detiene.

## Componentes

- **Fila de producto:** miniatura de 48 px, nombre, línea con la dirección pequeña y el precio, y a la derecha el botón de agregar (círculo con borde) o el selector de cantidad (píldora verde).
- **Dirección:** insignia oscura "3 | B" (pasillo y tramo) o con borde "FV | C" (sección y tramo). Es la misma en todas las pantallas.
- **Barra de pestañas:** Buscar, Mi lista (con contador) y Mapa. En horizontal pasa a ser un riel lateral.
- **Pie fijo:** total estimado y "Armar mi ruta".
- **Panel del recorrido:** "Parada X de N", metros que faltan, barra de progreso, letrero de la parada, productos con casilla, tramo y lado, "No lo encontré", y "Atrás" con el botón principal. La lista de productos tiene una altura máxima del 32 % de la pantalla para que el mapa siempre se vea.
- **Marcadores:** pin verde (producto), gris (marcado) y oscuro (seleccionado). En el recorrido: círculo con el número de parada, relleno verde en la parada actual (con pulso) y punto azul con el globo "Usted está aquí"; la parada actual lleva el globo "Vaya aquí · <lugar>".
- **Guía 3D:** góndolas con zócalo, parales, cinco repisas y copete del color del pasillo; letreros colgantes con número y lo que vende; persona azul; haces de luz lima en los productos. Botón "Plano" para pasar al 2D.
- **Cuenta:** pantalla opcional con Google, Apple o correo con código; "Seguir sin cuenta" siempre visible.

## Texto

Español de Colombia, tratando de usted y sin emojis. Las acciones conservan el mismo nombre en todo el flujo: "Armar mi ruta", "Empezar recorrido", "Ya lo tengo" (o "Ya tengo los N"), "No lo encontré", "Siguiente parada", "Nueva compra".

## Landing (sitio/index.html), 2026-12-17

- **Idea:** la página es un recorrido por la tienda. Cada sección es una parada con su letrero de pasillo (insignia tinta "1|A", "2|B"…), y en pantallas anchas un riel a la izquierda muestra la ruta con el punto azul "usted está aquí" que baja con el scroll.
- **Portada:** la tienda en 3D a sangre hasta el borde derecho, con la tarjeta de parada real de la app (parada, dirección, productos) que cambia con el recorrido. En celular la tarjeta va abajo y el 3D encuadra por encima (`abajo` en tienda-3d.js).
- **La ruta:** plano real con la ruta de Pincart (verde) contra el orden de la lista (terracota), cifra grande de metros que cuenta y "Probar con otra lista".
- **Para supermercados:** banda tinta (#17201B) con el resumen escrito y una pantalla blanca del panel real. Es la única sección oscura; el rótulo usa lima.
- Sin degradados, sin emojis, sin cuadrículas de cifras: las cifras van dentro de frases.

## Panel de tienda (sitio/panel/)

- Escalas de un solo tono, de claro a oscuro: **verde** para cantidad de uso (#DCEFE3, #A9D8BA, #6DB98B, #2F8F5B, #0E6B43) y **terracota** para problemas: no encontrado, sin resultado (#FBE8DA, #F2C3A2, #E09466, #C46A35, #A4501E, del tipo "despensa").
- Barras delgadas con punta redondeada de 4 px y base recta, cuadrícula tenue, un tooltip tinta al tocar o pasar el cursor, y "Ver como tabla" en cada gráfico.
- El resumen va arriba en frases numeradas, no en tarjetas de cifras.
- Siempre visible: "Demostración con datos simulados".

## Excepciones de color

- Botones de entrar con **Apple** (negro #000, texto blanco) y **Google** (blanco con borde #747775 y la G de cuatro colores), por las guías de marca de cada uno. No se usan en ninguna otra parte.
- Pantalla del lector: fondo #0B100D con velo, esquinas blancas y línea de barrido lima.


## Opciones para elegir (2026-12-17)
La lista de tiendas es la excepción a "sin tarjetas": panel gris (`--band`) con filas blancas tocables y la actual en `--gl` con borde verde y chulito. Las acciones secundarias de la entrada (Ingresar, Cambiar de tienda) son `.btn.sec.chico`, no enlaces de texto, para que se distingan del contenido.
