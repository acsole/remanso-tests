# Explicación de las pruebas de Remanso

## Para qué sirve este documento

Este documento explica cada prueba de la suite: qué verifica, por qué existe, a quién protege y por qué se escribió de la manera en que se escribió. Está pensado para cualquier persona, sepa o no programar. Cada término técnico se explica la primera vez que aparece, y al final hay un glosario con todos.

Cómo leerlo:

- Si querés entender **cómo está armada la suite en general**, empezá por "Decisiones de arquitectura de la suite".
- Si querés entender **una prueba en particular**, andá directo a su sección. Todas tienen los mismos apartados, en el mismo orden.
- Si querés **hacer una prueba a mano**, el documento que corresponde es `GUIA_PRUEBAS_MANUALES.md`.

Documentos relacionados, en la carpeta `docs/`:

- `PLAN_DE_PRUEBAS.md`: el resultado esperado de cada prueba, escrito antes de ejecutarlas.
- `INFORME_DE_RESULTADOS.md`: qué pasó al correrlas.
- `REGISTRO_DE_CAMBIOS.md`: cada cambio a la app y a las pruebas, con su motivo (los cambios a las pruebas se numeran C-01, C-02, etc.).

**Sobre el marcador `[BASE_URL]`:** donde este documento necesita nombrar la dirección del sitio publicado de Remanso, escribe `[BASE_URL]`. Es un marcador a propósito: la dirección real no se publica en este repositorio. Quien corra la suite contra un sitio publicado pone ahí la dirección que corresponda.

Las rutas de archivos se dan relativas a la carpeta de la suite (por ejemplo `tests/fechas.spec.ts`). Los números de línea son aproximados: sirven para ubicarse, y pueden moverse si el archivo cambia.

---

## Decisiones de arquitectura de la suite

Estas decisiones valen para todas las pruebas. Cada una tiene su porqué y la alternativa que se descartó.

### 1. Repositorio aparte, que prueba la app desde afuera, por una dirección

- **Qué es:** la suite vive en su propia carpeta, separada de la app (`remanso-app`). No importa ni modifica el código de la app: abre un navegador, entra a la dirección web de la app y la usa como lo haría una persona.
- **Por qué:** así la misma suite puede probar cualquier versión de la app (la copia local, otra copia, o el sitio publicado) sin cambiar una línea. Y una prueba que usa la app como una persona detecta lo que una persona sufriría.
- **Alternativa descartada:** poner las pruebas dentro de la app y probar funciones sueltas del código. Eso ata las pruebas a cómo está escrito el código por dentro, y no permite comparar con el sitio publicado.

### 2. Un servidor local propio, sin dependencias

- **Qué es:** `tools/servir-app.mjs` es un programa corto que entrega los archivos de la app en `http://localhost:4173`, como lo haría el servicio de alojamiento del sitio publicado. Usa solo lo que trae Node.js (el programa que ejecuta JavaScript fuera del navegador), sin paquetes extra.
- **Por qué:**
  - La app usa rutas que empiezan con `/` (por ejemplo `/sw.js`). Por eso la carpeta se sirve en la raíz del sitio (comentario al principio del archivo, líneas 1 a 8).
  - El service worker (el pequeño programa que la app instala en el navegador para funcionar sin conexión) solo funciona en una dirección `http://localhost` o `https://`, no abriendo el archivo con doble clic.
  - Entrega los archivos con `Cache-Control: no-store` (línea 45 aprox.), para que el navegador no use una copia vieja guardada.
  - Si un archivo no existe, devuelve la página 404 de la app con el código 404, como haría el sitio real (líneas 47 a 51 aprox.).
  - Comprueba que la ruta pedida no salga de la carpeta de la app (líneas 39 a 41 aprox.), para no entregar por error archivos de otra parte de la computadora.
- **Alternativa descartada:** instalar un paquete de servidor de terceros. Agrega una dependencia más que instalar y mantener, para algo que se resuelve en unas 60 líneas.

### 3. Dirección configurable: `BASE_URL`, `PORT` y `APP_DIR`

- **Qué es:** tres variables de entorno (valores que se le pasan a un programa desde la terminal, sin tocar el código) deciden contra qué se prueba. Están en `playwright.config.ts` (líneas 6 a 15 aprox.) y en `tools/servir-app.mjs` (líneas 17 y 18 aprox.).
  - `BASE_URL`: si existe, la suite prueba ese sitio (por ejemplo `[BASE_URL]`) y **no** arranca el servidor local.
  - `PORT`: el puerto del servidor local; 4173 si no se indica otro.
  - `APP_DIR`: qué carpeta de la app sirve el servidor local; `../remanso-app` si no se indica otra.
- **Por qué:** permite comparar versiones (la copia local contra el sitio publicado) con la misma suite, y correr varias suites a la vez en puertos distintos sin que choquen.
- **Detalle:** `reuseExistingServer: false` (línea 52 aprox. de `playwright.config.ts`) hace que la suite nunca use un servidor que ya estuviera abierto. Así se tiene la certeza de probar la carpeta indicada y no otra.
- **Alternativa descartada:** escribir la dirección fija en el código. Obligaría a editar las pruebas para cada versión.

### 4. Un navegador nuevo y vacío para cada prueba

- **Qué es:** Playwright (la herramienta que maneja el navegador) crea, para cada prueba, un "contexto" nuevo: un navegador limpio, sin datos guardados, sin cookies y sin service worker, que se borra al terminar. Es el comportamiento normal de Playwright cuando la prueba pide `page`.
- **Por qué:** cada prueba empieza desde cero. Ninguna depende de lo que dejó otra, ni del orden en que se corren. Si una falla, se sabe que el problema está en ella y no en una anterior.
- **Alternativa descartada:** compartir un navegador entre pruebas. Ahorra unos segundos, pero un dato que deja una prueba puede hacer pasar o fallar a otra sin motivo.

### 5. Buscar elementos por el texto visible o por su rol, no por clases de diseño

- **Qué es:** un **localizador** es la forma en que una prueba encuentra un elemento de la página. La suite usa sobre todo:
  - `getByRole`: busca por el **rol** (botón, casilla, pestaña, título, barra de progreso) y por el nombre que le da la app. Ese nombre es el que lee un **lector de pantalla** (el programa que lee la pantalla en voz alta a personas ciegas o con baja visión).
  - `getByText`: busca por el texto que se ve.
  - `getByLabel`: busca un campo por la etiqueta que lo describe.
- **Por qué:** es lo que percibe una persona. Las clases de diseño (los nombres que usa la hoja de estilos para dar color y forma) cambian seguido al rediseñar, y la prueba se rompería sin que la app tenga un error. De paso, si una prueba no encuentra un botón por su nombre accesible, eso también es una señal para la accesibilidad.
- **Sin excepciones hoy:** las pruebas 7b y 7c leían el total de agua con la clase de diseño `.gauge-amount`; la revisión de esta documentación lo detectó y se cambió por el nombre accesible del indicador (cambio C-07 del registro).
- **Alternativa descartada:** localizadores por clases o por la estructura de la página. Frágiles ante cualquier cambio de diseño.

