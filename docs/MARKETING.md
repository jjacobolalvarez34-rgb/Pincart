# Pincart: guía para el agente de marketing

Lea esto completo antes de escribir cualquier pieza. Si algo no está aquí, pregunte a Jacobo antes de inventarlo.

## Qué es, en una frase
Pincart es una app para el celular que le muestra a la persona en qué pasillo está cada producto de su lista y la ruta más corta por el supermercado, de la entrada a las cajas.

## El problema
- En un supermercado grande se pierde tiempo buscando: se recorre el mismo pasillo dos o tres veces y se olvidan cosas.
- Dentro del local casi nunca hay buena señal, así que las apps que dependen de internet fallan justo ahí.
- Los mapas de tienda que existen son planos difíciles de leer en un celular.

## Cómo lo resuelve (lo que hace hoy la demo)
1. **Arme su lista:** busca productos o carga una lista guardada. Cada producto trae su dirección fija: pasillo y tramo (por ejemplo, `3 | B`).
2. **Sepa dónde está:** la misma dirección aparece en la lista, el mapa y el recorrido.
3. **Siga la ruta:** una parada a la vez. La guía se ve en 3D: "Usted está aquí", "Vaya aquí" y la cámara recorre el pasillo hasta el producto. También hay un plano 2D a un toque.
4. **"No lo encontré":** el producto pasa al final y la ruta se recalcula.
5. **Funciona sin señal:** después de la primera visita, la app y el mapa quedan guardados en el celular. Si no hay conexión lo dice con discreción ("Sin conexión · usando datos guardados del 17/12") y sigue funcionando.
6. **Letreros con código QR (demostración técnica):** al escanear el letrero de un pasillo con la cámara del celular, la app sabe dónde está la persona y arma la ruta desde ahí. Todavía no hay letreros instalados en ninguna tienda.

## Estado real (no exagerar)
- Es una **demostración**. Las dos tiendas son **ficticias**: "Supermercado La Floresta" (Medellín, unos 3.500 m²) e "Hipermercado Gran Plaza" (Bogotá, unos 13.000 m²). Los productos, precios y planos son inventados.
- No hay convenios con ninguna cadena. No hay usuarios ni cifras de uso.
- La app de Android y iPhone está en construcción; hoy se prueba en el navegador del celular.
- Las cuentas (entrar con Google o con Apple) aún no están activas. Sin cuenta, la lista queda en el celular.
- El panel para supermercados es una **demostración con datos simulados** (`/panel/`). No hay tiendas usándolo.

## Lo que sí se puede decir
- "Le muestra en qué pasillo está cada producto."
- "La ruta más corta de la entrada a las cajas."
- "Funciona sin señal dentro del local" (después de la primera visita).
- "Pasillo y tramo, siempre igual en la lista, el mapa y el recorrido."
- Ejemplo de la demo, **siempre marcado como ejemplo**: en la tienda de prueba más grande, una lista de 20 productos se recorre en 514 m con la ruta de Pincart, frente a 1.007 m siguiendo la lista en el orden en que se escribió.

- Para supermercados, siempre como demostración: "Sepa qué buscan sus clientes y no encuentran", "en qué pasillo no encuentran los productos", "resumen semanal en PDF, Excel o JSON".
- Privacidad: "No guarda su nombre junto a lo que busca", "no usa GPS", "solo se comparte si usted acepta, al terminar el recorrido".

## Lo que no se puede decir
- Nombres, logos o fotos de cadenas reales (Éxito, Jumbo, Olímpica, D1, Ara, Carulla, Makro u otras) ni dar a entender alianzas.
- Porcentajes de ahorro de tiempo o dinero como si fueran medidos con personas reales.
- "Gratis", "disponible en Google Play / App Store", "miles de usuarios" o cualquier dato que no exista todavía.
- Que usa GPS o ubicación exacta: la posición es la última parada confirmada o el último letrero QR escaneado. Los beacons son un plan, no una función.
- Que ya hay letreros QR en tiendas: solo existe la función en la demo.
- Cifras del panel demo (visitas, "pan sin gluten 34 veces", porcentajes) como si fueran reales: son simuladas.
- Que Pincart "vende" o "monetiza" datos: no lo hace y no se debe insinuar.

## A quién le habla
- **Quien hace el mercado de la casa** (principal): 25 a 55 años, compra semanal o quincenal en supermercado grande, con el celular en una mano y el carrito en la otra. Quiere salir rápido y no olvidar nada.
- **Persona mayor o con poca paciencia para buscar**: necesita letra grande, pocos pasos y que nada dependa de la señal.
- **Supermercados** (a futuro, sin mensaje público todavía): ven a Pincart como una forma de que la gente encuentre lo que busca. El modelo de negocio no está definido; no escriba ofertas para ellos.

## Tono y voz
- Español de Colombia, **tratando de usted**. Frases cortas y concretas. Nada de anglicismos innecesarios.
- Sin emojis. Sin signos de exclamación en serie. Sin frases de relleno ("revolucionario", "la mejor experiencia", "potenciado por IA").
- Los nombres de las acciones se escriben igual que en la app: **"Armar mi ruta"**, **"Empezar recorrido"**, **"Ya lo tengo"**, **"No lo encontré"**, **"Probar la demo"**.
- Frase principal de la marca hoy: **"Haga su mercado sin dar vueltas."**

## Marca (provisional)
- Nombre: **Pincart** (pin + carrito). La marca no está registrada todavía: no use ® ni ™.
- Logo: una P blanca sobre un cuadro verde con un punto verde lima. Es **provisional**; Jacobo y su socio lo van a definir. No lo modifique ni lo use en piezas impresas.
- Colores: verde `#0E6B43` (principal), tinta `#17201B` (texto), blanco, verde lima `#9BE22D` solo como acento pequeño. El azul `#2B6FD6` solo marca "Usted está aquí".
- Letra: Instrument Sans.
- Estilo visual: limpio, mucho blanco, listas con divisores. Nada de degradados, cuadrículas de cifras ni ilustraciones genéricas.

## Material disponible
- Landing: `sitio/index.html` (se arma con `node scripts/sitio.mjs` y se ve en `dist/sitio`).
- Demo de la app: `web/` (en el sitio, en `/app/`).
- Capturas de la app en celular: `logs/diseno/` (se regeneran con `pwsh -File scripts/prueba-usuario.ps1 -Nombre <algo>`).
- Imágenes del recorrido en 3D: `logs/renders/` (`node scripts/renders.mjs`).
- Capturas de la landing: `logs/sitio/` (`node scripts/prueba-sitio.mjs`).

## Preguntas frecuentes (respuestas aprobadas)
- **¿Funciona en cualquier supermercado?** Por ahora es una demostración con dos tiendas de ejemplo. Cada tienda necesita su mapa.
- **¿Necesita internet?** Para abrirla la primera vez sí. Después funciona sin señal dentro del local.
- **¿Hay que crear una cuenta?** No. La cuenta será opcional y servirá para tener las listas en otro celular.
- **¿Cómo sabe dónde estoy?** Hoy, por la última parada que usted marcó. Más adelante, con códigos QR en los letreros de los pasillos.
- **¿Cuánto cuesta?** Aún no está definido.

## Antes de publicar cualquier pieza
Toda pieza pasa por Jacobo. Nada se publica, se envía ni se pauta sin su aprobación.
