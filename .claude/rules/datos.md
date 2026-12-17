---
paths:
  - "datos/**"
  - "web/tiendas/**"
  - "scripts/generar-tiendas.mjs"
  - "tests/datos.test.mjs"
---
# Reglas de datos (tiendas y catálogo)

- **La fuente está en `datos/`**: `datos/catalogo.json` (categorías con su "tipo" de color y productos) y `datos/tiendas/<id>.json` (plano compacto: bloques de pasillos, secciones, corredores principales, entrada, cajas y listas por nombre de producto).
- `web/tiendas/*.json` **se genera**, no se edita a mano: `node scripts/generar-tiendas.mjs`. Una prueba falla si quedó desactualizado. El mismo comando regenera `db/semilla.sql` (base SQLite / D1, esquema en `db/migraciones/`; ver `scripts/base-datos.mjs`).
- Producto del catálogo: `id` (p01…), `nombre`, `categoria` (id de `categorias`), `precio` (COP, entero), `icono` (nombre de Lucide que exista en `web/iconos.js`) e `imagen` (ruta o null).
- Cada tienda decide qué vende con las `categorias` de sus pasillos y secciones. Las listas guardadas usan nombres de producto; el generador falla si la tienda no vende alguno.
- Un "tipo" nuevo necesita su color en `DEPT` de `web/colores.js` y en `docs/DISENO.md`. Un ícono nuevo se copia de lucide-static (ISC) a `web/iconos.js`.
- Todas las tiendas son **ficticias** (`"ficticia": true`). Nunca uses nombres, logos ni planos de cadenas reales.
