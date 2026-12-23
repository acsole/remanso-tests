# Tarea #1 - Informe de resultados

Corridas del 2026-12-21 y 2026-12-22, en Chromium (Playwright 1.66.1), con conexión a internet, contra la copia local de la app servida en `http://localhost:4173` y, el 2026-12-22, también contra el sitio publicado (ver "Corrida contra producción").

## Estado actual (2026-12-22, cuarta tanda): 49 pruebas, 147 de 147 en verde

- **Prueba 9b (cuatro casos: `{}`, `null`, `"texto"`, `42`):** los cuatro fallaron contra la app sin arreglar, cada uno porque el dato no es una lista; con `"texto"`, la app tomaba las 5 letras como 5 hábitos y desactivaba el campo. Con el arreglo, los cuatro pasan.
- **Calculadora de sueño:** se quitó la referencia a la National Sleep Foundation y se sumó el aviso médico decidido por Andrés. Quedan en la página otras afirmaciones que la verificación de fuentes no confirmó (por ejemplo la etiqueta "Sueño suficiente" para 6 horas, contradicha por la recomendación de 7 a 9 horas): decisión pendiente de Andrés.
- **Fuera de alcance, sin probar:** una lista con elementos que no son hábitos, por ejemplo `[1, 2]`.
- **Suite completa, 3 corridas seguidas:** 147 de 147 en verde (49 pruebas por 3), sin pruebas inestables, con la caché `remanso-v10`. Salida en `resultados/local-2026-12-22-bloqueD/terminal.txt`.

## Estado (2026-12-22, tercera tanda): 45 pruebas, 135 de 135 en verde

- **Prueba 9 ampliada (C-09):** con el dato dañado, la página cargaba y dejaba agregar un hábito, pero no marcarlo: la fila de días no se armaba. **La sospecha del reconocimiento era cierta**; la versión original de la prueba no la veía porque miraba demasiado poco. Falló contra la app sin arreglar y pasa con el arreglo.
- **Prueba 14d:** pasa contra la app actual; se comprobó que no es un falso negativo quitando en una copia temporal la línea que limpia el aviso (falló, como debía).
- Pruebas 8, 9, 5, 14, 14b, 14c y 14d: 21 de 21 en tres corridas.
- **Suite completa, 3 corridas seguidas:** 135 de 135 en verde (45 pruebas por 3), sin pruebas inestables, con la caché `remanso-v9`. Salida en `resultados/local-2026-12-22-bloqueC/terminal.txt`.

## Estado (2026-12-22, segunda tanda): 44 pruebas, 132 de 132 en verde

Con las recomendaciones aprobadas por Andrés se sumaron seis pruebas y sus arreglos, en paralelo, un agente por grupo de archivos (ver `REGISTRO_DE_CAMBIOS.md`):

| Prueba | Contra la app sin arreglar | Con el arreglo |
|---|---|---|
| 2c - Burnout: "Siguiente" durante el avance automático | Rojo: "Pregunta 3 de 12" en lugar de la 2 | Verde |
| 2d - Burnout: "Anterior" durante el avance automático (aprobada por Andrés el 2026-12-22) | Rojo: "Pregunta 2 de 12" en lugar de la 1 | Verde |
| 7d - Agua: pestaña a la vista, sin tocar nada, al pasar la medianoche | Rojo: "Consumiste 250 de 2000 ml" a las 00:01 | Verde |
| 14b - Diario: borrar un registro con el almacenamiento bloqueado | Rojo: sin aviso y el registro desaparecía de la pantalla | Verde |
| 14c - Diario: borrar todo con el almacenamiento bloqueado | Rojo: sin aviso y los registros desaparecían | Verde |
| 15 - Ninguna herramienta con errores en la consola (13 páginas) | Rojo solo en el burnout: "Cannot read properties of null (reading 'score')" | Verde |