### 6. Reloj simulado y zona horaria fija (Montevideo)

- **Qué es:** `playwright.config.ts` fija la zona horaria del navegador en `America/Montevideo` y el idioma en `es-ES` (líneas 34 y 35 aprox.). Además, las pruebas que dependen de la fecha o la hora instalan un **reloj simulado** con `page.clock.install(...)`: la página cree que es la fecha y hora que la prueba elige.
- **Por qué:**
  - Varias conductas dependen de la hora: el registro a las 21:30, el cambio de día a medianoche, el cálculo "si me duermo ahora". Sin controlar la hora, la prueba daría un resultado distinto según cuándo se corra.
  - La zona horaria fija hace que el resultado sea el mismo en cualquier computadora del mundo.
  - Las fechas se escriben con su desfase (por ejemplo `2026-12-21T21:30:00-03:00`), para que sean exactamente las 21:30 de Uruguay.
  - Con el reloj instalado, las esperas internas de la app (por ejemplo, la pausa de 320 milisegundos antes de pasar de pregunta en el test de burnout) también quedan bajo control: la prueba las hace avanzar con `page.clock.runFor(...)`.
- **Alternativa descartada:** correr las pruebas "a la hora que toque" o esperar en tiempo real. Una prueba de medianoche tendría que correrse a medianoche.

### 7. Leer del almacenamiento lo que la pantalla no muestra

- **Qué es:** el **almacenamiento local** (localStorage) es un espacio del navegador donde la app guarda los datos en el propio dispositivo, bajo nombres llamados **claves** (por ejemplo `vitalis_water_entries`). Algunas pruebas lo leen con `page.evaluate(...)`, que ejecuta un pedacito de código dentro de la página.
- **Por qué:** hay datos que importan y no se ven en pantalla, como la fecha con la que quedó guardado un registro. Cada lectura así lleva un comentario que explica por qué se lee del almacenamiento.
- **Alternativa descartada:** comprobar solo la pantalla. No permitiría detectar, por ejemplo, que un registro de las 21:30 quedó anotado en el día siguiente.

### 8. Sin reintentos automáticos

- **Qué es:** `retries: 0` en `playwright.config.ts` (línea 25 aprox.). Si una prueba falla, no se vuelve a correr sola.
- **Por qué:** un reintento automático puede esconder una prueba inestable (que a veces pasa y a veces falla) o un error real que aparece solo a veces. Acá un fallo se ve. Para detectar inestabilidad se corre la suite varias veces seguidas a propósito (`--repeat-each=3`).
- **Alternativa descartada:** reintentar hasta 2 o 3 veces. Deja la suite en verde a costa de no ver lo que pasa.

### 9. Trazas y capturas solo al fallar

- **Qué es:** `trace: 'retain-on-failure'` y `screenshot: 'only-on-failure'` (líneas 37 y 38 aprox.). Una **traza** es una grabación paso a paso de la prueba (qué se tocó, qué se vio, qué pidió la página a la red). Una **captura** es una foto de la pantalla en el momento del fallo.
- **Por qué:** son la evidencia para decidir si falla la app o falla la prueba. Guardarlas solo cuando hay un fallo evita llenar el disco con material que nadie va a mirar.
- **Alternativa descartada:** guardarlas siempre (mucho espacio) o nunca (sin evidencia para diagnosticar).

### 10. Un solo navegador: Chromium

- **Qué es:** la suite corre solo en Chromium, el motor de Chrome y Edge (línea 42 aprox. de `playwright.config.ts`).
- **Por qué:** cubre los dos navegadores que usan ese motor con una sola corrida, y mantiene la suite corta. Cada navegador extra multiplica el tiempo de cada corrida. Firefox, Safari y los dispositivos reales quedan fuera del alcance, y así lo declara el plan ("Lo que queda afuera de esta suite").
- **Alternativa descartada:** correr también en Firefox y WebKit (el motor de Safari). Queda como posible ampliación.
- **A confirmar por Andrés:** si hubo otro motivo para elegir solo Chromium, además del que dice el comentario de la configuración.

### 11. Playwright con TypeScript

- **Qué es:** **Playwright** es la herramienta que maneja el navegador. **TypeScript** es JavaScript con tipos: el editor avisa, antes de correr, si se usa mal un dato (por ejemplo, un número donde va un texto).
- **Por qué Playwright:** trae de fábrica todo lo que esta suite necesita, sin piezas extra: reloj simulado, zona horaria, modo sin conexión, escuchar la red, leer cookies, aceptar ventanas de confirmación, esperas automáticas (cada comprobación reintenta unos segundos hasta que se cumple), trazas y capturas.
- **Por qué TypeScript:** es el lenguaje con el que Playwright trabaja de forma más directa, y los tipos ayudan a detectar errores de escritura en las pruebas.
- **A confirmar por Andrés:** si la elección de Playwright y TypeScript tuvo motivos propios además de los técnicos de arriba (el repositorio no los deja escritos).

---

## Prueba 1 - Burnout: límites de nivel (8 casos)

Archivo: `tests/burnout.spec.ts`, líneas 43 a 76 aprox.

- **Objetivo:** verificar que el puntaje total del test de burnout se traduzca en el nivel correcto justo en los bordes entre niveles, y que el puntaje mostrado coincida con la suma de las respuestas.
- **Propósito:** si un borde estuviera corrido, una persona vería un nivel de riesgo distinto al que corresponde a sus respuestas. Por ejemplo, alguien con 21 puntos leería "Riesgo bajo" en lugar de "Riesgo moderado".
- **Misión:** proteger a quien hace el test de recibir un nivel de riesgo equivocado.
- **Cómo lo hace:** abre el test y toca "Comenzar"; responde las 12 preguntas de a un toque, esperando cada vez que aparezca la pregunta siguiente, con respuestas elegidas para sumar el total buscado; al final lee el puntaje y el nivel. Lo repite para 8 totales: 0, 20, 21, 35, 36, 50, 51 y 60.
- **Resultado esperado:** 0 y 20 "Riesgo bajo"; 21 y 35 "Riesgo moderado"; 36 y 50 "Riesgo alto"; 51 y 60 "Riesgo severo". El puntaje mostrado coincide con la suma.
- **Decisiones de ingeniería:**
  - **Por qué esos 8 números:** son los dos lados de cada borde (20 y 21, 35 y 36, 50 y 51) más los extremos (0 y 60). Es la técnica de **valores límite**: los errores de umbral aparecen justo en el borde, no en el medio.
  - **Una tabla de casos y un bucle** (líneas 44 a 56 aprox.): la misma prueba se escribe una vez y corre 8 veces, una por fila. Agregar un caso es agregar una línea.
  - **La función `repartir`** (líneas 31 a 41 aprox.) reparte el total entre 12 respuestas de 0 a 5, llenando de a 5. Ejemplo: 21 da 5, 5, 5, 5, 1 y siete ceros.
  - **Botones por su nombre accesible** (línea 62 aprox.): "Nunca", "Casi nunca", "A veces", "Con frecuencia", "Casi siempre", "Siempre", con `exact: true` para que "Siempre" no encuentre también "Casi siempre".
  - **Esperar la pregunta siguiente** antes de responder otra vez (línea 66 aprox.): la app pasa de pregunta después de una pausa. Se espera a que la barra de progreso diga "Pregunta N de 12", no un tiempo fijo.
  - **El puntaje se lee por su descripción accesible** "Puntuación: N de 60" (línea 71 aprox.).
  - **`filter({ visible: true })`** en el nivel (línea 74 aprox.): el mismo texto existe también en una parte oculta de la página ("Última vez: ..."). Solo interesa el visible.
  - **Sin reloj simulado:** ver "Historia".
