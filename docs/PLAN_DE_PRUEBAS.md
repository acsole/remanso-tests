# Tarea #1 - Plan de pruebas de Remanso

Escrito el 2026-12-21, ANTES de ejecutar cualquier prueba. Los resultados esperados de este documento vienen de las instrucciones escritas del agente, aprobadas por Andrés Curcio (esas instrucciones son internas y no se publican) y no se cambian después de ver los resultados. Si alguno resulta discutible, se anota como pregunta en el informe, no se corrige acá.

## Cómo leer este plan

- **Qué verifica:** la conducta concreta de la app que se pone a prueba.
- **Por qué importa:** qué le pasaría a una persona usuaria si esa conducta fallara.
- **Pasos:** lo que hace la prueba, en orden, como lo haría una persona.
- **Resultado esperado:** lo que tiene que pasar. Es el criterio de verde o rojo.
- **Si pasa / si falla:** qué significa cada caso.

Términos que aparecen seguido:

- **Almacenamiento local (localStorage):** un espacio del navegador donde la app guarda datos en el propio dispositivo. No viaja a ningún servidor.
- **Reloj simulado:** Playwright puede fijar la fecha y la hora que ve la página, para probar situaciones como "son las 21:30 en Uruguay" sin esperar a que lo sean.
- **Service worker:** un pequeño programa que la app instala en el navegador para guardar copias de sus páginas y funcionar sin conexión.

## Prueba 1 - Burnout: límites de nivel

- **Qué verifica:** que el puntaje total se traduzca en el nivel correcto justo en los bordes entre niveles.
- **Por qué importa:** un borde mal puesto le mostraría a una persona un nivel de riesgo distinto al que corresponde a sus respuestas.
- **Pasos:** comenzar el test; responder las 12 preguntas de a un toque, esperando que cambie la pregunta, eligiendo respuestas que sumen el total buscado; leer el nivel del resultado. Se repite para 0, 20, 21, 35, 36, 50, 51 y 60.
- **Resultado esperado:** 0 y 20 "Riesgo bajo"; 21 y 35 "Riesgo moderado"; 36 y 50 "Riesgo alto"; 51 y 60 "Riesgo severo". El puntaje mostrado coincide con la suma.
- **Si pasa:** los bordes están bien. **Si falla:** algún umbral está corrido.
- **Estado esperado hoy:** pasa. Se demuestra que no es un falso negativo cambiando un umbral en una copia temporal de la app.

## Prueba 2 - Burnout: doble toque

- **Qué verifica:** que un doble toque sobre una respuesta cuente como una sola respuesta.
- **Por qué importa:** en el celular es fácil tocar dos veces. Hoy eso salta preguntas sin responder y el resultado sale más bajo del real, o sea que la persona recibe un nivel de riesgo menor al que le corresponde.
- **Pasos:** (a) comenzar el test, hacer doble toque en una respuesta de la pregunta 1 y comprobar en qué pregunta queda; (b) repetir el test entero con doble toque en "Siempre" (valor 5) en cada pregunta.
- **Resultado esperado:** (a) queda en la pregunta 2, no en la 3. (b) El resultado final es 60 y "Riesgo severo".
- **Si pasa:** el doble toque no hace perder preguntas. **Si falla:** la app salta preguntas.
- **Estado esperado hoy:** falla (salta preguntas, el total da 30).

## Prueba 2c - Burnout: tocar "Siguiente" justo después de responder no saltea preguntas

Agregada el 2026-12-22. Resultado esperado aprobado por Andrés antes de ejecutarla.

- **Qué verifica:** que un toque en "Siguiente" dentro de los 320 ms del avance automático lleve a la pregunta siguiente y no dos más adelante.
- **Por qué importa:** una persona rápida que responde y toca "Siguiente" se saltearía una pregunta sin verla; esa pregunta queda sin responder y el puntaje sale más bajo de lo real.
- **Pasos:** reloj simulado; abrir el test y comenzar; pausar el reloj; en la pregunta 1 tocar "A veces" y enseguida "Siguiente"; avanzar el reloj 1 segundo.
- **Resultado esperado:** se ve "Pregunta 2 de 12".
- **Pasar / fallar:** pasa si la app cancela el avance automático cuando la persona navega a mano; falla (muestra la 3) si el avance automático se suma al toque.

