# Landing de Pincart: un recorrido por el supermercado

La landing le vende a **supermercados** (gerentes y dueños). La persona que hace mercado es la prueba, no el público principal. La página es un recorrido: se entra al supermercado, se pasa por cinco pasillos y se termina en las cajas, que es donde se pide el piloto.

Referencia visual y de textos: `docs/esqueleto.html` (ábralo en el navegador). Marca: `docs/MARCA.md`.

## Flujo

1. **Entrada (hero).** Fondo tinta. Título: "Sus clientes encuentran todo. Usted sabe qué no encontraron." Botones: "Pedir un piloto gratis" y "Ver la demo".
2. **Pasillo 1 · El problema.** "Lo que no se encuentra, no se vende." Tres puntos: el cliente se va sin preguntar, lo agotado no avisa, nadie le cuenta qué falta.
3. **Pasillo 2 · Cómo funciona.** Tres pasos: mapeamos su local, pegamos los QR, sus clientes lo usan (sin descargar y sin señal).
4. **Pasillo 3 · Lo que ve su cliente.** Una parada del recorrido con la dirección "3 | B".
5. **Pasillo 4 · Lo que ve usted.** El resumen semanal del panel con tres cifras y el enlace al panel de ejemplo.
6. **Pasillo 5 · Qué hace cada uno.** Lo que hace Pincart y lo poco que hace el supermercado.
7. **Cajas · Piloto.** "Pruébelo 30 días en un local, gratis." WhatsApp y "Agendar una visita".
8. **Servicio al cliente.** Preguntas de gerentes (inventario, datos, señal, descargas).
9. **Salida (pie).** Enlace "¿Hace mercado? Pruebe la demo", WhatsApp, redes y "Co-creado con Mamut Herd".

## El momento de cine (solo en la entrada)

- Al cargar: la cámara está en la calle, de noche, frente a la puerta del supermercado en 3D. Avanza, cruza la puerta y sube hasta ver la tienda desde arriba. Ahí la ruta en lima se dibuja de la entrada a las cajas, con las paradas numeradas. Duración: 4 a 6 segundos. Se puede saltar con un toque.
- Reutilizar el modelo 3D del local que ya tiene la app (Supermercado / Hipermercado). Nada de video pesado.
- Después del hero, la página baja **normal**: sin secuestrar el scroll y sin pegar secciones.
- **Línea de ruta:** una línea lima fina baja por el costado izquierdo y se llena según el avance. Cada letrero de pasillo se "enciende" (de gris a tinta y lima) cuando la línea llega a él.
- **Letreros de sección:** la insignia "1 | A" y "Pasillo 1 · El problema" en mayúsculas pequeñas, igual que en la app.
- **Celular:** una versión liviana de la entrada (plano visto desde arriba con la ruta dibujándose, sin cruzar la puerta) si el equipo es lento o la pantalla es pequeña.
- **Reducir movimiento:** con `prefers-reduced-motion` todo aparece en su estado final, sin animación.
- Rendimiento: la entrada no puede retrasar el título ni los botones. El texto carga primero; el 3D después.

## Lo que falta por llenar

Los textos entre corchetes son datos que no se inventan: `[DATO CON FUENTE]`, `[TIEMPO]` de montaje, `[PRECIO]` mensual por local, `[CONFIRMAR]` qué hace el supermercado y la integración con inventario, `[NÚMERO]` de WhatsApp. Si un dato no está, se deja el marcador y se anota en PENDIENTES.