- **Qué significa si falla:** algún umbral está corrido, o el puntaje no coincide con la suma. Para distinguir: si el mensaje dice que se esperaba un nivel y la captura muestra otro, falla la app. Si el mensaje dice que no se encontró un botón o una barra de progreso, o habla de "strict mode violation" (encontró dos elementos donde esperaba uno), lo más probable es que falle la prueba: mirar la traza.
- **Historia:**
  - **C-01:** en la primera corrida, 3 casos fallaron porque el nivel aparecía dos veces (el visible y el oculto). Falla de la prueba, no de la app; se agregó `filter({ visible: true })`. El resultado esperado no cambió.
  - **C-02:** con el reloj simulado, al terminar el test por primera vez aparecía un error real de la app (lee el puntaje anterior aunque no existe) que cortaba la prueba antes de llegar a lo que se quería comprobar. La prueba pasó a usar el reloj real. El error de la app quedó informado aparte como hallazgo.
  - **Falso negativo descartado:** en una copia temporal se cambió el umbral de 20 a 19, y el caso 20 falló, como debía.

## Prueba 2 - Burnout: doble toque (2a y 2b)

Archivo: `tests/burnout.spec.ts`, líneas 78 a 110 aprox.

- **Objetivo:** verificar que un doble toque sobre una respuesta cuente como una sola respuesta.
- **Propósito:** en el celular es fácil tocar dos veces. Si cada toque avanza una pregunta, se saltan preguntas sin responder, el puntaje sale más bajo y la persona recibe un nivel de riesgo menor al que le corresponde.
- **Misión:** proteger a quien hace el test en el celular de recibir un resultado más tranquilizador que el real.
- **Cómo lo hace:**
  - **2a:** abre el test, hace doble toque en "Siempre" en la pregunta 1 y mira en qué pregunta quedó.
  - **2b:** responde el test entero con doble toque en "Siempre" (vale 5) en cada pregunta, hasta que aparece el resultado.
- **Resultado esperado:** 2a queda en la pregunta 2, no en la 3. 2b da 60 y "Riesgo severo".
- **Decisiones de ingeniería:**
  - **`dblclick()`** (líneas 83 y 98 aprox.): dos clics seguidos, como un doble toque.
  - **2a usa el reloj simulado** (línea 81 aprox.): después del doble toque la prueba avanza el reloj 1 segundo (línea 84 aprox.). Así las dos pausas de 320 ms que dispara el doble toque se cumplen completas, y se sabe con exactitud dónde quedó. 2a no llega al resultado final, así que no la afecta el error de C-02.
  - **2b usa el reloj real** (C-02) y un bucle de hasta 12 dobles toques (líneas 94 a 106 aprox.). Antes de cada doble toque anota en qué pregunta está, y después espera, con `toPass()` (una comprobación que se reintenta hasta cumplirse), a que la pregunta cambie o aparezca el resultado. No usa esperas fijas.
  - **Por qué 2b es necesaria además de 2a:** 2a demuestra el salto en un punto; 2b demuestra el efecto que sufre la persona, el puntaje final.
- **Qué significa si falla:** la app salta preguntas con el doble toque. Para distinguir: en 2a, si la barra dice "Pregunta 3 de 12", falla la app; en 2b, si el puntaje es menor que 60 (por ejemplo 30), falla la app. Si el mensaje habla de un elemento que no se encontró, revisar la traza.
- **Historia:** contra la app original las dos fallaron como se esperaba: 2a quedó en la pregunta 3 y 2b dio 30 en lugar de 60. El arreglo agrega una marca que ignora los toques extra mientras la pantalla avanza. Con el arreglo, las dos pasan sin tocar la prueba.

## Prueba 3 - Sueño: modo "Quiero despertar a las"

Archivo: `tests/sueno.spec.ts`, líneas 21 a 35 aprox.

- **Objetivo:** verificar que las horas para acostarse respeten la regla de la propia app: acostarse, más 15 minutos para dormirse, más 90 minutos por ciclo, da la hora de despertar.
- **Propósito:** si el cálculo está corrido, la persona se acuesta a una hora que no le da los ciclos completos que la app promete.
- **Misión:** proteger a quien planifica su sueño de recibir horas que contradicen la regla que la propia app explica.
- **Cómo lo hace:** abre la calculadora, elige la pestaña "Quiero despertar a las", escribe 07:00 en "Hora de despertar" y toca "Calcular horas para acostarse".
- **Resultado esperado:** 21:45 (6 ciclos), 23:15 (5), 00:45 (4), 02:15 (3), 03:45 (2), 05:15 (1).
- **Decisiones de ingeniería:**
  - **Cada resultado se busca por su descripción accesible** de elemento de lista, por ejemplo "21:45, 6 ciclos" (función `verResultados`, líneas 12 a 19 aprox.).
  - **Además se cuenta** que haya exactamente 6 resultados (línea 18 aprox.): no alcanza con que estén los correctos, no tiene que haber de más.
  - **Sin reloj simulado:** este modo no depende de la hora actual, solo de la hora escrita.
- **Qué significa si falla:** la calculadora usa otra regla. Para distinguir: si el mensaje dice que no encontró "21:45, 6 ciclos" y la captura muestra otras horas (por ejemplo 20:30), falla la app. Si no encontró la pestaña o el campo, revisar si cambió su nombre.
- **Historia:** contra la app original falló como se esperaba: mostraba 20:30, 22:15, 00:00, 01:45, 03:30 y 05:15, porque restaba 105 minutos por ciclo (los 15 minutos se descontaban en cada ciclo, en lugar de una sola vez). Con 1 ciclo coincidía por casualidad (105 = 90 + 15). Con el arreglo, pasa.

## Prueba 4 - Sueño: coherencia entre modos

Archivo: `tests/sueno.spec.ts`, líneas 37 a 54 aprox.

