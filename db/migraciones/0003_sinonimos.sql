-- Sinónimos por producto para la búsqueda ("sin lactosa" encuentra "Leche deslactosada 1 L").
-- Lista en JSON (por ejemplo ["sin lactosa","deslactosada"]) o NULL. La búsqueda está en web/busqueda.js.
ALTER TABLE productos ADD COLUMN sinonimos TEXT;
