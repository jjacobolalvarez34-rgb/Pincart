# Marca Pincart

Identidad definida el 18/12/2026 (dirección A, "Pin con carrito"). El lienzo con todos los tableros está en claude.ai: "Pincart · Identidad de marca". Archivos listos para usar en `web/brand/`.

## Idea

Un pin de mapa con una canasta y dos ruedas recortadas. La manija del carrito se sale por la esquina superior izquierda: eso lo separa de cualquier "carrito dentro de un pin". Se lee como ubicación de lejos y como mercado de cerca.

Voz: **un amigo que conoce el supermercado.** Dice dónde está cada cosa, sin vender y sin rodeos. Español de Colombia, tratando de usted, sin emojis.

## Logo

| Archivo (`web/brand/svg/`) | Cuándo |
| --- | --- |
| `pincart-horizontal.svg` | Principal: encabezados, documentos, landing |
| `pincart-horizontal-negativo.svg` | Sobre albahaca o fotos oscuras |
| `pincart-horizontal-sobre-tinta.svg` | Sobre tinta (`#15211B`): símbolo en lima, nombre en blanco |
| `pincart-horizontal-una-tinta.svg` | Impresión a un color |
| `pincart-apilado.svg` / `-negativo.svg` | Espacios cuadrados, pantalla de inicio |
| `simbolo.svg`, `simbolo-blanco.svg`, `simbolo-tinta.svg` | Marcador de producto en el mapa, avatar |
| `simbolo-pequeno-sin-manija.svg` | 32 px o menos (favicon, notificaciones) |
| `icono-app.svg` y `png/icono-app-*.png` | Ícono de la app (1024, 512, 192) |
| `png/favicon-32.png`, `png/favicon-48.png` | Favicon |

- El nombre va siempre en minúscula dentro del logo: **pincart**. En un texto corrido se escribe "Pincart".
- El nombre del logo ya está convertido en trazos: no depende de tener la fuente instalada.
- Espacio libre alrededor: al menos el alto de la canasta del carrito.
- Tamaño mínimo: símbolo 16 px, logo horizontal 80 px de ancho.
- No se rota, no se estira, no lleva sombra, degradado ni borde. Por encima de 32 px siempre lleva la manija.

## Color

Tokens en `web/brand/marca.css` (prefijo `--pc-`).

| Nombre | Hex | Uso |
| --- | --- | --- |
| Albahaca | `#0F6B45` | Marca, botón principal, ruta en el mapa |
| Albahaca oscura | `#0A4D31` | Botón presionado, textos verdes |
| Tinta | `#15211B` | Texto e insignia del pasillo |
| Lima ruta | `#B8E34A` | Tramo de la dirección y ruta sobre fondo oscuro. Poco. |
| Tomate | `#E0532F` | "No lo encontré" y alertas. Como texto: `#B83A1B` |
| Papel | `#F6F4EC` | Fondos de sección y tarjetas |
| Azul "usted está aquí" | `#2F6FE0` | Solo el punto de ubicación |

Proporción en una pantalla: blanco 50, papel 20, tinta 14, albahaca 11, lima 3, tomate 2.

Secciones del mercado (fondo / ícono): frutas y verduras `#E2F1DA`/`#2F7A3A`, carnes `#F8E3DF`/`#A3402F`, lácteos `#E0ECF7`/`#2F5F96`, panadería `#F6ECD8`/`#8A5A1C`.

## Tipografía

Ambas con licencia OFL, empaquetadas en `web/brand/fonts/` (funcionan sin internet).

- **Bricolage Grotesque** 600 y 800: logo, títulos, número del pasillo. Solo de 20 px para arriba.
- **Figtree** 400 a 700: textos, botones y listas. Precios y metros con `font-variant-numeric: tabular-nums`.

Escala: título 34/36 800 · parada 22/26 800 · texto 16/24 400 · botón 16 700.

## Componentes clave

- **Dirección "3 | B"**: pasillo en tinta con el tramo en lima; una sección (FV, CA, PA, LH) va con borde tinta y fondo transparente. Es el sello de la marca: igual en búsqueda, lista, mapa, recorrido y letrero físico. `aria-label="Pasillo 3, tramo B"`.
- **Marcadores**: producto = símbolo; parada actual = círculo albahaca con número y halo `#CDE6D8`; parada siguiente = círculo blanco con borde tinta; usted está aquí = punto azul con halo.
- **Botones**: principal albahaca con texto blanco (radio 14); secundario blanco con borde `#CFCBBE`; "No lo encontré" como texto en `#B83A1B`; sugerencias como píldoras papel.
- **Letrero físico del pasillo**: fondo albahaca, número grande en Bricolage 800, categorías en blanco, "Escanee con pincart para ubicarse" en lima y el QR.
- **Adhesivo del carrito**: "Haga su mercado sin dar vueltas", QR y "Escanee y arme su ruta".

## Reglas

Sí: la dirección en todas partes; fondos blancos y papel; el verde para la acción principal, la ruta y el ícono; mismas palabras para la misma acción ("Armar mi ruta", "Ya lo tengo", "No lo encontré"); ilustrar con el mapa y la ruta reales de la app; firma pequeña "Co-creado con Mamut Herd" en el pie de la web y en Ajustes.

No: degradados, brillos, emojis, tarjetas de colores para separar secciones; logo sobre fondos sin contraste; tomate para algo que no sea un problema; colores nuevos sin anotarlos aquí; imitar los colores de un supermercado cliente.

## Redes

Usuario sugerido: `@pincart.app` (confirmar que esté libre). Foto de perfil = ícono de la app.