- **Objetivo:** verificar que los dos modos de la calculadora no se contradigan: si la persona se duerme a las 23:15, "Si me duermo ahora" y "Quiero despertar a las 07:00" tienen que coincidir.
- **Propósito:** dos respuestas distintas a la misma pregunta le quitan confianza a la herramienta.
- **Misión:** proteger a quien usa la calculadora de recibir respuestas contradictorias según el modo que elija.
- **Cómo lo hace:** con el reloj simulado en las 23:15 de Montevideo, elige "Si me duermo ahora" y calcula; después elige "Quiero despertar a las", escribe 07:00 y calcula.
- **Resultado esperado:** el modo "ahora" muestra 07:00 para 5 ciclos (23:15 + 15 + 450 minutos). El modo "despertar" con 07:00 muestra acostarse a las 23:15 para 5 ciclos.
- **Decisiones de ingeniería:**
  - **Reloj simulado** (línea 39 aprox.): el modo "ahora" usa la hora actual, así que hay que fijarla.
  - **`page.clock.runFor(1000)`** después de calcular (líneas 45 y 52 aprox.): con el reloj instalado, la animación de los resultados no avanza sola; se avanza 1 segundo para que termine.
  - **Se elige el caso de 5 ciclos** porque es un punto donde los dos modos tienen que dar exactamente la misma pareja de horas.
- **Qué significa si falla:** uno de los dos cálculos está corrido. Para distinguir: el mensaje dice cuál de las dos comprobaciones falló. Si falla la primera (07:00), el problema está en el modo "ahora"; si falla la segunda (23:15), en el modo "despertar".
- **Historia:** contra la app original, la primera mitad pasó y la segunda falló (daba 22:15), por el mismo error de la prueba 3. Con el arreglo de la prueba 3, pasa.

## Prueba 5 - Diario de digestión: datos que se conservan y se borran

Archivo: `tests/diario.spec.ts`, líneas 10 a 36 aprox.

- **Objetivo:** verificar que un registro guardado siga ahí al volver a abrir la página, y que "Borrar todo" lo borre de verdad.
- **Propósito:** perder registros hace inútil el diario; no poder borrarlos de verdad afecta la privacidad de la persona.
- **Misión:** proteger los registros de la persona, tanto para que no se pierdan como para que desaparezcan cuando ella lo decide.
- **Cómo lo hace:** elige el alimento "Queso" y el síntoma "Hinchazón", guarda; recarga la página; abre "Historial" y busca el registro; toca "Borrar todo" y acepta la confirmación.
- **Resultado esperado:** después de recargar, el registro sigue visible. Después de borrar, no hay registros y la clave `vitalis_gut_entries` ya no existe en el almacenamiento local.
- **Decisiones de ingeniería:**
  - **Recargar** (línea 19 aprox.) simula cerrar y volver a abrir la página: lo que sobrevive a la recarga está guardado de verdad, no solo en la memoria de la pantalla.
  - **`page.once('dialog', ...)`** (línea 29 aprox.): "Borrar todo" abre una ventana de confirmación del navegador. Se le dice a Playwright que la acepte, una sola vez, como si la persona tocara "Aceptar".
  - **Doble comprobación del borrado:** la pantalla muestra "Aún no has registrado ninguna entrada." y, además, la clave desapareció del almacenamiento (líneas 32 a 35 aprox.). La pantalla vacía no alcanza: el dato podría seguir guardado.
- **Qué significa si falla:** se pierden datos o quedan datos que la persona quiso borrar. Para distinguir: si falla después de recargar, el registro no se guardó; si falla la última comprobación, el dato sigue en el almacenamiento aunque la pantalla diga que no hay nada.
- **Historia:** pasó desde el inicio. Para descartar un falso negativo, en una copia temporal se quitó el guardado y la prueba falló al recargar, como debía.

## Prueba 6 - Fecha local a las 21:30 de Uruguay (6a y 6b)

Archivo: `tests/fechas.spec.ts`, líneas 13 a 33 aprox.

- **Objetivo:** verificar que los registros se guarden con la fecha del lugar donde está la persona, no con la fecha de Greenwich (el horario universal, llamado UTC).
- **Propósito:** Uruguay está 3 horas detrás del horario universal. Desde las 21:00 de Montevideo, en horario universal ya es el día siguiente. Si la app usa esa fecha, todo lo registrado a la noche queda anotado en el día equivocado.
- **Misión:** proteger el historial de la persona de quedar corrido un día cada noche.
- **Cómo lo hace:** con el reloj simulado en el 2026-12-21 a las 21:30 de Montevideo:
  - **6a:** guarda un registro en el diario (alimento "Queso").
  - **6b:** suma 250 ml en el registro de agua.
- **Resultado esperado:** el registro del diario tiene `dateKey` "2026-12-21" y el del agua tiene `date` "2026-12-21".
- **Decisiones de ingeniería:**
  - **Por qué las 21:30:** es una hora en la que la fecha local y la universal ya son distintas. Si la app usa la universal, el error aparece; a las 15:00, por ejemplo, las dos fechas coinciden y el error pasaría desapercibido.
  - **Fecha con desfase** `-03:00` (líneas 14 y 26 aprox.): garantiza que sean las 21:30 de Uruguay en cualquier computadora.
  - **Se lee del almacenamiento** (líneas 21 y 31 aprox.): la fecha guardada no se ve en pantalla.
  - **Dos pruebas separadas** para diario y agua: son dos herramientas con su propio código; una puede estar bien y la otra mal.
- **Qué significa si falla:** la app guarda con la fecha universal. Para distinguir: si el mensaje dice "se esperaba 2026-12-21, se recibió 2026-12-22", falla la app. Si dice que no puede leer `dateKey` o `date` de algo vacío, no se guardó nada: revisar la traza.
- **Historia:** contra la app original las dos fallaron como se esperaba (guardaban 2026-12-22). La causa era el uso de `toISOString()`, que da la fecha en horario universal. El arreglo arma la fecha con año, mes y día locales. Con el arreglo, pasan.

## Prueba 7 - Agua: cambio de día con la app abierta

Archivo: `tests/fechas.spec.ts`, líneas 35 a 53 aprox.

- **Objetivo:** verificar que, si la página queda abierta al pasar la medianoche, el agua del día nuevo empiece de cero.
- **Propósito:** si no, el día nuevo arranca con lo tomado el día anterior y el registro miente: la persona cree que tomó agua que no tomó.
- **Misión:** proteger a quien deja la app abierta de noche de un registro que suma el agua de ayer al día de hoy.
- **Cómo lo hace:** con el reloj en el 2026-12-21 a las 23:58, suma 250 ml; avanza el reloj 5 minutos sin recargar (ya son las 00:03 del 22); suma otros 250 ml; lee del almacenamiento el registro de cada día.
- **Resultado esperado:** el registro del 2026-12-22 tiene 250 ml y el del 2026-12-21 tiene 250 ml.
- **Decisiones de ingeniería:**
  - **`page.clock.runFor(5 * 60 * 1000)`** (línea 43 aprox.): avanza 5 minutos en una fracción de segundo, sin recargar la página. Es justamente el caso que se busca: la página sigue abierta.
  - **Se busca el registro de cada día por su fecha** (líneas 48 y 49 aprox.), sin depender del orden en que estén guardados.
  - **Se comprueban los dos días:** el 21 tiene que conservar lo suyo y el 22 tiene que tener solo lo suyo.