- **Suite completa, 3 corridas seguidas:** 132 de 132 en verde (44 pruebas por 3), sin pruebas inestables. Salida guardada en `resultados/local-2026-12-22-bloqueA/terminal.txt`.
- **Prueba inestable encontrada y corregida:** la 2b fallaba de vez en cuando por una carrera de tiempos en la propia prueba (cambio C-08). Después del cambio, 15 de 15 seguidas en verde, y sigue fallando contra la app sin el arreglo del doble toque.
- **Revisión del director:** respecto del respaldo previo a esta tanda, la app cambió solo en `burnout-test.html`, `gut-diary.html` y `assets/water-tracker/water-tracker.js`, más la caché `remanso-v8`.
- **No verificado:** que el aviso de borrado se oculte cuando la operación siguiente funciona (está en el código, sin prueba); el comportamiento con una pestaña realmente en segundo plano, donde los navegadores frenan los temporizadores (la 7c lo simula, la 7d no lo cubre).
- **Observación sin arreglo:** si falla un borrado y después falla un guardado, pueden quedar los dos avisos a la vista.

## Estado (2026-12-22, primera tanda): arreglos aplicados a la app real, suite completa en verde

Andrés decidió el 2026-12-22 que la copia local es la versión válida, lo que abrió la puerta de versión. Los arreglos se aplicaron a la app real en paralelo, con un agente por grupo de archivos (ver `METODO_DE_TRABAJO.md` y `REGISTRO_DE_CAMBIOS.md`).

- **Suite completa, 3 corridas seguidas contra la app arreglada:** 81 de 81 en verde (27 pruebas por 3), sin pruebas inestables. Salida guardada en `resultados/local-2026-12-22-arreglos/terminal.txt`.
- **Pruebas nuevas:** 7b (cambiar la meta después de medianoche), 7c (volver a la pestaña después de medianoche) y 14 (diario sin poder guardar, antes "verificación V"). Las tres fallaron contra la app sin arreglar, por la razón que buscan, y pasan con el arreglo.
- **Prueba 7:** con la app original fallaba por el error de fecha. Con solo el arreglo de fecha falla por la razón que busca (500 ml en lugar de 250 el día nuevo). Con el arreglo completo pasa. Lo mismo ocurrió con la 7b.
- **Prueba 12:** pasa desde que Andrés quitó el reproductor de Insight Timer del inicio (2026-12-22).
- **Cambio C-07 (localizador de 7b y 7c):** después del cambio, 7b y 7c pasan contra la app arreglada (también 3 de 3 seguidas) y fallan contra una copia con solo el arreglo de fecha; la 7c falla justamente en el localizador nuevo.
- **Revisión del director:** respecto del respaldo previo a los arreglos, la app cambió solo en `burnout-test.html`, `sleep-calculator.html`, `gut-diary.html` y `assets/water-tracker/water-tracker.js` (más la caché `remanso-v7` en `sw.js`). Los cambios previos de Andrés siguen intactos.

### Abierto para Andrés después de los arreglos

- **Diario, borrar un registro y borrar todo:** si el almacenamiento falla, el registro desaparece de la pantalla y vuelve al recargar, sin aviso. Sin prueba ni arreglo.
- **Burnout:** si la persona responde y toca "Anterior" o "Siguiente" antes de que termine el avance automático (320 ms), se puede saltar una pregunta. Leído en el código, sin prueba.
- **Burnout:** error en la consola la primera vez que se termina el test (ver "Hallazgos fuera de las 13 pruebas").
- **Agua:** si la pestaña queda a la vista toda la noche sin que nadie la toque, la pantalla muestra el día anterior hasta la primera acción. Lo guardado queda bien.
- **Agua:** después de medianoche ya no se puede deshacer el agua de ayer (comportamiento elegido).
- **Calculadora de sueño:** atribuye los 15 minutos a un promedio estadístico y el ciclo 5 a la National Sleep Foundation. Las pruebas no validan afirmaciones de salud: conviene revisar la fuente.
- **No verificado:** el aviso del diario con un lector de pantalla real y su aspecto en tema claro y oscuro; el cambio de pestaña real (la 7c lo simula).

