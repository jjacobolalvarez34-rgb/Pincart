# Costos de Pincart y cómo mantener los productos al día

Estimación del 17/12/2026 para Jacobo y su socio. Los precios de los servicios se revisaron ese día en sus páginas oficiales (enlaces al final). Para pasar a pesos se usa **1 USD = 4.000 COP**; ajústelo con la tasa del día.

## En resumen

- **La tecnología es barata.** Un piloto con una o dos tiendas cuesta unos **USD 10 al mes**, y casi todo eso son las cuentas de Apple y del dominio. Con 50 tiendas, el servidor y la base de datos suman unos USD 60 a 80 al mes.
- **Lo caro es mantener los productos al día.** Son las horas de personas para cargar el catálogo, ubicar cada producto en su pasillo y actualizar precios. Eso hay que diseñarlo bien desde el principio (sección 3).
- **Los precios tienen un riesgo legal.** Por el artículo 26 de la Ley 1480, si la app muestra un precio distinto al de la góndola, el cliente puede exigir el más bajo. No conviene mostrar precios sin una actualización diaria desde el sistema de la tienda.

## 1. Lo que se paga una sola vez o cada año

| Qué | Costo | Notas |
| --- | --- | --- |
| Cuenta de Google Play | USD 25, una vez | Para publicar en Android. |
| Cuenta de Apple Developer | USD 99 al año | Para publicar en iPhone. También es necesaria para "Continuar con Apple". |
| Dominio | USD 10 a 40 al año | Un `.com` cuesta unos USD 10 al año; un `.co`, entre USD 30 y 40. |
| Registro de marca ante la SIC | COP 1.347.500 por la primera clase; COP 673.500 por cada clase adicional (en línea, 2026) | Lo normal son dos clases: la 9 (aplicación) y la 42 (servicio en línea), unos COP 2,0 millones. Si la empresa está acreditada como mipyme, se paga COP 970.000 + 485.000. Los honorarios del abogado van aparte. |
| Revisión de la política de datos (Ley 1581) | COP 1 a 3 millones (rango para cotizar) | Una sola vez, con un abogado, antes de lanzar. |
| Builds de iPhone | Desde USD 0 | No hay Mac en el PC. Hay servicios de compilación en la nube con minutos gratis al mes, o se alquila un Mac por horas solo cuando haga falta. |

### Letreros QR por tienda

Estos letreros son los que permiten ubicarse con el lector. Se cuentan dos por pasillo (uno en cada cabecera) y uno por cada sección perimetral, como frutas o carnes. Se suma un adhesivo por carrito con el QR de entrada.

| Tienda | Letreros | Precio por letrero en PVC o acrílico, 20×20 cm (estimado) | Total aproximado |
| --- | --- | --- | --- |
| Supermercado (8 pasillos, como La Floresta) | unos 20 | COP 15.000 a 35.000 | COP 300.000 a 700.000 |
| Hipermercado (27 pasillos, como Gran Plaza) | unos 65 | COP 15.000 a 35.000 | COP 1 a 2,3 millones |
| Adhesivos para carritos | 50 a 200 | COP 1.000 a 3.000 | COP 50.000 a 600.000 |

Hay que cotizarlos con una litografía local. El papel laminado es mucho más barato, pero dura poco en un supermercado.

## 2. Lo que cuesta al mes

### Supuestos de uso

Vienen de la simulación del panel (`scripts/generar-panel.mjs`). Son un techo, porque suponen que todos los clientes aceptan compartir datos.

- **Visita:** en promedio deja unos **26 eventos** (búsquedas, productos agregados, paradas, etc.).
- **Hipermercado:** unas 550 visitas al día, unos 14.500 eventos al día.
- **Supermercado mediano:** unas 180 visitas al día, unos 3.800 eventos al día.
- **Escrituras en la base de datos:** Cloudflare D1 cuenta cada índice como una escritura más. La tabla tiene 2 índices, así que cada evento son unas 3 escrituras.
- **Espacio:** cada evento ocupa unos 250 bytes con sus índices.
- **Retención:** 13 meses (`docs/DATOS.md`). Un hipermercado ocupa unos 1,4 GB y un supermercado unos 0,4 GB.

### Precios de los servicios