- **Qué significa si falla:** si el 22 tiene 500 ml, el total de ayer se arrastró al día nuevo (falla la app). Si el 21 no existe (`undefined`), ojo: puede ser el error de la prueba 6b, no el de medianoche (ver "Historia").
- **Historia, el enmascaramiento:** esta prueba falló contra la app original, pero **por otra razón**. A las 23:58 de Uruguay ya era el día siguiente en horario universal, así que, por el error de la prueba 6b, nunca existía un registro del 21: la prueba fallaba antes de llegar a comprobar el cambio de día. Para separar los dos errores se corrió la misma prueba, sin tocarla, contra una copia con **solo** el arreglo de fecha: falló con 500 ml en el día 22, lo que demostró que el error de medianoche era real y que la prueba lo detecta por sí sola. De esa comparación salió la regla "una prueba tiene que fallar por la razón que busca", y salió también la prueba 7b. Con el arreglo completo, pasa.

## Prueba 7b - Agua: cambiar la meta después de medianoche no arrastra el agua de ayer

Archivo: `tests/agua-medianoche.spec.ts`, líneas 16 a 43 aprox.

- **Objetivo:** verificar que cambiar la meta diaria después de medianoche, con la página abierta, no guarde en el día nuevo el agua del día anterior.
- **Propósito:** cambiar la meta también guarda el día. Si lo hace con el total de ayer, el día nuevo arranca con agua que la persona no tomó.
- **Misión:** proteger el registro del día nuevo de un arrastre que entra por un camino distinto al de sumar agua.
- **Cómo lo hace:** con el reloj en el 2026-12-21 a las 23:58, suma 250 ml; avanza 5 minutos sin recargar; cambia la meta diaria a 2500 ml; lee el registro de cada día y el número que muestra la pantalla.
- **Resultado esperado:** el registro del 2026-12-21 tiene 250 ml; el del 2026-12-22 tiene 0 ml o no existe (nunca 250); la pantalla muestra 0.
- **Decisiones de ingeniería:**
  - **La meta se busca por rol y nombre:** campo numérico ("spinbutton") llamado "Meta diaria" (línea 28 aprox.).
  - **`fill` más `dispatchEvent('change')`** (líneas 29 y 30 aprox.): `fill` escribe el valor; la app guarda la meta cuando recibe el evento "change" (el aviso que da el navegador cuando un campo terminó de cambiar), así que se dispara ese evento.
  - **`delDia22?.amountMl ?? 0`** (línea 40 aprox.): acepta las dos respuestas correctas, que no haya registro del 22 o que tenga 0. Lo único que rechaza es el arrastre.
  - **También se mira la pantalla:** el número del total tiene que ser 0.
  - **Total en pantalla por su nombre accesible:** el total se lee con el indicador de rol imagen cuyo nombre empieza con "Consumiste 0 de" (línea 44 aprox.), que es lo que anuncia un lector de pantalla. Antes se leía por la clase de diseño `.gauge-amount`; se cambió para cumplir la decisión 5 (cambio C-07).
- **Qué significa si falla:** si el 22 tiene 250 o la pantalla muestra 250, el arrastre entró por la meta (falla la app). Si el 21 no existe, mirar primero la prueba 6b. Si el mensaje dice que no encontró el indicador "Consumiste 0 de", mirar la captura: si muestra 250, falla la app; si el indicador cambió de texto o de rol, falla la prueba.
- **Historia:** nació al aislar la prueba 7. Un primer arreglo de medianoche reiniciaba el día solo al sumar agua; la comparación mostró que cambiar la meta y deshacer también guardan el día y seguían usando el total de ayer. Se reemplazó por un arreglo que revisa el cambio de día en las tres acciones, y esta prueba quedó para que el hueco no vuelva. Contra una copia con solo el arreglo de fecha falló por la razón que busca (el 22 recibía 250).

## Prueba 7c - Agua: al volver a la pestaña después de medianoche, la pantalla muestra el día nuevo

Archivo: `tests/agua-medianoche.spec.ts`, líneas 45 a 68 aprox.

- **Objetivo:** verificar que, si la persona deja la pestaña en segundo plano, pasa la medianoche y vuelve, la pantalla muestre el día nuevo sin que tenga que tocar nada.
- **Propósito:** si no, la persona ve el total de ayer como si fuera de hoy y puede creer que ya tomó agua.
- **Misión:** proteger a quien vuelve a la app al día siguiente de leer un total que no es el de hoy.
- **Cómo lo hace:** con el reloj en el 2026-12-21 a las 23:58, suma 250 ml y comprueba que la pantalla muestra 250; avanza 5 minutos; simula que la persona volvió a la pestaña; comprueba la pantalla.
- **Resultado esperado:** sin tocar nada más, la pantalla muestra 0.
- **Decisiones de ingeniería:**
  - **Primero se comprueba el 250** (línea 51 aprox.): así se sabe que el 0 del final es un cambio, y no que la pantalla nunca mostró nada.
  - **Simular la vuelta a la pestaña** (líneas 61 a 64 aprox.): cuando una persona vuelve a una pestaña, el navegador deja `document.visibilityState` en "visible" y avisa con el evento `visibilitychange`. Como `visibilityState` es de solo lectura, la prueba lo redefine con `Object.defineProperty` y dispara el evento a mano, igual que lo haría el navegador.
  - **Misma lectura por nombre accesible** que la 7b ("Consumiste 250 de" y "Consumiste 0 de", líneas 53 y 71 aprox.).
- **Qué significa si falla:** si la pantalla sigue en 250, la app no revisa la fecha al volver a la pestaña (falla la app). Si el indicador cambió de texto o de rol, falla la prueba: mirar la captura antes de concluir.
- **Límite:** es una simulación del evento. No se probó con un cambio de pestaña real ni con un teléfono que suspende la página. Además, si la pestaña queda a la vista toda la noche y nadie la toca, la pantalla sigue mostrando ayer hasta la primera acción o hasta volver a la pestaña (el registro guardado no miente, porque toda acción revisa el día antes de guardar).
- **Historia:** cubre la limitación que había quedado anotada al aislar la prueba 7 (la pantalla desactualizada hasta la primera acción). Contra una copia con solo el arreglo de fecha falló por la razón que busca (seguía mostrando 250).

## Prueba 8 - Hábitos: marcar hoy y conservar

Archivo: `tests/habitos.spec.ts`, líneas 5 a 23 aprox.

- **Objetivo:** verificar que se pueda agregar un hábito, marcarlo como hecho hoy, ver la racha y que todo siga igual al recargar.
- **Propósito:** es el uso central de la herramienta. Si lo marcado se pierde, la herramienta no sirve.
- **Misión:** proteger el registro diario de hábitos de la persona.
- **Cómo lo hace:** escribe "Meditar 10 minutos" en "Nombre del nuevo hábito", toca "Añadir hábito"; marca el círculo de hoy; mira la racha; recarga.
- **Resultado esperado:** la racha muestra 1; después de recargar, el día de hoy sigue marcado.
- **Decisiones de ingeniería:**
  - **`exact: true` en "Añadir hábito"** (línea 10 aprox.): las sugerencias tienen nombres parecidos ("Añadir hábito: ..."); sin `exact` la prueba encontraría varios botones.
  - **Se busca dentro de la lista "Mis hábitos"** (línea 13 aprox.): el texto "Meditar 10 minutos" podría aparecer en otro lugar (por ejemplo, en el campo donde se escribió).
  - **El círculo de hoy es una casilla** (rol "checkbox") cuyo nombre empieza con "Hoy: pendiente" (línea 17 aprox.). Después de recargar se busca la que empieza con "Hoy: completado" y se comprueba que esté marcada (línea 22 aprox.).
  - **La racha se lee por su etiqueta accesible** "Racha actual: 1 días consecutivos" (línea 18 aprox.).