## Prueba 2d - Burnout: tocar "Anterior" justo después de responder vuelve a la pregunta anterior

Agregada el 2026-12-22 por el agente que hizo el arreglo, porque el arreglo pedía que "Anterior" no devolviera hacia adelante y eso necesitaba su prueba. Andrés la aprobó el 2026-12-22, con su número y su resultado esperado.

- **Qué verifica:** el otro lado del mismo arreglo: "Anterior" dentro de los 320 ms no termina devolviendo hacia adelante.
- **Por qué importa:** la persona que quiere corregir la respuesta anterior quedaría otra vez en la pregunta de la que quiso salir, sin entender por qué.
- **Pasos:** reloj simulado y pausado; responder la 1 y dejar que avance a la 2; en la 2 tocar "Siempre" y enseguida "Anterior"; avanzar el reloj 1 segundo.
- **Resultado esperado:** se ve "Pregunta 1 de 12".
- **Pasar / fallar:** pasa si "Anterior" cancela el avance pendiente; falla (muestra la 2) si no.

## Prueba 3 - Sueño: modo "Quiero despertar a las"

- **Qué verifica:** que las horas para acostarse respeten la regla de la propia app: acostarse, más 15 minutos para dormirse, más 90 minutos por ciclo, da la hora de despertar.
- **Por qué importa:** si el cálculo está corrido, la persona se acuesta a una hora que no le da los ciclos completos que la app promete.
- **Pasos:** elegir el modo "Quiero despertar a las", poner 07:00, calcular.
- **Resultado esperado:** 21:45 (6 ciclos), 23:15 (5), 00:45 (4), 02:15 (3), 03:45 (2), 05:15 (1).
- **Si pasa:** el cálculo es coherente con la regla. **Si falla:** el cálculo usa otra regla.
- **Estado esperado hoy:** falla (hoy muestra 20:30, 22:15, 00:00 y siguientes).

## Prueba 4 - Sueño: coherencia entre modos

- **Qué verifica:** que los dos modos de la calculadora no se contradigan: si me duermo ahora a las 23:15, el modo "ahora" y el modo "despertar a las 07:00" tienen que coincidir.
- **Por qué importa:** dos respuestas distintas a la misma pregunta le quitan confianza a la herramienta.
- **Pasos:** con el reloj simulado en 23:15, elegir "Si me duermo ahora" y calcular; luego elegir "Quiero despertar a las", poner 07:00 y calcular.
- **Resultado esperado:** el modo "ahora" muestra 07:00 para 5 ciclos (23:15 + 15 + 450 minutos). El modo "despertar" con 07:00 muestra acostarse a las 23:15 para 5 ciclos.
- **Si pasa:** los modos son coherentes. **Si falla:** alguno de los dos cálculos está corrido.
- **Estado esperado hoy:** la parte "ahora" pasa; la coherencia depende del arreglo de la prueba 3, así que hoy falla.

## Prueba 5 - Diario de digestión: datos que se conservan y se borran

- **Qué verifica:** que un registro guardado siga ahí al volver a abrir la página, y que "Borrar todo" borre de verdad.
- **Por qué importa:** perder registros hace inútil el diario; no poder borrarlos de verdad afecta la privacidad de la persona.
- **Pasos:** elegir un alimento y un síntoma, guardar; recargar la página; ver el historial; tocar "Borrar todo" y aceptar la confirmación.
- **Resultado esperado:** después de recargar, el registro sigue visible. Después de borrar, no hay registros y la clave `vitalis_gut_entries` ya no existe en el almacenamiento local.
- **Si pasa:** guardar y borrar funcionan. **Si falla:** se pierden datos o quedan datos que la persona quiso borrar.
- **Estado esperado hoy:** pasa. Falso negativo: quitar el guardado en una copia.

## Prueba 6 - Fecha local a las 21:30 de Uruguay

- **Qué verifica:** que los registros se guarden con la fecha del lugar donde está la persona, no con la fecha de Greenwich.
- **Por qué importa:** en Uruguay, desde las 21:00 la hora de Greenwich ya es el día siguiente. Un registro hecho a la noche quedaría anotado en el día equivocado.
- **Pasos:** con el reloj simulado en 2026-12-21 21:30 hora de Montevideo, guardar un registro del diario y sumar agua en el registro de agua.
- **Resultado esperado:** el registro del diario tiene `dateKey` "2026-12-21" y el del agua tiene `date` "2026-12-21".
- **Si pasa:** la fecha es la local. **Si falla:** la fecha queda corrida un día.
- **Estado esperado hoy:** falla (guarda 2026-12-22).

