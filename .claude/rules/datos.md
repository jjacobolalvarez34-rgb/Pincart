---
paths:
  - "web/data.json"
  - "tests/datos.test.mjs"
---
# Reglas de datos (web/data.json)

- Producto: `id` (p01…), `nombre`, `categoria`, `x`, `y`, `precio` (COP, entero), `icono` (nombre de Lucide que exista en `ICONS` de app.js), `imagen` (ruta o null) y uno de `pasillo` (1–8) o `seccion` (frutas, carnes, lacteos, panaderia).
- Las coordenadas deben caer dentro del local y junto a su pasillo o sección. Si mueves un producto, corre las pruebas: `tests/datos.test.mjs` lo valida.
- Las `listas` solo referencian ids que existan.
- Para agregar un ícono nuevo, cópialo de lucide-static (licencia ISC) al objeto `ICONS` de app.js.