- **Qué significa si falla:** si falla antes de recargar, no se puede marcar o la racha no se calcula; si falla después, lo marcado no se guardó. Si el mensaje dice que encontró varios elementos o ninguno, revisar si cambió un nombre (falla la prueba).
- **Historia:** pasó desde el inicio. Para descartar un falso negativo, en una copia temporal se quitó el guardado y la prueba falló al recargar.

## Prueba 9 - Hábitos: dato guardado dañado

Archivo: `tests/habitos.spec.ts`, líneas 25 a 36 aprox.

- **Objetivo:** verificar que la página no quede inutilizable si el dato guardado de hábitos está dañado.
- **Propósito:** un dato dañado (por ejemplo, por una versión vieja de la app o un corte a mitad de guardado) no debería dejar a la persona sin herramienta.
- **Misión:** proteger a la persona de quedarse sin poder usar la herramienta por un dato que ella no puede ver ni arreglar.
- **Cómo lo hace:** antes de que cargue la página, deja el texto `{roto` en la clave `vitalis_habits`; abre la página; intenta agregar "Meditar 10 minutos".
- **Resultado esperado:** la página carga y permite agregar un hábito.
- **Decisiones de ingeniería:**
  - **`page.addInitScript(...)`** (línea 28 aprox.): corre antes que el código de la página. Así la app encuentra el dato dañado desde el primer momento, como le pasaría a la persona.
  - **`{roto`** es un texto que no es JSON válido (JSON es el formato en que la app guarda sus datos), así que leerlo da error.
- **Qué significa si falla:** la app no tolera el dato dañado y la persona queda sin poder usarla.
- **Historia:** el plan sospechaba que fallaría, pero pasó contra la app original: la sospecha no se confirmó. Para descartar un falso negativo, en una copia se desactivó "agregar" y falló. Queda una pregunta abierta en el informe: leyendo el código, el hábito agregado tal vez no se pueda marcar en ese escenario; no está verificado con una prueba.

## Prueba 10 - Sin conexión después de la primera visita

Archivo: `tests/sin-conexion.spec.ts`, líneas 9 a 32 aprox.

- **Objetivo:** verificar que, después de una primera visita con conexión, el test de burnout funcione sin conexión.
- **Propósito:** la app se presenta como instalable y usable sin conexión. Si no lo cumple, la persona encuentra una página en blanco justo cuando no tiene internet.
- **Misión:** proteger la promesa de funcionamiento sin conexión.
- **Cómo lo hace:** visita el inicio con conexión; espera a que el service worker esté instalado; recarga una vez para que el service worker controle la página; corta la conexión del navegador; abre el test de burnout y toca "Comenzar".
- **Resultado esperado:** se ve el título "Test de Burnout" y el botón para comenzar funciona (lleva a la pregunta 1).
- **Decisiones de ingeniería:**
  - **`waitUntil: 'domcontentloaded'`** (líneas 14 y 19 aprox.): espera a que la página esté armada, sin esperar a que termine de cargar todo. En su momento, un reproductor externo incrustado en el inicio dejaba conexiones abiertas y la carga completa no terminaba nunca (C-03).
  - **`navigator.serviceWorker.ready`** (línea 16 aprox.): espera a que el service worker esté activo.
  - **Recargar una vez** (línea 19 aprox.): un service worker recién instalado empieza a controlar la página recién en la siguiente carga.
  - **`expect.poll(...)`** (línea 20 aprox.): pregunta varias veces, hasta que se cumple, si ya hay un service worker controlando la página. Evita una espera fija.
  - **`context.setOffline(true)`** (línea 23 aprox.): corta la conexión del navegador simulado, como el modo avión.
  - **Se comprueba que el botón funcione**, no solo que se vea el título: la página puede mostrarse pero no reaccionar si falta la librería que la hace interactiva (Alpine.js).
- **Qué significa si falla:** la página queda en blanco o no reacciona sin conexión. Para distinguir: si falla antes de cortar la conexión (por ejemplo, esperando el service worker), el problema es de la preparación y conviene mirar la traza; si falla después, la app no funciona sin conexión.
- **Historia:** el plan sospechaba que fallaría porque Alpine.js (que viene de un servicio externo) podía no estar guardado. Pasó: sospecha no confirmada. Matiz del falso negativo: quitar Alpine.js de la lista del service worker no hizo fallar la prueba, porque el navegador lo tenía en su propia memoria de archivos descargados. Sí falló cuando el service worker no respondía. No verificado: si Alpine.js sigue disponible días después, cuando el navegador ya borró esa memoria. C-03 cambió la forma de esperar la carga; el resultado esperado no cambió.

## Prueba 11 - Privacidad: lo escrito no sale del dispositivo

Archivo: `tests/privacidad.spec.ts`, líneas 8 a 27 aprox.

- **Objetivo:** verificar que el texto que la persona escribe en el diario no viaje por la red.
- **Propósito:** la política de privacidad promete que los datos quedan en el dispositivo. Si lo escrito saliera, la promesa se rompería sin que la persona lo note.
- **Misión:** proteger lo que la persona escribe sobre su salud de salir de su dispositivo.
- **Cómo lo hace:** anota cada solicitud de red (cada pedido que la página hace a internet); escribe "prueba-privacidad-7391" en "Otros alimentos consumidos" y guarda; recarga; busca el texto en todo lo anotado.
- **Resultado esperado:** ninguna solicitud de red contiene ese texto, ni en la dirección ni en el contenido enviado.
- **Decisiones de ingeniería:**
  - **Un texto inventado y único** (línea 9 aprox.): no puede aparecer por casualidad en ninguna otra solicitud, así que si aparece, salió de lo que se escribió.
  - **Se anota la dirección y el contenido enviado** (líneas 13 a 15 aprox.): un dato puede salir en cualquiera de los dos.
  - **Se empieza a escuchar antes de abrir la página**, para no perder nada.
  - **Recargar al final** (línea 22 aprox.): da tiempo a que cualquier envío disparado al guardar quede anotado.
  - **Se comprueba que la lista de coincidencias esté vacía** (línea 26 aprox.): si falla, el mensaje muestra exactamente qué solicitud llevaba el texto.
- **Qué significa si falla:** algo envía lo que la persona escribe. El mensaje muestra la dirección a la que fue: esa es la pista para encontrar qué parte de la app lo envía.
- **Historia:** pasó desde el inicio. Para descartar un falso negativo, en una copia se agregó un envío del texto a una dirección local y la prueba falló.