## Prueba 7 - Agua: cambio de día con la app abierta

- **Qué verifica:** que, si la página queda abierta al pasar la medianoche, el agua del día nuevo empiece de cero.
- **Por qué importa:** si no, el día nuevo arranca con lo tomado el día anterior y el registro miente.
- **Pasos:** con el reloj en 2026-12-21 23:58, sumar 250 ml; avanzar el reloj 5 minutos sin recargar; sumar 250 ml.
- **Resultado esperado:** el registro del 2026-12-22 tiene 250 ml y el del 2026-12-21 tiene 250 ml.
- **Si pasa:** el cambio de día se respeta. **Si falla:** el total se arrastra al día nuevo.
- **Estado esperado hoy:** sospecha de que falla.

## Prueba 7b - Agua: cambiar la meta después de medianoche no arrastra el agua de ayer

Agregada el 2026-12-22. Resultado esperado aprobado por Andrés antes de ejecutarla.

- **Qué verifica:** que cambiar la meta diaria después de medianoche, con la página abierta, no guarde en el día nuevo el agua del día anterior.
- **Por qué importa:** cambiar la meta también guarda el día. Si usa el total de ayer, el día nuevo arranca con agua que la persona no tomó y el registro miente.
- **Pasos:** con el reloj en 2026-12-21 23:58 (hora de Montevideo), sumar 250 ml; avanzar el reloj 5 minutos sin recargar; cambiar la meta a 2500 ml.
- **Resultado esperado:** el registro del 2026-12-21 tiene 250 ml; el del 2026-12-22 tiene 0 ml o no existe (nunca 250); la pantalla muestra 0.
- **Si pasa:** cambiar la meta respeta el cambio de día. **Si falla:** el total de ayer se arrastra al día nuevo por la vía de la meta.

## Prueba 7c - Agua: al volver a la pestaña después de medianoche, la pantalla muestra el día nuevo

Agregada el 2026-12-22. Resultado esperado aprobado por Andrés antes de ejecutarla.

- **Qué verifica:** que, si la persona deja la pestaña en segundo plano, pasa la medianoche y vuelve, la pantalla muestre el día nuevo sin que tenga que tocar nada.
- **Por qué importa:** si no, la persona ve el total de ayer como si fuera de hoy y puede creer que ya tomó agua.
- **Pasos:** con el reloj en 2026-12-21 23:58, sumar 250 ml; avanzar 5 minutos; simular que la persona vuelve a la pestaña (se redefine `document.visibilityState` como `'visible'`, porque es de solo lectura, y se dispara el evento `visibilitychange`, como lo haría el navegador).
- **Resultado esperado:** sin tocar nada más, la pantalla muestra 0.
- **Si pasa:** la app revisa la fecha al volver a la pestaña. **Si falla:** la pantalla sigue mostrando el día anterior.
- **Límite:** simula el evento; no prueba un cambio de pestaña real ni la suspensión de la página en un teléfono.

## Prueba 7d - Agua: con la pestaña a la vista y sin tocar nada, al pasar la medianoche la pantalla muestra el día nuevo

Agregada el 2026-12-22. Resultado esperado aprobado por Andrés antes de ejecutarla.

- **Qué verifica:** que el registro de agua cambie de día por sí solo cuando la página queda abierta y a la vista pasada la medianoche, sin que la persona toque nada ni cambie de pestaña.
- **Por qué importa:** 7, 7b y 7c cubren el cambio de día cuando la persona suma agua, cambia la meta o vuelve a la pestaña. Faltaba el caso más común de dejar la página abierta: sin esta revisión, a la mañana la pantalla mostraría el total de ayer como si fuera de hoy.
- **Pasos:** reloj simulado en 2026-12-21 23:58 (Montevideo); abrir el registro de agua; sumar 250 ml y ver "Consumiste 250 de"; avanzar el reloj 3 minutos sin ninguna acción.
- **Resultado esperado:** el indicador dice "Consumiste 0 de ..."; el registro guardado del 2026-12-21 sigue con 250 ml.
- **Pasar significa:** la pantalla se pone al día sola en un minuto como máximo y lo guardado de ayer queda intacto. Fallar significa: la pantalla sigue mostrando el agua de ayer, o la revisión borró o pisó lo guardado.