## Estado anterior (2026-12-21): A, puerta de versión cerrada

Lo que sigue es el registro de la primera corrida, cuando la app real todavía no se podía tocar. Se conserva como historia.

El repositorio local de la app no tiene ningún remoto configurado, así que no se pudo comparar con la versión de GitHub. Por regla de las instrucciones escritas del agente, **la app real no se modificó** (`git status` muestra los mismos 11 archivos modificados y 2 sin seguimiento que había al empezar; nada se agregó). Los arreglos quedan descritos en `REGISTRO_DE_CAMBIOS.md`, con su diff, y se probaron en una copia temporal de la app.

## Tabla de resultados

"Copia con arreglos" es una copia temporal de la app con solo los arreglos de la tabla de las instrucciones escritas del agente. "Falso negativo" es la comprobación de que la prueba falla cuando el comportamiento se rompe a propósito en una copia.

| # | Prueba | App original | Copia con arreglos | Falso negativo | Inestable |
|---|---|---|---|---|---|
| 1 | Burnout: límites de nivel (8 casos) | Verde | Verde | Hecho: umbral bajo 20 cambiado a 19; el caso 20 falla | Sin inestabilidad: 3 de 3 en verde (app arreglada, 2026-12-22) |
| 2 | Burnout: doble toque (2a y 2b) | Rojo, como se esperaba: queda en la pregunta 3; total 30 | Verde | No hace falta: el rojo contra la app original ya lo demuestra | Sin inestabilidad: 3 de 3 en verde (app arreglada, 2026-12-22) |
| 3 | Sueño: despertar a las 07:00 | Rojo, como se esperaba: falta 21:45 (hoy 20:30, 22:15...) | Verde | No hace falta (rojo original) | Sin inestabilidad: 3 de 3 en verde (app arreglada, 2026-12-22) |
| 4 | Sueño: coherencia entre modos | Rojo, como se esperaba: el modo "ahora" da 07:00; el modo "despertar" no da 23:15 | Verde | No hace falta (rojo original) | Sin inestabilidad: 3 de 3 en verde (app arreglada, 2026-12-22) |
| 5 | Diario: conservar y borrar | Verde | Verde | Hecho: sin guardado, falla al recargar | Sin inestabilidad: 3 de 3 en verde (app arreglada, 2026-12-22) |
| 6 | Fecha local 21:30 (6a diario, 6b agua) | Rojo, como se esperaba: guarda 2026-12-22 | Verde | No hace falta (rojo original) | Sin inestabilidad: 3 de 3 en verde (app arreglada, 2026-12-22) |
| 7 | Agua: cambio de día con la app abierta | Rojo, pero por el error de fecha, no por el de medianoche: no concluyente (ver "Corrida contra producción") | Verde | No hace falta (rojo original) | Sin inestabilidad: 3 de 3 en verde (app arreglada, 2026-12-22) |
| 8 | Hábitos: marcar y conservar | Verde | Verde | Hecho: sin guardado, falla al recargar | Sin inestabilidad: 3 de 3 en verde (app arreglada, 2026-12-22) |
| 9 | Hábitos: dato guardado dañado | **Verde (sospecha NO confirmada)** | Verde (sin arreglo) | Hecho: con "agregar" desactivado, falla | Sin inestabilidad: 3 de 3 en verde (app arreglada, 2026-12-22) |
| 10 | Sin conexión | **Verde (sospecha NO confirmada)** | Verde (sin arreglo) | Hecho: con el service worker sin responder, falla | Sin inestabilidad: 3 de 3 en verde (app arreglada, 2026-12-22) |
| 11 | Privacidad: lo escrito no sale | Verde | Verde | Hecho: con un envío agregado a una dirección local, falla | Sin inestabilidad: 3 de 3 en verde (app arreglada, 2026-12-22) |
| 12 | Privacidad: terceros declarados | Rojo, como se esperaba. **Pendiente de decisión de Andrés** | Rojo (sin arreglo autorizado) | No hace falta (rojo original) | 3 de 3 en verde tras quitar Insight Timer (2026-12-22) |
| 13 | Idiomas (13a, 13b, 13c) | Verde | Verde | Hecho para 13b: con inglés usando la clave del español, falla | Sin inestabilidad: 3 de 3 en verde (app arreglada, 2026-12-22) |
| V | Verificación: almacenamiento lleno | Rojo: la app dice "Entrada guardada correctamente para hoy." aunque no guardó | Rojo (sin arreglo, por decisión pendiente) | Hecho indirectamente: ver C-04 en el registro | Sin inestabilidad: 3 de 3 en verde (app arreglada, 2026-12-22) |