| Servicio | Gratis | De pago |
| --- | --- | --- |
| Cloudflare Workers (web y app) | 100.000 solicitudes al día. **Los archivos estáticos son gratis e ilimitados**, y la web completa lo es. | USD 5 al mes con 10 millones de solicitudes. |
| Cloudflare D1 (eventos y catálogo) | 100.000 filas escritas al día y 5 GB. | Incluido en los USD 5: 50 millones de filas escritas al mes y 5 GB. Después, USD 1 por millón de filas y USD 0,75 por GB al mes. |
| Supabase (cuentas con Google y Apple) | 50.000 usuarios activos al mes. **Ojo:** el proyecto gratis se pausa tras una semana sin uso. | USD 25 al mes con 100.000 usuarios activos. |
| Correo del resumen semanal a la tienda | Los servicios de correo transaccional tienen planes gratis de unos miles de correos al mes, de sobra para esto. | Unos USD 20 al mes si algún día hiciera falta. |
| Transferencia de datos | Cloudflare no cobra por el tráfico de salida. | — |

### Tres escenarios

| | Piloto: 1 o 2 tiendas | 10 tiendas (3 grandes, 7 medianas) | 50 tiendas (15 grandes, 35 medianas) |
| --- | --- | --- | --- |
| Cloudflare (web, app y eventos) | USD 0 | USD 5 | USD 5 |
| D1: escrituras | dentro de lo gratis | unos 6 millones al mes, dentro de lo incluido | unos 31 millones al mes, dentro de lo incluido |
| D1: espacio | dentro de lo gratis | unos 7 GB: USD 1,5 | unos 34 GB: USD 22 (USD 3 con resúmenes diarios, ver abajo) |
| Cuentas (Supabase) | USD 0 | USD 0 a 25 | USD 25 |
| Correo | USD 0 | USD 0 | USD 0 a 20 |
| Apple y dominio, prorrateados | unos USD 10 | unos USD 10 | unos USD 10 |
| **Total al mes** | **unos USD 10 (COP 40.000)** | **USD 15 a 40 (COP 60.000 a 160.000)** | **USD 45 a 80 (COP 180.000 a 320.000)** |

**Cuánto cuesta cada tienda nueva en tecnología:** un hipermercado suma entre USD 2 y 3 al mes; un supermercado, menos de USD 1. Para fijar el precio del servicio pesa mucho más la puesta en marcha de cada tienda (letreros y catálogo) que la tecnología.

**Ahorro recomendado:** guardar los eventos sueltos solo 90 días y los resúmenes por día durante 13 meses. El panel sigue mostrando lo mismo y el espacio baja unas 4 veces.

**Para el piloto:** el plan gratis de Supabase se pausa si nadie entra en una semana. O se activa el plan de USD 25 al mes cuando haya usuarios reales, o se deja una tarea que lo use a diario.

## 3. Cómo mantener los productos al día

Hay que mantener cuatro datos, y cada uno cambia a un ritmo distinto:

| Dato | Cada cuánto cambia | Quién lo sabe |
| --- | --- | --- |
| Qué productos hay (altas y bajas) | Semanas | El sistema de la tienda (ERP o caja) |
| Precio | Días; en promociones, horas | El sistema de la tienda |
| Ubicación (pasillo y tramo) | Meses, cuando reorganizan | Solo la gente de la tienda: casi ningún sistema lo tiene |
| Agotado | Horas | El inventario, si lo llevan al día, o los clientes con "No lo encontré" |

### Tamaño real

Las tiendas de la demo tienen entre 127 y 194 productos.

- **Supermercado mediano real:** tiene entre 5.000 y 10.000.
- **Hipermercado:** tiene entre 25.000 y 50.000.
- **Catálogo de 30.000 productos:** el archivo pesa unos 6 MB, y comprimido cerca de 1 MB.
- **Primera visita:** baja una vez y queda guardado para usarlo sin internet.
- **Después:** solo deben bajar los cambios (ver "Cómo llega a la app").

### Soluciones, de la más simple a la más completa

1. **Plantilla de Excel en el panel**
   - Se construye primero.
   - Casi todos los sistemas de caja exportan la lista de productos con código de barras, nombre, categoría y precio.
   - La tienda sube ese archivo y Pincart lo revisa: avisa de filas sin código, precios raros o productos nuevos sin ubicación.
   - La ubicación sale de una tabla **categoría → pasillo y tramo** que se llena una vez. Son unas 50 a 150 categorías, no miles de productos.
   - Con eso queda bien ubicado entre el 80 % y el 90 % del catálogo.
   - Desarrollo: 1 a 2 semanas. Costo mensual: casi nada.