## Prueba 8 - Hábitos: marcar hoy y conservar

- **Qué verifica:** que se pueda agregar un hábito, marcarlo como hecho hoy, ver la racha y que todo siga igual al recargar.
- **Por qué importa:** es el uso central de la herramienta.
- **Pasos:** escribir "Meditar 10 minutos", añadir; marcar el día de hoy; recargar.
- **Resultado esperado:** la racha muestra 1; después de recargar, el día de hoy sigue marcado.
- **Si pasa:** el registro de hábitos funciona. **Si falla:** se pierde lo marcado.
- **Estado esperado hoy:** pasa. Falso negativo en una copia.

## Prueba 9 - Hábitos: con el dato guardado dañado, la página carga, permite agregar un hábito y marcarlo hoy

Ampliada el 2026-12-22 (cambio C-09): la versión original solo pedía que la página cargara y permitiera agregar un hábito. Andrés aprobó sumar "y se puede marcar hoy" antes de ejecutarla.

- **Qué verifica:** que un dato de hábitos dañado en el almacenamiento no deja la herramienta a medio funcionar.
- **Por qué importa:** un dato dañado (por un corte, una extensión o una versión vieja) no debería dejar a la persona sin poder usar la herramienta, ni mostrarle un hábito que no se puede marcar.
- **Pasos:** guardar `{roto` en `vitalis_habits` antes de que cargue la página; abrir el registro de hábitos; agregar "Meditar 10 minutos"; tocar la casilla de hoy.
- **Resultado esperado:** el hábito aparece en "Mis hábitos"; la casilla de hoy queda marcada; la racha muestra 1.
- **Si pasa:** la app arranca con lista vacía ante un dato dañado y funciona completa. **Si falla:** la app no arrancó bien (por ejemplo, sin la fila de días de la semana).

## Prueba 9b - Hábitos: con un dato guardado que se puede leer pero no es una lista, la página carga, permite agregar un hábito y marcarlo hoy

Agregada el 2026-12-22. Resultado esperado aprobado por Andrés antes de ejecutarla.

- **Qué verifica:** que el registro de hábitos arranca con una lista vacía cuando lo guardado en `vitalis_habits` se puede leer pero no es una lista. Cuatro casos: `{}`, `null`, `"texto"` y `42`.
- **Por qué importa:** la prueba 9 cubre un dato que no se puede leer; este es el caso vecino, un dato que se lee bien pero tiene otra forma (por una versión vieja de la app, una extensión del navegador o una edición a mano). Sin el arreglo la persona no puede usar la herramienta y no recibe ningún aviso.
- **Pasos:** dejar el valor en `vitalis_habits` antes de que cargue la página; abrir el registro de hábitos; escribir "Meditar 10 minutos" y tocar "Añadir hábito"; tocar la casilla de hoy.
- **Resultado esperado:** el hábito aparece en "Mis hábitos", la casilla de hoy queda marcada y la racha muestra 1.
- **Si pasa:** la app descarta el dato con forma equivocada y funciona normalmente. **Si falla:** la app toma ese dato como si fuera la lista; según el valor, el hábito no aparece o el campo para escribirlo queda desactivado.

## Prueba 10 - Sin conexión después de la primera visita

- **Qué verifica:** que, después de una primera visita con conexión, el test de burnout funcione sin conexión.
- **Por qué importa:** la app se presenta como instalable y usable sin conexión.
- **Pasos:** visitar el inicio con conexión; esperar a que el service worker controle la página (recargando una vez); cortar la conexión; abrir `/burnout-test.html`.
- **Resultado esperado:** se ve el título "Test de Burnout" y el botón para comenzar funciona (lleva a la pregunta 1).
- **Si pasa:** funciona sin conexión. **Si falla:** la página queda en blanco o sin reaccionar.
- **Estado esperado hoy:** sospecha de que falla (Alpine no guardado).

## Prueba 11 - Privacidad: lo escrito no sale del dispositivo