Corridas repetidas (`--repeat-each=3`, toda la suite tres veces seguidas):

- App original: no se completó: el agente que la corría se detuvo antes de terminar (2026-12-21). No se repitió, porque la app original ya no es la versión de trabajo.
- Copia con arreglos: contra la app real ya arreglada (2026-12-22): 81 de 81 en verde (27 pruebas por 3 corridas), sin pruebas inestables. Ver "Estado actual".

## Lo que se encontró, en detalle

### Errores que se esperaban y se confirmaron (pruebas 2, 3, 4, 6, 7)

- **Doble toque en burnout (2):** un doble toque en la pregunta 1 lleva a la 3. Respondiendo todo con doble toque en "Siempre", la app muestra 30 en lugar de 60 (salta la mitad de las preguntas), o sea "Riesgo moderado" en lugar de "Riesgo severo".
- **Sueño (3 y 4):** el modo "Quiero despertar a las" resta 105 minutos por ciclo (90 + 15 cada vez) en lugar de 90 por ciclo más 15 una sola vez. Con 07:00, la primera hora mostrada es 20:30 en lugar de 21:45.
- **Fecha (6):** a las 21:30 de Uruguay, diario y agua guardan con fecha 2026-12-22. Ocurre todos los días desde las 21:00.
- **Agua al pasar la medianoche (7):** con la app original no aparece un registro del día 21: por el error de fecha, a las 23:58 ya se guarda como día 22, y los 500 ml quedan juntos en el 22. Con solo el arreglo de fecha, el total igual se arrastraría al día nuevo; por eso el arreglo incluye el reinicio a 0.

### Sospechas que NO se confirmaron (pruebas 9 y 10)

- **Hábitos con dato dañado (9):** la página carga y deja agregar un hábito. Según la lectura del código (sin prueba que lo fije): el inicio de la app falla con un error y no llega a armar la fila de días de la semana, así que el hábito agregado probablemente no se pueda marcar. **No verificado** con una prueba; queda como pregunta para Andrés si el resultado esperado de la 9 debe incluir "y se puede marcar hoy".
- **Sin conexión (10):** el test de burnout abre y funciona sin conexión. Matiz: en la verificación de falso negativo, quitar Alpine de la lista del service worker NO hizo fallar la prueba, porque el navegador igual tenía Alpine en su propia memoria de archivos descargados (caché HTTP). Lo que la prueba sí demuestra es que sin el service worker la app no abre sin conexión. **No verificado:** si Alpine sigue disponible sin conexión cuando el navegador ya borró esa memoria (por ejemplo, días después).

### Privacidad (prueba 12): pendiente de decisión

