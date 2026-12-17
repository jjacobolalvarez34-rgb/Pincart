-- Pincart · esquema inicial (SQLite; sirve tal cual en Cloudflare D1).
-- La fuente de verdad hoy es datos/ (JSON) y la app lee web/tiendas/*.json. Esta base es el paso siguiente:
-- cuando haya un panel para editar tiendas, se edita aquí y se exporta al mismo JSON (scripts/base-datos.mjs).
-- Unidades del plano: 1 unidad = tiendas.metros_por_unidad metros. Precios en pesos colombianos (enteros).
PRAGMA foreign_keys = ON;

-- Catálogo común a todas las tiendas
CREATE TABLE categorias (
  id      TEXT PRIMARY KEY,            -- 'granos'
  nombre  TEXT NOT NULL,               -- 'Granos y pastas'
  tipo    TEXT NOT NULL                -- familia de color (web/colores.js)
);
CREATE TABLE productos (
  id           TEXT PRIMARY KEY,       -- 'p01'
  nombre       TEXT NOT NULL,
  categoria_id TEXT NOT NULL REFERENCES categorias(id),
  precio       INTEGER NOT NULL CHECK (precio >= 0),
  icono        TEXT NOT NULL,          -- nombre de Lucide (web/iconos.js)
  imagen       TEXT                    -- ruta o NULL
);

-- Tiendas y su plano
CREATE TABLE tiendas (
  id                TEXT PRIMARY KEY,  -- 'la-floresta'
  nombre            TEXT NOT NULL,
  formato           TEXT NOT NULL,     -- 'Supermercado', 'Hipermercado'
  ciudad            TEXT NOT NULL,
  ficticia          INTEGER NOT NULL DEFAULT 1,
  nota              TEXT,
  version           INTEGER NOT NULL DEFAULT 1,   -- sube con cada cambio; la app solo baja versiones mayores
  ancho             REAL NOT NULL,
  alto              REAL NOT NULL,
  metros_por_unidad REAL NOT NULL,
  entrada_x REAL NOT NULL, entrada_y REAL NOT NULL,
  puerta_x1 REAL NOT NULL, puerta_y1 REAL NOT NULL, puerta_x2 REAL NOT NULL, puerta_y2 REAL NOT NULL,
  cajas_x REAL NOT NULL, cajas_y REAL NOT NULL,
  cajas_zona_x REAL NOT NULL, cajas_zona_y REAL NOT NULL, cajas_zona_w REAL NOT NULL, cajas_zona_h REAL NOT NULL,
  cajas_cantidad INTEGER NOT NULL
);
CREATE TABLE pasillos (                -- segmento a -> b: a es el extremo de la entrada (tramo A)
  tienda_id TEXT NOT NULL REFERENCES tiendas(id) ON DELETE CASCADE,
  numero    INTEGER NOT NULL,
  categoria TEXT NOT NULL,             -- lo que dice el letrero
  ax REAL NOT NULL, ay REAL NOT NULL, bx REAL NOT NULL, by REAL NOT NULL,
  PRIMARY KEY (tienda_id, numero)
);
CREATE TABLE secciones (
  tienda_id TEXT NOT NULL REFERENCES tiendas(id) ON DELETE CASCADE,
  id        TEXT NOT NULL,
  orden     INTEGER NOT NULL,
  nombre    TEXT NOT NULL,
  codigo    TEXT NOT NULL,             -- 'FV', 'CA'...
  tipo      TEXT NOT NULL,
  x REAL NOT NULL, y REAL NOT NULL, w REAL NOT NULL, h REAL NOT NULL,
  isla      INTEGER NOT NULL DEFAULT 0,
  ax REAL NOT NULL, ay REAL NOT NULL, bx REAL NOT NULL, by REAL NOT NULL,
  PRIMARY KEY (tienda_id, id)
);
CREATE TABLE gondolas (
  tienda_id TEXT NOT NULL REFERENCES tiendas(id) ON DELETE CASCADE,
  orden     INTEGER NOT NULL,
  x REAL NOT NULL, y REAL NOT NULL, w REAL NOT NULL, h REAL NOT NULL,
  PRIMARY KEY (tienda_id, orden)
);
CREATE TABLE corredores (              -- grafo por el que se camina (ya partido en cada cruce)
  tienda_id TEXT NOT NULL REFERENCES tiendas(id) ON DELETE CASCADE,
  orden     INTEGER NOT NULL,
  x1 REAL NOT NULL, y1 REAL NOT NULL, x2 REAL NOT NULL, y2 REAL NOT NULL,
  PRIMARY KEY (tienda_id, orden)
);

-- Qué vende cada tienda, dónde y a qué precio
CREATE TABLE ubicaciones (
  tienda_id   TEXT NOT NULL REFERENCES tiendas(id) ON DELETE CASCADE,
  producto_id TEXT NOT NULL REFERENCES productos(id),
  orden       INTEGER NOT NULL,
  pasillo     INTEGER,                 -- uno de los dos: pasillo o sección
  seccion     TEXT,
  x REAL NOT NULL, y REAL NOT NULL,
  precio      INTEGER,                 -- NULL = el del catálogo
  PRIMARY KEY (tienda_id, producto_id),
  CHECK ((pasillo IS NULL) <> (seccion IS NULL))
);
CREATE INDEX ubicaciones_pasillo ON ubicaciones(tienda_id, pasillo);

-- Listas de ejemplo de cada tienda
CREATE TABLE listas (
  tienda_id TEXT NOT NULL REFERENCES tiendas(id) ON DELETE CASCADE,
  id        TEXT NOT NULL,
  orden     INTEGER NOT NULL,
  nombre    TEXT NOT NULL,
  PRIMARY KEY (tienda_id, id)
);
CREATE TABLE lista_productos (
  tienda_id   TEXT NOT NULL,
  lista_id    TEXT NOT NULL,
  orden       INTEGER NOT NULL,
  producto_id TEXT NOT NULL REFERENCES productos(id),
  PRIMARY KEY (tienda_id, lista_id, orden),
  FOREIGN KEY (tienda_id, lista_id) REFERENCES listas(tienda_id, id) ON DELETE CASCADE
);

-- Cuentas (cuando se active el servicio elegido; ver web/cuenta.js). La lista sin cuenta vive en el celular.
CREATE TABLE usuarios (
  id        TEXT PRIMARY KEY,
  correo    TEXT UNIQUE,
  creado_en TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE listas_usuario (
  usuario_id TEXT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  tienda_id  TEXT NOT NULL REFERENCES tiendas(id),
  contenido  TEXT NOT NULL,            -- JSON { list, qty, done } igual al de localStorage
  cambiado_en TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (usuario_id, tienda_id)
);