2. **Modo levantamiento para empleados, dentro de la misma app**
   - El empleado escanea el letrero QR del tramo y luego los códigos de barras de los productos que tiene enfrente. Cada código queda asignado a ese pasillo y tramo.
   - El lector que ya está instalado lee códigos de barras de producto (EAN-13), así que no hace falta otro plugin.
   - Ritmo realista: 500 a 700 productos por hora.
   - Ubicar solo lo que la tabla de categorías no resuelve: 1 a 3 horas por tienda.
   - Ubicarlo todo a mano: unas 15 horas en un supermercado mediano y 50 o más en un hipermercado.
   - Desarrollo: 1 a 2 semanas.
3. **Los clientes avisan, sin trabajo extra**
   - "No lo encontré" ya se registra.
   - El panel puede marcar **"revisar ubicación"** cuando un producto acumula reportes en el mismo pasillo. Un empleado lo confirma o lo corrige con el modo levantamiento.
   - También se puede agregar una pregunta opcional, "¿Dónde lo encontró?", para corregir sin que nadie tenga que ir.
4. **Integración automática con el sistema de la tienda**
   - Un archivo diario (por correo o SFTP) o una conexión directa al ERP. Así llegan solos los precios, las altas y las bajas.
   - Hay que hacerla una vez por cadena, según su sistema: 1 a 4 semanas. Es lo que piden las cadenas grandes.
   - **Solo con esto conviene mostrar precios** (ver riesgo legal).
5. **Fotos y nombres de productos**
   - Hoy cada producto lleva un ícono sobre el color de su departamento. Funciona sin fotos y no cuesta nada.
   - **Logyca / GS1 Colombia:** tiene catálogos de productos con foto por código de barras, como servicio de pago.
   - **Open Food Facts:** es gratis, pero su licencia obliga a compartir las mejoras de la base de datos y no cubre todos los productos.

### Cómo llega a la app

La app ya funciona así:
1. Usa los datos guardados.
2. Si hay internet, pregunta en segundo plano si hay una versión nueva.

Con catálogos reales hay que agregar dos cosas:
- **Versión por tienda:** cuando el catálogo no cambió, el servidor responde "sin cambios" y no baja nada.
- **Solo los cambios:** cuando sí cambió, baja únicamente lo que cambió desde la versión anterior, no el archivo entero.

El catálogo se guarda en D1 y se publica como archivo estático en Cloudflare. Así cada cliente lo baja del servidor más cercano sin costo por solicitud.

### Precios: el riesgo legal

El artículo 26 de la Ley 1480 de 2011 dice que, si aparecen dos o más precios, el consumidor solo paga el más bajo. La SIC lo aplica a cualquier precio exhibido, y no acepta como excusa una promoción vencida ni un error del sistema. Si la app muestra un precio desactualizado y más bajo que el de la caja, la tienda podría tener que respetarlo y arriesgarse a una sanción.

**Recomendación:**
- Mientras no exista la integración diaria (opción 4), la app no muestra precios, o muestra solo un total aproximado con un aviso claro.
- Antes de lanzar con precios, que lo revise el mismo abogado de la política de datos.

## 4. Orden sugerido

1. **Piloto:** plantilla de Excel (1), tabla de categorías, modo levantamiento (2) y avisos de clientes (3). Sin precios, o con un total aproximado. Costo mensual: unos USD 10.
2. **Antes de la segunda cadena:** actualización por cambios en la app y resúmenes diarios en la base de datos.
3. **Con una cadena grande:** integración con su sistema (4) y precios exactos.

## Fuentes (revisadas el 17/12/2026)

- Cloudflare D1, precios: https://developers.cloudflare.com/d1/platform/pricing/
- Cloudflare Workers, precios (los archivos estáticos son gratis): https://developers.cloudflare.com/workers/platform/pricing/
- Supabase, precios: https://supabase.com/pricing
- Tarifas SIC 2026 (Resolución 6167 de 2026), según guías jurídicas; confirme en sic.gov.co antes de radicar: https://www.cardenasvega.com/actualidad-juridica/cuanto-vale-registrar-una-marca y https://www.litigiosac.com/blog/registro-de-marca-colombia
- Ley 1480 de 2011, artículo 26: https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=44306
- SIC, inconvenientes con el precio: https://www.sic.gov.co/inconvenientes-con-el-precio
- Los precios de letreros, abogado y alquiler de Mac son rangos estimados para cotizar, no tarifas consultadas.
