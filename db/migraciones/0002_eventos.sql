-- Pincart · eventos de uso dentro de la tienda y resúmenes para el panel del supermercado.
-- Qué se guarda, para qué y qué no se guarda nunca: docs/DATOS.md.
-- Nada de esta tabla identifica a una persona: "visita" es un código al azar que el celular crea al entrar
-- a la tienda y descarta al salir. No hay nombre, correo, teléfono, cuenta ni ubicación fuera del local.
-- Retención: 13 meses (para comparar con el mismo mes del año anterior); después se borran.

CREATE TABLE eventos (
  id          INTEGER PRIMARY KEY,
  visita      TEXT NOT NULL,                 -- código al azar de una visita (no de la persona)
  tienda_id   TEXT NOT NULL REFERENCES tiendas(id) ON DELETE CASCADE,
  tipo        TEXT NOT NULL CHECK (tipo IN ('visita', 'busqueda', 'agregar', 'ruta', 'parada', 'ubicacion', 'fin')),
  fecha       TEXT NOT NULL,                 -- hora local de la tienda: 'AAAA-MM-DD HH:MM'
  origen      TEXT CHECK (origen IN ('qr_carrito', 'qr_letrero', 'enlace', 'directo')),  -- visita
  termino     TEXT,                          -- busqueda: en minúsculas, como se escribió (con tildes)
  resultados  INTEGER,                       -- busqueda: cuántos productos coincidieron
  producto_id TEXT REFERENCES productos(id), -- agregar, parada
  cantidad    INTEGER,                       -- agregar
  lugar       TEXT,                          -- parada y ubicacion: 'P7' (pasillo), 'Sfrutas' (sección), 'P7B' (letrero)
  resultado   TEXT CHECK (resultado IN ('encontrado', 'no_encontrado')),             -- parada
  metros      REAL,                          -- ruta: largo de la ruta de Pincart; fin: lo caminado
  metros_lista REAL,                         -- ruta: largo si se siguiera el orden de la lista
  segundos    INTEGER                        -- fin: duración del recorrido
);
CREATE INDEX eventos_tienda_fecha ON eventos (tienda_id, fecha);
CREATE INDEX eventos_tienda_tipo ON eventos (tienda_id, tipo);

-- Resúmenes por día. El panel suma días según el rango que se elija.
CREATE VIEW resumen_diario AS
  SELECT tienda_id, substr(fecha, 1, 10) AS dia,
         COUNT(DISTINCT visita)                               AS visitas,
         SUM(tipo = 'ruta')                                   AS rutas,
         SUM(tipo = 'fin')                                    AS terminados,
         ROUND(COALESCE(SUM(CASE WHEN tipo = 'ruta' THEN metros END), 0))       AS metros_ruta,
         ROUND(COALESCE(SUM(CASE WHEN tipo = 'ruta' THEN metros_lista END), 0)) AS metros_lista
  FROM eventos GROUP BY tienda_id, dia;

CREATE VIEW visitas_por_hora AS
  SELECT tienda_id, substr(fecha, 1, 10) AS dia, CAST(substr(fecha, 12, 2) AS INTEGER) AS hora, COUNT(*) AS visitas
  FROM eventos WHERE tipo = 'visita' GROUP BY tienda_id, dia, hora;

CREATE VIEW visitas_por_origen AS
  SELECT tienda_id, substr(fecha, 1, 10) AS dia, origen, COUNT(*) AS visitas
  FROM eventos WHERE tipo = 'visita' GROUP BY tienda_id, dia, origen;

-- Lo que la gente busca y la tienda no tiene (o no tiene con ese nombre)
CREATE VIEW busquedas_sin_resultado AS
  SELECT tienda_id, substr(fecha, 1, 10) AS dia, termino, COUNT(*) AS veces
  FROM eventos WHERE tipo = 'busqueda' AND resultados = 0 GROUP BY tienda_id, dia, termino;

-- Paradas por lugar: cuántas veces se llegó y cuántas no se encontró el producto
CREATE VIEW paradas_por_lugar AS
  SELECT tienda_id, substr(fecha, 1, 10) AS dia, lugar, COUNT(*) AS paradas, SUM(resultado = 'no_encontrado') AS no_encontrados
  FROM eventos WHERE tipo = 'parada' GROUP BY tienda_id, dia, lugar;

CREATE VIEW no_encontrados AS
  SELECT tienda_id, substr(fecha, 1, 10) AS dia, producto_id, lugar, COUNT(*) AS veces
  FROM eventos WHERE tipo = 'parada' AND resultado = 'no_encontrado' GROUP BY tienda_id, dia, producto_id, lugar;

CREATE VIEW productos_agregados AS
  SELECT tienda_id, substr(fecha, 1, 10) AS dia, producto_id, COUNT(*) AS listas, SUM(COALESCE(cantidad, 1)) AS unidades
  FROM eventos WHERE tipo = 'agregar' GROUP BY tienda_id, dia, producto_id;

-- Duración de los recorridos terminados, en tramos de 5 minutos (12 = una hora o más)
CREATE VIEW duracion_recorridos AS
  SELECT tienda_id, substr(fecha, 1, 10) AS dia, MIN(segundos / 300, 12) AS tramo, COUNT(*) AS recorridos
  FROM eventos WHERE tipo = 'fin' GROUP BY tienda_id, dia, tramo;
