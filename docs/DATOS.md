# Datos que recoge Pincart

Qué se registra dentro de la tienda, para qué sirve, cómo se resume para el supermercado y qué no se guarda nunca. La página pública equivalente es `sitio/datos/index.html` (`/datos/`). Cualquier dato nuevo se agrega aquí primero, con su motivo.

## Principios

1. **Solo lo que pasa dentro de la tienda.** No se usa el GPS ni se sabe nada de la persona fuera del local.
2. **Anónimo de origen.** Cada visita tiene un código al azar (`visita`) que el celular crea al abrir la tienda y no se vuelve a usar. No hay identificador del aparato ni de la persona.
3. **Nada sale sin permiso.** Los eventos quedan en el celular. Al terminar el recorrido se pregunta una sola vez: "¿Comparte este recorrido con la tienda?". Si la respuesta es "No, gracias", se borra lo guardado y no se registra más. La respuesta se cambia en "Datos y privacidad" dentro de la app.
4. **La cuenta no se cruza con el uso.** La cuenta (Google o Apple) guarda nombre y correo solo para sincronizar listas. Nunca se une con los eventos.
5. **El supermercado ve sumas, no visitas.** El panel muestra totales por día. Una búsqueda hecha menos de 5 veces en el periodo no aparece.
6. **Se borra a los 13 meses.**

## Eventos (web/medicion.js -> tabla `eventos`, db/migraciones/0002_eventos.sql)

| Tipo | Campos | Para qué |
| --- | --- | --- |
| `visita` | `origen`: qr_carrito, qr_letrero, enlace, directo | Cuántas personas usan Pincart y por dónde llegan |
| `busqueda` | `termino` (minúsculas, como se escribió), `resultados` | Lo que buscan y no hay (`resultados = 0`). Se registra cuando la persona deja de escribir 1,5 s. Si parece un correo (`@`) o un teléfono (7 o más dígitos), no se guarda |
| `agregar` | `producto_id`, `cantidad` | Lo que más se lleva |
| `ruta` | `metros`, `metros_lista` | Cuánto camino ahorra la ruta |
| `parada` | `producto_id`, `lugar` (P7, Sfrutas), `resultado`: encontrado o no_encontrado | Dónde no encuentran los productos: agotados, mal ubicados o letreros confusos. Una vez por producto y visita |
| `ubicacion` | `lugar` (código del letrero leído, P7B) | Si los letreros con QR se usan |
| `fin` | `metros`, `segundos` | Cuánto dura el recorrido de verdad |

Todos llevan `visita`, `tienda_id` y `fecha` (hora local, AAAA-MM-DD HH:MM). Nada más: la prueba `tests/medicion.test.mjs` falla si aparece otro campo.

**No se guarda nunca:** nombre, correo o teléfono junto a lo que se busca; ubicación fuera de la tienda; fotos (la cámara solo lee el código del letrero, en el celular); contactos ni otras apps; pagos.

## Resúmenes (vistas SQL, las mismas para la demo y el servicio real)

| Vista | Qué responde |
| --- | --- |
| `resumen_diario` | Visitas, rutas, recorridos terminados y metros (ruta contra orden de la lista) por día |
| `visitas_por_hora` | A qué hora llega la gente (turnos y reposición) |
| `visitas_por_origen` | Si el QR del carrito funciona como entrada |
| `busquedas_sin_resultado` | Surtido que piden y no hay |
| `paradas_por_lugar` | Porcentaje de paradas sin encontrar el producto, por pasillo y sección |
| `no_encontrados` | Producto y lugar que más reportan |
| `productos_agregados` | Lo más agregado a las listas |
| `duracion_recorridos` | Recorridos por tramos de 5 minutos |

## Panel de la tienda (sitio/panel/)

- **Resumen escrito:** siete frases con lo importante, cada una lleva a su gráfico. Es también el resumen que se imprimiría o se mandaría por correo cada lunes.
- **Gráficos:** visitas por día (barras), plano de calor de "No lo encontré" por pasillo y sección, lo que buscan y no tienen, lo que más llevan, a qué hora llegan (día por hora), cuánto dura el recorrido (histograma con la mediana) y cómo llegan a Pincart.
- **Periodo:** 7 o 30 días, comparado con el periodo anterior.
- **Exportar:**
  - resumen en PDF (hoja de impresión del navegador);
  - CSV para Excel en español (separado por punto y coma, coma decimal, UTF-8 con BOM), uno por tabla;
  - todo en JSON.
- **Accesible:** cada gráfico tiene "Ver como tabla" y un tooltip al tocar o pasar el cursor.

## Datos de la demostración

`node scripts/generar-panel.mjs` simula 60 días de visitas en las dos tiendas demo con el motor de ruta real:
- horas pico, fines de semana y días de quincena;
- cinco productos que se agotan seguido;
- dos pasillos con letreros confusos.

Los eventos pasan por SQLite con el esquema real y el panel lee las vistas. El JSON resultante (`sitio/panel/datos/*.json`) dice `"simulado": true` y el panel lo muestra en pantalla. Con `--base` también guarda los eventos en `db/eventos-demo.sqlite` (fuera de git).

## Legal (Colombia)

Datos anónimos de uso dentro de la tienda. Aun así, se aplican la Ley 1581 de 2012 y el Decreto 1377 de 2013 a las cuentas (nombre y correo). Antes de lanzar hace falta:
- una política de tratamiento de datos revisada por un abogado;
- un canal de contacto para los derechos de las personas (conocer, actualizar, rectificar, suprimir y revocar);
- el registro de la base de datos ante la SIC, si aplica.

Está en `docs/PENDIENTES.md`.