- **Qué verifica:** que el texto que la persona escribe en el diario no viaje por la red.
- **Por qué importa:** la política promete que los datos quedan en el dispositivo.
- **Pasos:** escuchar todas las solicitudes de red; escribir "prueba-privacidad-7391" en "Otros alimentos" y guardar.
- **Resultado esperado:** ninguna solicitud de red contiene ese texto, ni en la dirección ni en el contenido enviado.
- **Si pasa:** el texto no sale. **Si falla:** algo envía lo que la persona escribe.
- **Estado esperado hoy:** pasa. Falso negativo: en una copia, agregar un envío de ese texto a una dirección local.

## Prueba 12 - Privacidad: sin cookies propias y solo terceros declarados

- **Qué verifica:** que la app no use cookies propias y que solo contacte los servicios externos que declara su política de privacidad.
- **Por qué importa:** la política es una promesa a la persona usuaria; contactar a un tercero no declarado la incumple.
- **Pasos:** recorrer todas las páginas (inicio hasta el final, herramientas, FAQ, privacidad, términos), anotando cada dirección externa contactada; al final, leer las cookies.
- **Resultado esperado:** cero cookies del dominio de la app. Las únicas direcciones externas son `cdn.jsdelivr.net`, `fonts.googleapis.com` y `fonts.gstatic.com`.
- **Si pasa:** la política y la conducta coinciden. **Si falla:** hay un tercero no declarado.
- **Estado esperado hoy:** falla en el inicio (contacta `widgets.insighttimer.com`). Sin arreglo autorizado: es una decisión de Andrés. Queda en rojo como "pendiente de decisión".

## Prueba 13 - Idiomas: afirmaciones y agua por idioma

- **Qué verifica:** que las versiones en inglés y portugués abran en su idioma y guarden sus datos aparte.
- **Por qué importa:** mezclar datos entre idiomas mostraría favoritos en otro idioma o perdería registros.
- **Pasos:** abrir `/en/affirmations.html` y `/pt/affirmations.html` y ver su título; guardar una afirmación favorita en inglés, recargar y ver que sigue; abrir la versión en español y ver que no aparece; abrir `/en/water-tracker.html` y `/pt/water-tracker.html`, sumar agua y ver la clave donde se guardó.
- **Resultado esperado:** cada página abre en su idioma; el favorito en inglés se conserva y no aparece en español; el agua en inglés se guarda en `calmkit_en_water_entries` y en portugués en `calmkit_pt_water_entries`.
- **Si pasa:** los idiomas están separados. **Si falla:** se mezclan datos o textos.
- **Estado esperado hoy:** pasa.

## Prueba 14 - Diario: si no se puede guardar, la app avisa y no borra lo escrito

Hasta el 2026-12-22 era una verificación sin arreglo (solo se informaba), porque faltaba decidir qué vería la persona. Andrés aprobó el texto del aviso y pasó a ser una prueba (cambio C-06 del registro).

- **Qué verifica:** que, cuando el almacenamiento del navegador rechaza el guardado, el diario no lo da por guardado, avisa a la persona y conserva lo que escribió.
- **Por qué importa:** la persona confía en que su registro quedó guardado. Si la app dice "guardada" y no lo está, el dato se pierde en la próxima recarga sin que nadie se entere, y el formulario borrado impide reintentar. Pasa con almacenamiento lleno, navegación privada estricta o permisos bloqueados.
- **Pasos:** antes de cargar la página, reemplazar la función de guardado del navegador por una que siempre falla; abrir el diario; marcar "Queso" y escribir "Mango" en "otros alimentos"; tocar "Guardar entrada del día"; esperar 1 segundo y mirar la pantalla; ir a "Historial".
- **Resultado esperado:** no aparece "Entrada guardada correctamente para hoy."; aparece, como alerta, el texto exacto "No se pudo guardar: el almacenamiento de tu navegador está lleno o bloqueado. Tu entrada sigue en el formulario."; "Queso" sigue marcado y "Mango" sigue escrito; el historial dice "Aún no has registrado ninguna entrada." y no hay tarjeta con "Queso".
- **Si pasa:** la app es honesta cuando no puede guardar y la persona no pierde lo escrito. **Si falla:** la app afirma algo falso sobre los datos de la persona o le borra lo que escribió; el mensaje del fallo dice cuál de las cuatro cosas no se cumplió.

## Prueba 14b - Diario: si no se puede borrar un registro, la app avisa y el registro sigue a la vista

Agregada el 2026-12-22. Resultado esperado aprobado por Andrés antes de ejecutarla.