El inicio contacta servicios externos que la política de privacidad no declara: `widgets.insighttimer.com`, `users.insighttimer.com`, `libraryitems.insighttimer.com` y `cdn.growthbook.io`. El último es un servicio de terceros que usa el reproductor de Insight Timer (no lo carga Remanso directamente). Además, el reproductor se carga aunque la persona no baje hasta él (con una ventana de 1280x720). Cero cookies propias. La decisión (declararlo en la política o cargar el reproductor solo al tocarlo) es de Andrés; la prueba queda en rojo hasta entonces.

### Hallazgos fuera de las 13 pruebas

- **Error en la consola al terminar el test de burnout por primera vez:** la línea que compara con el resultado anterior intenta leer el puntaje anterior aunque no existe (`previousResult.score` con `previousResult` vacío). La persona no lo ve, pero es un error real. Sin arreglo autorizado.
- **Almacenamiento lleno (verificación V):** si el navegador no puede guardar, el diario igual dice "Entrada guardada correctamente para hoy." y el registro se pierde al recargar. Sin arreglo: requiere decidir el mensaje.
- **El inicio no termina de cargar en 30 segundos** en este entorno, por solicitudes abiertas del reproductor de Insight Timer. No se verificó el efecto en un navegador real (por ejemplo, el indicador de carga de la pestaña).

## Lo que no se verificó

- Corridas contra el sitio publicado: hecha el 2026-12-22, ver "Corrida contra producción" más abajo.
- Navegadores distintos de Chromium y dispositivos reales.
- Lo que el plan deja afuera a propósito (contenido de salud, estética, rendimiento, seguridad en profundidad, compartir, respiración guiada, accesibilidad).

## Conclusiones

1. La suite corre en local con un solo comando (`npx playwright test`) y detecta los cinco errores previstos (pruebas 2, 3, 4, 6 y 7).
2. Los arreglos propuestos hacen pasar esas pruebas sin tocarlas, en una copia. Falta aplicarlos a la app real cuando Andrés confirme la versión.
3. Dos sospechas del reconocimiento no se confirmaron (9 y 10). La 10 tiene un matiz sobre la caché del navegador que queda como no verificado.
4. La prueba 12 encontró más terceros de los previstos (cuatro, no uno).
5. Cuatro pruebas y la verificación necesitaron correcciones de la propia prueba durante el trabajo; todas están en `REGISTRO_DE_CAMBIOS.md` con su motivo. Ninguna cambió su resultado esperado.

## Corrida contra producción (2026-12-22)

Corrida por Andrés contra `[BASE_URL]` (marcador: la dirección real del sitio publicado no se publica a propósito en este repositorio; para usarla en tu computadora, definila solo en la terminal con `$env:BASE_URL = "<dirección>"`, sin guardarla en ningún archivo) siguiendo `GUIA_CORRIDA_PRODUCCION.md`. Ese mismo día se corrió la misma suite contra la copia local, que ya no tiene Insight Timer. Resultados guardados en `resultados/produccion-2026-12-22/` y `resultados/local-2026-12-22/`. Clasificación hecha leyendo el error, la captura y el árbol de la página de cada rojo.

Producción: 15 verdes, 10 rojos. Copia local: 17 verdes, 8 rojos. Ninguna prueba es verde en producción y roja en la copia local: no hay regresiones.

