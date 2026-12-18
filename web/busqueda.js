/* Pincart · búsqueda de productos. La usan la app, el simulador del panel y las pruebas.
   Ignora tildes, mayúsculas y signos; busca la frase completa o todas sus palabras en cualquier orden
   (sin "de", "la", "para"…) y acepta el plural. Busca en el nombre, la categoría, la sección y los sinónimos
   del producto ("sin lactosa" encuentra "Leche deslactosada 1 L"). Los sinónimos viven en datos/catalogo.json. */
(function (g) {
  const VACIAS = new Set(['de', 'del', 'la', 'el', 'los', 'las', 'y', 'en', 'con', 'para', 'por', 'un', 'una', 'x']);
  const normal = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9ñ ]+/g, ' ').replace(/\s+/g, ' ').trim();
  // plural a singular, sin pretender ser un diccionario: "limones" -> "limon", "papas" -> "papa"
  const raiz = w => w.length > 4 && w.endsWith('es') ? w.slice(0, -2) : w.length > 3 && w.endsWith('s') ? w.slice(0, -1) : w;
  const palabras = t => normal(t).split(' ').filter(w => w && !VACIAS.has(w)).map(raiz);
  const texto = (p, seccion) => normal([p.nombre, p.categoria || '', seccion || '', ...(p.sinonimos || [])].join(' '));
  function coincide(p, termino, seccion) {
    const t = normal(termino);
    if (!t) return true;
    const h = texto(p, seccion);
    if (h.includes(t)) return true;
    const w = palabras(termino);
    return w.length > 0 && w.every(x => h.includes(x));
  }
  g.PincartBusqueda = { normal, palabras, coincide };
})(typeof window !== 'undefined' ? window : globalThis);