## Prueba 12 - Privacidad: sin cookies propias y solo terceros declarados

Archivo: `tests/privacidad.spec.ts`, líneas 29 a 74 aprox.

- **Objetivo:** verificar que la app no use cookies propias y que solo contacte los servicios externos que declara su política de privacidad.
- **Propósito:** la política es una promesa a la persona usuaria. Contactar a un tercero no declarado la incumple, aunque no se envíe nada que la persona escribió: el tercero igual se entera de la visita.
- **Misión:** proteger a la persona de que su visita sea conocida por terceros que la política no menciona.
- **Cómo lo hace:** escucha todas las solicitudes de red; recorre 15 páginas (inicio, herramientas, preguntas frecuentes, privacidad, términos, y las versiones en inglés y portugués), bajando hasta el final de cada una; al final lee las cookies.
- **Resultado esperado:** cero cookies del dominio de la app. Las únicas direcciones externas son `cdn.jsdelivr.net`, `fonts.googleapis.com` y `fonts.gstatic.com`.
- **Decisiones de ingeniería:**
  - **Lista de declarados escrita en la prueba** (línea 31 aprox.): sale de la política de privacidad.
  - **El dominio de la app se calcula de la dirección que se está probando** (línea 32 aprox.): sirve igual para `localhost` y para `[BASE_URL]`.
  - **`context.on('request', ...)`** (línea 36 aprox.): escucha todo el contexto, incluidas las ventanas incrustadas (por ejemplo, reproductores de otros sitios), que también pueden contactar terceros.
  - **Bajar de a poco** (línea 61 aprox.): algunos contenidos incrustados solo se cargan cuando aparecen en pantalla. Una persona que lee baja hasta el final.
  - **Pausa de 1,5 segundos por página** (línea 64 aprox.): es la única espera fija de la suite, y está justificada en el comentario: no es para estabilizar, es parte de "recorrer la página", dando tiempo a que cargue lo que aparece al bajar.
  - **Tiempo máximo de 180 segundos** (línea 51 aprox.): recorrer 15 páginas lleva más que el límite normal de 60.
- **Qué significa si falla:** el mensaje lista los terceros no declarados o las cookies encontradas. Es una diferencia entre lo que dice la política y lo que hace la app: se arregla la app o se actualiza la política, y esa decisión es del dueño del producto.
- **Historia:** contra la app original falló como se esperaba: el inicio contactaba servicios de un reproductor externo incrustado (Insight Timer y un servicio que ese reproductor usa), no declarados en la política. Quedó en rojo como "pendiente de decisión". El 2026-12-22 el reproductor se quitó de la copia local y la prueba pasó a verde en local; en el sitio publicado seguía en rojo ese día. C-03 cambió la forma de esperar la carga y amplió el tiempo máximo; el resultado esperado no cambió.

## Prueba 13 - Idiomas: afirmaciones y agua por idioma (13a, 13b, 13c)

Archivo: `tests/idiomas.spec.ts`.

- **Objetivo:** verificar que las versiones en inglés y portugués abran en su idioma y guarden sus datos aparte de las del español.
- **Propósito:** mezclar datos entre idiomas mostraría favoritos en otro idioma o perdería registros.
- **Misión:** proteger a quien usa la app en inglés o portugués de ver datos de otro idioma, o de perder los propios.
- **Cómo lo hace:**
  - **13a** (líneas 8 a 14 aprox.): abre las afirmaciones en inglés y en portugués y lee el título principal.
  - **13b** (líneas 16 a 38 aprox.): en inglés guarda una afirmación en favoritos; recarga y comprueba que sigue; abre la versión en español y comprueba que ahí no aparece.
  - **13c** (líneas 40 a 56 aprox.): abre el registro de agua en inglés y en portugués, suma 250 ml en cada uno y mira en qué clave quedó.
- **Resultado esperado:** cada página abre en su idioma; el favorito en inglés se conserva y no aparece en español; el agua en inglés se guarda en `calmkit_en_water_entries` y en portugués en `calmkit_pt_water_entries`.
- **Decisiones de ingeniería:**
  - **Título por rol y nivel** (`heading`, nivel 1): el título principal de la página, sea cual sea su diseño.
  - **13b lee el texto del favorito del almacenamiento** (línea 21 aprox.): la afirmación que se muestra puede variar, así que la prueba no la escribe fija; la toma de lo guardado y la busca después.
  - **13b espera el contador "0/∞" en español antes de comprobar** (línea 34 aprox.): si mirara antes de que la app cargue, la lista estaría vacía solo porque todavía no cargó, y la prueba pasaría sin probar nada.
  - **13b y 13c comprueban también que la clave del español siga vacía** (líneas 36 y 54 aprox.): no alcanza con que el inglés guarde; además, el español no tiene que recibir nada.
- **Qué significa si falla:** se mezclan datos o textos entre idiomas. Para distinguir: si falla un título, puede haber cambiado el texto de la página (revisar la captura antes de concluir); si falla una clave, los datos se guardan en el lugar equivocado.
- **Historia:**
  - **C-05:** se agregó la espera del contador "0/∞" en 13b. No había fallado; se detectó al revisar otro caso que la comprobación podía pasar antes de tiempo. Refuerza la prueba, no la relaja.
  - **Falso negativo de 13b:** en una copia, la versión en inglés se hizo guardar en la clave del español y la prueba falló.
  - **13c contra el sitio publicado:** dio rojo clasificado como "no aplica", porque esas páginas todavía no existían allí.

## Prueba 14 - Diario: si no se puede guardar, la app avisa y no borra lo escrito

Archivo: `tests/verificacion-almacenamiento-lleno.spec.ts`, líneas 13 a 57 aprox. (el nombre del archivo viene de cuando era una verificación).