| Prueba | Predicción | Producción | Categoría | Evidencia | Copia local |
|---|---|---|---|---|---|
| 1 Burnout: límites (8 casos) | Verde | Verde | Funciona | | Verde |
| 2a Burnout: doble toque | Rojo | Rojo | Defecto en producción | Tras el doble toque queda en "Pregunta 3 de 12" | Rojo |
| 2b Burnout: todo con doble toque | Rojo | Rojo | Defecto en producción | No aparece "Puntuación: 60 de 60" | Rojo |
| 3 Sueño: despertar 07:00 | Rojo | Rojo | Defecto en producción | Muestra 20:30, 22:15, 00:00, 01:45, 03:30 | Rojo |
| 4 Sueño: coherencia entre modos | Rojo | Rojo | Defecto en producción | No aparece 23:15 para 5 ciclos | Rojo |
| 5 Diario: conservar y borrar | Verde | Verde | Funciona | | Verde |
| 6a Diario: fecha 21:30 | Rojo | Rojo | Defecto en producción | Guarda 2026-12-22 | Rojo |
| 6b Agua: fecha 21:30 | Rojo, a confirmar | Rojo | Defecto en producción (confirmado) | Guarda 2026-12-22 | Rojo |
| 7 Agua: cambio de día | Rojo, a confirmar | Rojo | **No concluyente** (ver abajo) | No existe registro del 21 | Rojo, misma causa |
| 8 Hábitos: marcar y conservar | Verde, a confirmar | Verde | Funciona | | Verde |
| 9 Hábitos: dato dañado | Verde, a confirmar | Verde | Funciona | | Verde |
| 10 Sin conexión | A confirmar | Verde | Funciona | | Verde |
| 11 Privacidad: lo escrito no sale | Verde | Verde | Funciona | | Verde |
| 12 Privacidad: terceros declarados | Rojo | Rojo | Defecto en producción | Contacta `widgets.insighttimer.com`, `users.insighttimer.com` y `libraryitems.insighttimer.com`; cero cookies propias | **Verde** (Insight Timer quitado el 2026-12-22) |
| 13a Idiomas: afirmaciones EN y PT | Verde | Verde | Funciona | | Verde |
| 13b Idiomas: favorito por idioma | Verde | Verde | Funciona | | Verde |
| 13c Idiomas: agua EN y PT | No aplica | Rojo | No aplica | Muestra la página de error "Esta página se perdió en la calma": la página no existe en producción | Verde |
| Verificación: almacenamiento lleno | Rojo, a confirmar | Rojo | Defecto en producción (confirmado) | Muestra "Entrada guardada correctamente para hoy." sin haber guardado | Rojo |

Todas las predicciones se cumplieron. Las cuatro marcadas "a confirmar" se resolvieron: 6b y la verificación salieron rojas como se esperaba, y 8, 9 y 10 salieron verdes.

### Hallazgo: la prueba 7 está enmascarada por el error de fecha

La prueba 7 falla en los dos lugares con el mismo mensaje: no existe registro del 21. La causa no es el error que la prueba busca. A las 23:58 de Uruguay ya son las 02:58 del día siguiente en horario universal, y por el error de la prueba 6b el agua se guarda con fecha del 22. Por eso nunca existe un registro del 21, y la prueba falla antes de llegar a comprobar el cambio de día.

Consecuencia: **el rojo de la prueba 7 no demuestra que exista el error de medianoche**, ni en producción ni en la copia local. Esto corrige lo anotado antes en la tabla de resultados, donde figuraba como "sospecha confirmada": la prueba falló, pero por otra causa. Tampoco su verde en la copia con arreglos demuestra que el arreglo de medianoche haga falta, porque esa copia tenía también el arreglo de fecha.

Para aislarlo: correr la prueba 7, sin tocarla, contra una copia con **solo** el arreglo de fecha. Si falla, el error de medianoche es real y su arreglo se justifica. Si pasa, el arreglo de medianoche no hace falta. Queda pendiente.

### Conclusiones de la comparación

1. Las personas que usan Remanso hoy ven siete defectos: doble toque del burnout, regla de sueño (pruebas 3 y 4), fecha de diario y agua después de las 21:00, el reproductor de Insight Timer no declarado en la política, y el mensaje de guardado falso cuando el almacenamiento está lleno.
2. La copia local ya resolvió dos diferencias: quitó Insight Timer y agregó el agua en inglés y portugués.
3. No hay regresiones.
4. La prueba 7 necesita la verificación aislada antes de aplicar su arreglo.

## Prueba 7 aislada (2026-12-22)

Se corrió la prueba 7, sin tocarla, contra tres copias temporales de la app:

