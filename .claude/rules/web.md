---
paths:
  - "web/**"
---
# Reglas de la web

- Sin framework ni build: HTML, CSS y JS planos. No agregues dependencias de npm a la web.
- Todo `app.js` vive dentro de un bloque `{ ... }`. Las secciones van marcadas con `/* ---------- Nombre ---------- */`. Agrega código en la sección que corresponda y actualiza `docs/METODOS.md` si creas o renombras una función importante.
- Los textos visibles van en español de Colombia, tratando de usted y sin emojis. Las acciones conservan el mismo nombre en todo el flujo: "Armar mi ruta", "Empezar recorrido", "Ya lo tengo", "No lo encontré".
- Todo dato que llegue de `data.json` o de la persona pasa por `esc()` antes de entrar a HTML o SVG.
- Áreas táctiles de 44 px como mínimo y campos de 16 px (para que iOS no haga zoom).
- Animaciones siempre activas: no dependen de `prefers-reduced-motion` ni del ahorro de batería (decisión de Jacobo, 2026-12-16). Que sean cortas, con sentido y sin rebotes exagerados.
- La guía del recorrido arranca en 3D (`web/tienda-3d.js`); el plano 2D queda a un toque (`#b3d`). Si se agrega una clase de three.js, va en `scripts/three/entrada.mjs` y se regenera con `pwsh -File scripts/empaquetar-three.ps1`.
- Colores solo de los tokens de `:root` en `index.html`. No inventes colores nuevos sin anotarlos en `docs/DISENO.md`.
- Mapa: unidades del local (0,5 m cada una; el tamaño depende de la tienda). Los marcadores usan `at(x, y)` para mantener su tamaño en pantalla.
- Después de cambiar la web: `pwsh -File scripts/pruebas.ps1`.