- **Qué verifica:** que al borrar un registro con el almacenamiento bloqueado, la app no lo quita de la pantalla y avisa.
- **Por qué importa:** antes el registro desaparecía de la vista y volvía al recargar, sin aviso. La persona creía haber borrado un dato de salud que seguía guardado en su dispositivo: la pantalla mentía.
- **Pasos:** abrir el diario; guardar un registro con "Queso"; ir a Historial; con la página cargada, hacer que el guardado y el borrado del almacenamiento fallen; tocar "Eliminar" en ese registro; recargar.
- **Resultado esperado:** el registro sigue visible; aparece como alerta (`role="alert"`) el texto exacto `No se pudo borrar: el almacenamiento de tu navegador está bloqueado. El registro sigue guardado.`; tras recargar, el registro sigue.
- **Pasa:** la pantalla coincide con lo guardado y la persona sabe que el borrado no ocurrió. **Falla:** la app vuelve a esconder el registro sin borrarlo, o no avisa.

## Prueba 14c - Diario: si no se puede borrar todo, la app avisa y los registros siguen a la vista

Agregada el 2026-12-22. Resultado esperado aprobado por Andrés antes de ejecutarla.

- **Qué verifica:** lo mismo que 14b, para "Borrar todo".
- **Por qué importa:** el mismo engaño, pero con todo el historial.
- **Pasos:** guardar dos registros ("Queso" y "Pan"); ir a Historial; bloquear el almacenamiento; tocar "Borrar todo" y aceptar la confirmación; recargar.
- **Resultado esperado:** los dos registros siguen visibles; aparece como alerta el texto exacto `No se pudo borrar: el almacenamiento de tu navegador está bloqueado. Tus registros siguen guardados.`; tras recargar siguen los dos.
- **Pasa / falla:** igual que 14b.

## Prueba 14d - Diario: después de un borrado fallido, un borrado que funciona oculta el aviso

Agregada el 2026-12-22. Resultado esperado aprobado por Andrés antes de ejecutarla.

- **Qué verifica:** que el aviso "No se pudo borrar" no queda en pantalla cuando un borrado posterior sí funciona.
- **Por qué importa:** un aviso viejo a la vista diría algo que ya no es verdad (que el registro sigue guardado).
- **Pasos:** guardar un registro; bloquear el almacenamiento; borrar el registro (aparece el aviso y el registro sigue); restaurar el almacenamiento; borrar de nuevo el mismo registro; recargar.
- **Resultado esperado:** el registro desaparece del historial; el aviso ya no está visible; al recargar, el registro no vuelve.
- **Si pasa:** la app limpia el aviso cuando el borrado funciona. **Si falla:** el aviso queda colgado, el registro no se borró, o vuelve al recargar.

## Prueba 15 - Ninguna herramienta muestra errores en la consola

Agregada el 2026-12-22. Resultado esperado aprobado por Andrés antes de ejecutarla.

- **Qué verifica:** que al usar cada herramienta como una persona no aparezcan errores en la consola del navegador ni errores de programa sin atrapar. Una prueba por página: inicio, burnout completo hasta el resultado (primera vez), sueño con un cálculo, respiración (iniciar y pausar), diario con un registro, afirmaciones ES/EN/PT, hábitos (crear y marcar uno), agua ES/EN/PT (sumar 250 ml).
- **Por qué importa:** un error en consola suele significar una parte de la pantalla que no se dibujó o una función cortada a la mitad, aunque la persona no lo note enseguida.
- **Pasos:** anotar `page.on('console')` de tipo error y `page.on('pageerror')`; abrir la página y usarla; esperar medio segundo.
- **Resultado esperado:** lista de errores vacía.
- **Pasar / fallar:** pasa con cero errores; si falla, el mensaje muestra la página y la lista exacta de errores.

## Lo que queda afuera de esta suite

- **Validez del contenido de salud:** las pruebas comprueban que la app hace lo que dice, no si lo que dice es correcto en términos de salud.
- **Estética y diseño visual.**
- **Rendimiento** (velocidad de carga, consumo).
- **Seguridad en profundidad** (más allá de las dos pruebas de privacidad).
- **Botones de compartir** (dependen del sistema operativo del dispositivo).
- **Dispositivos reales:** todo corre en Chromium de escritorio.
- **Respiración guiada y accesibilidad:** quedan para una sesión exploratoria de Andrés.