- **Objetivo:** verificar que, cuando el almacenamiento del navegador rechaza el guardado, el diario no lo dé por guardado, avise a la persona y conserve lo que escribió.
- **Propósito:** la persona confía en que su registro quedó guardado. Si la app dice "guardada" y no lo está, el dato se pierde en la próxima recarga sin que nadie se entere, y si además borra el formulario, la persona no puede reintentar. Pasa en la práctica con el almacenamiento lleno, con navegación privada estricta o con permisos bloqueados.
- **Misión:** proteger a la persona de una confirmación falsa y de perder lo que escribió.
- **Cómo lo hace:** antes de cargar la página, reemplaza la función de guardado del navegador por una que siempre falla; abre el diario; marca "Queso" y escribe "Mango" en "Otros alimentos consumidos"; toca "Guardar entrada del día"; espera 1 segundo y mira la pantalla; va a "Historial".
- **Resultado esperado:** no aparece "Entrada guardada correctamente para hoy."; aparece, como alerta, el texto exacto "No se pudo guardar: el almacenamiento de tu navegador está lleno o bloqueado. Tu entrada sigue en el formulario."; "Queso" sigue marcado y "Mango" sigue escrito; el historial dice "Aún no has registrado ninguna entrada." y no hay tarjeta con "Queso".
- **Decisiones de ingeniería:**
  - **Simular el almacenamiento lleno** (líneas 16 a 20 aprox.): `Storage.prototype.setItem` es la función que usa toda página para guardar en el almacenamiento local. Se reemplaza, antes de que cargue la página, por una que lanza el mismo tipo de error que da el navegador cuando el espacio se acaba (`QuotaExceededError`).
  - **Esperar 1 segundo y mirar una sola vez** (líneas 32 y 38 aprox.): la prueba comprueba que algo **no** aparezca, así que no hay un evento que esperar. Se da 1 segundo para la animación y se mira una vez con `isVisible()`.
  - **Por qué no `toBeHidden()`** (comentario de las líneas 35 a 37 aprox.): esa comprobación reintenta durante 5 segundos, y la app esconde el mensaje de éxito sola a los 4. La prueba terminaría pasando aunque el mensaje sí se hubiera mostrado. Es un falso negativo que ya ocurrió (ver "Historia").
  - **El aviso se busca por el rol "alert"** (línea 43 aprox.): con ese rol, los lectores de pantalla anuncian el aviso apenas aparece. Así la prueba también comprueba que el aviso sea accesible.
  - **`aria-pressed`** (línea 49 aprox.): es la marca que indica si un botón de alternar está activado; así se comprueba que "Queso" siga marcado.
  - **Cuatro comprobaciones, en orden:** el mensaje de éxito no aparece, el aviso sí, lo escrito sigue, el historial está vacío. Si falla, el mensaje dice cuál de las cuatro no se cumplió.
- **Qué significa si falla:** la app afirma algo falso sobre los datos de la persona o le borra lo que escribió. Para distinguir: el número de comprobación que falló indica qué parte. Si falla la búsqueda del aviso porque el texto difiere apenas, comparar contra el texto aprobado antes de concluir.
- **Historia:**
  - **C-04:** cuando todavía era una verificación informativa, pasaba aunque la app sí mostraba el mensaje de éxito: `toBeHidden()` esperaba hasta que el mensaje se escondía solo. Se cambió a mirar una vez en el momento justo, y entonces detectó el defecto.
  - **C-06:** pasó de verificación informativa (que solo demostraba que la app mentía) a prueba con resultado esperado, cuando se decidió qué mensaje vería la persona. Contra la app sin arreglar falló en su primera comprobación (mostraba el mensaje de éxito sin haber guardado). El arreglo intenta guardar primero y, solo si el almacenamiento lo acepta, da por guardado y limpia el formulario; si falla, muestra el aviso y conserva todo. Con el arreglo, pasa.

---

## Glosario

- **Alpine.js:** librería de JavaScript que usa Remanso para que las páginas reaccionen a los toques (mostrar la pregunta siguiente, sumar agua). Se descarga de un servicio externo.
- **Almacenamiento local (localStorage):** espacio del navegador donde la app guarda datos en el propio dispositivo. No viaja a ningún servidor.
- **`aria-label`, `aria-pressed`:** atributos que describen un elemento para los lectores de pantalla: su nombre, o si un botón de alternar está activado.
- **Captura:** foto de la pantalla en el momento en que falla una prueba.
- **Clase de diseño (clase CSS):** nombre que usa la hoja de estilos para dar color y forma a un elemento. Cambia seguido al rediseñar.
- **Clave:** nombre bajo el cual la app guarda un dato en el almacenamiento local (por ejemplo `vitalis_gut_entries`).
- **Comprobación (aserción):** la línea de una prueba que dice qué tiene que ser cierto. En el código empieza con `expect`.
- **Consola:** parte de las herramientas del navegador donde aparecen los errores de la página y donde se puede escribir código.
- **Contexto (de navegador):** un navegador limpio y aislado que Playwright crea para cada prueba y borra al terminar.
- **Cookie:** pequeño dato que un sitio guarda en el navegador y que viaja con cada pedido a ese sitio.
- **Chromium:** el motor de navegador de Chrome y Edge.
- **Defecto:** la app hace algo distinto a lo esperado.
- **Espera automática:** las comprobaciones de Playwright reintentan durante unos segundos (5 por defecto) hasta que se cumplen. Evita esperas fijas.
- **Evento:** aviso que da el navegador cuando algo pasa (un clic, un campo que cambió, la pestaña que vuelve a verse).
- **Falso negativo:** una prueba que pasa aunque el error exista. Se descarta rompiendo a propósito el comportamiento en una copia y comprobando que la prueba falla.
- **Falso positivo:** una prueba que falla aunque la app esté bien. Se corrige la prueba y se registra el motivo.
- **Horario universal (UTC, Greenwich):** la hora de referencia mundial. Uruguay está 3 horas detrás.
- **Inestable:** prueba que a veces pasa y a veces falla sin que nada cambie.
- **JSON:** formato de texto en que la app guarda sus datos (listas y fichas con nombre y valor).
- **Lector de pantalla:** programa que lee la pantalla en voz alta, usado por personas ciegas o con baja visión.
- **Localizador:** la forma en que una prueba encuentra un elemento de la página (`getByRole`, `getByText`, `getByLabel`).
- **Node.js:** programa que ejecuta JavaScript fuera del navegador. Lo usan Playwright y el servidor local.
- **Oráculo:** la referencia de lo que está bien. En esta suite, los resultados esperados del plan, no el sitio publicado.
- **Playwright:** la herramienta que maneja el navegador por la prueba: abre páginas, toca botones, escribe y comprueba.
- **Puerto:** número que, junto con la dirección, indica a qué programa de la computadora se le habla (por ejemplo, 4173 en `http://localhost:4173`).
- **Regresión:** algo que funcionaba en una versión vieja y dejó de funcionar en una nueva.
- **Reloj simulado:** función de Playwright que le hace creer a la página que es una fecha y hora concretas, y permite adelantar el tiempo.
- **Rol:** qué tipo de elemento es algo para un lector de pantalla: botón, casilla (checkbox), pestaña (tab), título (heading), barra de progreso (progressbar), alerta (alert), elemento de lista (listitem).
- **Servidor local:** programa en la propia computadora que entrega las páginas de la app, como lo haría el sitio publicado.
- **Service worker:** pequeño programa que la app instala en el navegador para guardar copias de sus páginas y funcionar sin conexión.
- **Solicitud de red:** cada pedido que la página hace a internet (una página, una imagen, un envío de datos).
- **Traza:** grabación paso a paso de una prueba: qué se tocó, qué se vio y qué se pidió a la red. Se abre con `npx.cmd playwright show-trace <archivo>`.
- **TypeScript:** JavaScript con tipos; ayuda a detectar errores de escritura antes de correr.
- **Valores límite:** técnica de prueba que elige los valores justo a cada lado de un borde, donde suelen esconderse los errores.
- **Variable de entorno:** valor que se le pasa a un programa desde la terminal, sin tocar su código (por ejemplo `BASE_URL` o `PORT`).
- **`[BASE_URL]`:** marcador que reemplaza a propósito la dirección del sitio publicado, que no se escribe en este repositorio.
- **`visibilitychange`:** evento que da el navegador cuando una pestaña pasa a verse o deja de verse.