| Copia | Qué tiene | Prueba 7 | Detalle |
|---|---|---|---|
| A | Solo el arreglo de fecha | **Rojo** | El día 21 guarda 250 ml (correcto). El día 22 guarda **500 ml**: los 250 de ayer más los 250 de hoy |
| B | Fecha más arreglo de medianoche revisado | Verde | 21 = 250, 22 = 250 |
| C | Fecha más arreglo de medianoche del subagente | Verde | 21 = 250, 22 = 250 |

En las tres pasaron también la 6b y la 13c.

**Conclusión:** el error de medianoche es real. Con la fecha ya corregida, una persona que deja la app abierta y toma agua después de las 00:00 ve el total de ayer sumado al de hoy. La copia A además demuestra que la prueba 7 detecta este error por sí sola (no es un falso negativo).

### Hueco en el arreglo del subagente (copia C)

El arreglo del subagente reinicia el total del día solo al **sumar agua**. Pero hay otras dos acciones que también guardan el día: **cambiar la meta** y **deshacer**. Simulación: 23:58 se suman 250 ml; a las 00:03, sin recargar, se cambia la meta a 2500 ml.

| Copia | Guardado del 22 | En pantalla |
|---|---|---|
| A | 250 (incorrecto) | 250 |
| B | 0 (correcto) | 0 |
| C | **250 (incorrecto)** | 250 |

La prueba 7 no lo detecta porque solo prueba sumar agua. Por eso se propone el arreglo revisado (copia B) en lugar del original, y queda como sugerencia una prueba 7b (cambiar la meta después de medianoche), a decisión de Andrés.

### Deshacer después de medianoche, medido (2026-12-22)

Lo anterior afirmaba que deshacer "seguía usando el total de ayer" sin haberlo medido. Se midió después, con la misma simulación de la lógica del agua (23:58, una o dos tomas de 250 ml; 00:03, deshacer):

| Copia | Una toma y deshacer | Dos tomas y deshacer |
|---|---|---|
| A (solo fecha) | 22 = 0 (inofensivo) | 22 = **250 (incorrecto)** |
| B (arreglo revisado) | sin registro del 22 (correcto) | sin registro del 22 (correcto) |
| C (arreglo del subagente) | 22 = 0 (inofensivo) | 22 = **250 (incorrecto)** |

En los dos casos, el día 21 conserva lo que se tomó (250 o 500 ml). El defecto existía, pero solo cuando hubo más de una toma antes de medianoche. No hay prueba automática para este caso.

### Limitación que queda

Con cualquiera de los arreglos, si la app queda abierta sin tocarla después de medianoche, la pantalla sigue mostrando el total de ayer hasta la primera acción. No se guarda nada incorrecto, pero la pantalla está desactualizada. No se arregla sin decisión de Andrés.

## Verificación de la fuente que cita la calculadora de sueño (2026-12-22)

Las pruebas no validan afirmaciones de salud. Por eso, aparte de la suite, se revisaron contra fuentes de referencia las afirmaciones del texto de la calculadora de sueño (investigación hecha por un agente; las citas conviene confirmarlas en el navegador antes de usarlas en público, porque algunas páginas bloquearon la lectura automática).

- **La atribución a la National Sleep Foundation no se sostiene.** La NSF recomienda de 7 a 9 horas de sueño para adultos; no señala 7 horas y media ni "el ciclo 5" como punto ideal.
- **"Sueño suficiente" para 6 horas (4 ciclos) contradice esa recomendación.**
- De 10 afirmaciones del texto: 1 confirmada tal como está escrita, 3 confirmadas con matices (por ejemplo, los ciclos duran "aproximadamente" 90 minutos y varían entre personas), 2 contradichas en su forma absoluta y 4 no confirmadas (entre ellas, los 15 minutos como "promedio estadístico").
- **Decisión pendiente de Andrés:** qué texto queda en la calculadora. La app no se modificó en este punto.
