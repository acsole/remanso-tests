# Guía para hacer las pruebas a mano

## Para qué sirve esta guía

Cada prueba automática de la suite se puede hacer también a mano, con un navegador y paciencia. Esta guía explica cómo, paso a paso, para cualquier persona: sepa o no programar.

Sirve para tres cosas:

- **Entender una prueba** viendo con los propios ojos lo que la prueba hace.
- **Confirmar un fallo** que dio la suite, antes de concluir que la app tiene un error.
- **Revisar algo que la suite no cubre**, siguiendo el mismo método.

Para saber por qué cada prueba existe y por qué se escribió así, ver `EXPLICACION_DE_LAS_PRUEBAS.md`. Los resultados esperados vienen de `PLAN_DE_PRUEBAS.md`.

Algunas pruebas tienen **límites** cuando se hacen a mano (por ejemplo, la medianoche no se puede adelantar con un botón). Cada sección los declara.

**Sobre el marcador `[BASE_URL]`:** donde haría falta la dirección del sitio publicado de Remanso, esta guía escribe `[BASE_URL]`. Es un marcador a propósito: la dirección real no se publica en este repositorio. Todas las pruebas de esta guía se hacen sobre la copia local, en `http://localhost:4173`.

---

## 1. Levantar la app en tu computadora

### Qué hace falta

- [Node.js](https://nodejs.org) 18 o más nuevo (el programa que ejecuta el servidor local).
- La carpeta de la app al lado de la carpeta de la suite, con el nombre `remanso-app`.
- Conexión a internet: la app descarga una librería (Alpine.js) y las tipografías de servicios externos.

### Arrancar el servidor

En PowerShell, dentro de la carpeta `remanso-tests`:

```powershell
node tools/servir-app.mjs
```

Si todo va bien, la terminal muestra una línea que empieza con `Remanso servido desde` y termina con `en http://localhost:4173`. Mientras esa ventana siga abierta, la app está disponible.

Abrí en Chrome o Edge la dirección:

```
http://localhost:4173
```

### Detenerlo

En la ventana de PowerShell donde corre el servidor, apretá `Ctrl + C`.

### Si el puerto 4173 está ocupado

Si la suite automática está corriendo al mismo tiempo, el puerto 4173 puede estar en uso y el servidor no arranca. Usá otro puerto para una sola vez:

```powershell
$env:PORT = "4180"; node tools/servir-app.mjs; Remove-Item Env:PORT
```

Y abrí `http://localhost:4180`. En el resto de la guía, donde dice 4173, usá el puerto que hayas elegido.

### Por qué no sirve abrir el archivo con doble clic

Abrir `index.html` con doble clic lo carga como `file://...`, sin servidor. Así la app no funciona bien, por dos razones:

- **El service worker no funciona.** El service worker es un pequeño programa que la app instala en el navegador para guardar copias de sus páginas y funcionar sin conexión. Los navegadores solo lo permiten en una dirección `http://localhost` o `https://`, nunca en `file://`.
- **Las rutas no se encuentran.** La app pide archivos con rutas que empiezan con `/` (por ejemplo `/sw.js`). Con `file://`, esa `/` apunta a la raíz del disco, no a la carpeta de la app.

Por eso existe `tools/servir-app.mjs`: entrega la carpeta de la app en la raíz de `http://localhost:4173`, como lo hace el sitio publicado.

---

## 2. Las herramientas del navegador

Chrome y Edge traen herramientas para desarrolladores (DevTools). Se abren con **F12** (o `Ctrl + Shift + I`). Aparece un panel con pestañas arriba. Estas son las que usa la guía; los nombres pueden aparecer en español o en inglés según el idioma del navegador.

- **Application (Aplicación):**
  - **Local Storage (Almacenamiento local)**, en la columna izquierda, dentro de "Storage": muestra lo que la app guardó en el dispositivo. Al desplegarlo y elegir `http://localhost:4173`, aparece una tabla con **claves** (los nombres bajo los que la app guarda, por ejemplo `vitalis_water_entries`) y sus valores. Al hacer clic en una fila, el valor se ve completo abajo.
  - **Service workers**: muestra si hay un service worker instalado y activo.
  - **Cookies**: muestra las cookies del sitio.
  - **Storage (Almacenamiento)**, en la misma columna: tiene el botón "Clear site data" ("Borrar datos del sitio").
- **Network (Red):** lista cada pedido que la página hace a internet (cada **solicitud de red**). Dos controles importan:
  - **Preserve log (Conservar registro):** casilla que evita que la lista se borre al cambiar de página o recargar.
  - **El menú de velocidad** (dice "No throttling" o "Sin limitación"): tiene la opción **Offline (Sin conexión)**, que corta la conexión de esa pestaña.
- **Console (Consola):** muestra los errores de la página y permite escribir o pegar código que se ejecuta dentro de la página. Se escribe en la línea de abajo y se ejecuta con Enter.
- **Sensors (Sensores):** sirve para cambiar la zona horaria que ve la página. Se abre desde el menú de tres puntos del panel, "More tools" ("Más herramientas"), "Sensors". En la sección "Location" ("Ubicación") se elige una ubicación con su zona horaria, o "Other" ("Otra") para escribir una zona horaria a mano (por ejemplo `America/Montevideo`). La forma exacta del panel puede variar según la versión del navegador.

**Sobre pegar en la consola:** la primera vez, el navegador puede bloquear el pegado y pedir que escribas a mano una frase (por ejemplo `allow pasting`) para confirmar que sabés lo que hacés. Es una protección del navegador contra estafas. Pegá solo el código de esta guía.

---

## 3. Empezar cada prueba con el navegador limpio

La suite automática usa un navegador nuevo y vacío para cada prueba. A mano, hay dos formas de lograr lo mismo:

- **Ventana de incógnito** (Chrome) o **InPrivate** (Edge): `Ctrl + Shift + N`. Empieza sin datos y los borra al cerrarla. Cerrala y abrí otra entre prueba y prueba.
- **Borrar los datos del sitio:** con F12 abierto, en Application, "Storage", tocar "Clear site data". Borra el almacenamiento local, las cookies y el service worker de `http://localhost:4173`. Después, recargar la página.

Si no limpiás, un dato que dejó una prueba anterior puede cambiar el resultado de la siguiente.

---

## 4. Las pruebas, una por una

En todas: servidor levantado, navegador limpio, y la dirección empieza con `http://localhost:4173`.

### Prueba 1 - Burnout: límites de nivel

- **Preparación:** abrir `http://localhost:4173/burnout-test.html`.
- **Pasos:**
  1. Tocar "Comenzar test".
  2. Cada pregunta tiene seis botones numerados del 0 al 5 (0 es "Nunca" y 5 es "Siempre"). Responder las 12 preguntas con un solo toque cada una, esperando a que aparezca la pregunta siguiente antes de tocar otra vez.
  3. Para llegar a un total, llenar de a 5. Ejemplo para 21: cuatro preguntas con 5, una con 1 y el resto con 0.
  4. Repetir el test (con el navegador limpio) para cada total: 0, 20, 21, 35, 36, 50, 51 y 60.
- **Qué mirar:** el puntaje y el nivel que aparecen al final.
- **Resultado esperado:** 0 y 20 "Riesgo bajo"; 21 y 35 "Riesgo moderado"; 36 y 50 "Riesgo alto"; 51 y 60 "Riesgo severo". El puntaje mostrado coincide con la suma.
- **Límites a mano:** son 8 tests completos de 12 preguntas; es fácil equivocarse en una respuesta. Si el total no coincide, revisar primero la cuenta propia.

### Prueba 2 - Burnout: doble toque (2a y 2b)

- **Preparación:** abrir `http://localhost:4173/burnout-test.html` y tocar "Comenzar test".
- **Pasos:**
  1. **2a:** hacer doble clic rápido sobre el botón 5 ("Siempre") de la pregunta 1. Esperar un segundo.
  2. Mirar el número de pregunta.
  3. **2b:** con el navegador limpio, empezar de nuevo y responder todo el test con doble clic sobre el 5, hasta que aparezca el resultado.
- **Qué mirar:** en 2a, en qué pregunta quedó; en 2b, el puntaje final.
- **Resultado esperado:** 2a queda en la pregunta 2, no en la 3. 2b da 60 y "Riesgo severo".
- **Límites a mano:** depende de la velocidad de la mano. La app hace una pausa de 320 milisegundos antes de pasar de pregunta: los dos clics tienen que caer dentro de esa pausa. Un doble clic normal suele ser más rápido que eso, pero si los clics son lentos, el segundo cae en la pregunta siguiente y no se prueba lo que se busca. Si el resultado es dudoso, repetir varias veces.

### Prueba 2c - Burnout: "Siguiente" justo después de responder

- **Preparación:** abrir `http://localhost:4173/burnout-test.html` y tocar "Comenzar test".
- **Pasos:**
  1. En la pregunta 1, tocar el botón 2 ("A veces").
  2. Enseguida, antes de que la app pase sola de pregunta, tocar "Siguiente" (la flecha o el botón para ir a la pregunta siguiente).
  3. Esperar un segundo.
- **Qué mirar:** el número de pregunta.
- **Resultado esperado:** se ve "Pregunta 2", no la 3.
- **Límites a mano:** depende mucho de la velocidad de la mano. El segundo toque tiene que caer dentro de los 320 milisegundos que la app espera antes de avanzar sola, y además hay que mover el puntero de un botón a otro. Si el toque llega tarde, la app ya avanzó a la 2 y "Siguiente" lleva a la 3 de forma correcta: eso no es un error, es un toque lento. La prueba automática resuelve esto pausando el reloj de la página, algo que a mano no se puede hacer. Un resultado a mano solo es concluyente si se está seguro de haber tocado dentro de ese lapso; si hay dudas, confiar en la automática.

### Prueba 2d - Burnout: "Anterior" justo después de responder

Andrés la aprobó el 2026-12-22, con su número y su resultado esperado.

- **Preparación:** abrir `http://localhost:4173/burnout-test.html` y tocar "Comenzar test".
- **Pasos:**
  1. Responder la pregunta 1 y esperar a que la app pase sola a la 2.
  2. En la pregunta 2, tocar el botón 5 ("Siempre").
  3. Enseguida, antes de que la app pase sola de pregunta, tocar "Anterior".
  4. Esperar un segundo.
- **Qué mirar:** el número de pregunta.
- **Resultado esperado:** se ve "Pregunta 1".
- **Límites a mano:** los mismos que la 2c. Si el toque llega tarde, la app ya avanzó a la 3 y "Anterior" lleva a la 2 de forma correcta.

### Prueba 3 - Sueño: modo "Quiero despertar a las"

- **Preparación:** abrir `http://localhost:4173/sleep-calculator.html`.
- **Pasos:**
  1. Elegir la pestaña "Quiero despertar a las".
  2. Escribir 07:00 en la hora de despertar.
  3. Tocar el botón para calcular.
- **Qué mirar:** la lista de horas y la cantidad de ciclos de cada una.
- **Resultado esperado:** 21:45 (6 ciclos), 23:15 (5), 00:45 (4), 02:15 (3), 03:45 (2), 05:15 (1). Exactamente seis resultados.
- **Cómo comprobarlo con lápiz:** hora de acostarse + 15 minutos + 90 minutos por ciclo = 07:00. Ejemplo con 5 ciclos: 23:15 + 15 min = 23:30; 23:30 + 450 min (7 h 30 min) = 07:00.
- **Límites a mano:** ninguno importante; no depende de la hora actual.

### Prueba 4 - Sueño: coherencia entre modos

- **Preparación:** abrir `http://localhost:4173/sleep-calculator.html`.
- **Pasos:**
  1. Elegir "Si me duermo ahora" y calcular.
  2. Anotar la hora actual del reloj de la computadora.
  3. Elegir "Quiero despertar a las", escribir la hora que dio el modo "ahora" para 5 ciclos, y calcular.
- **Qué mirar:** que el modo "despertar" devuelva, para 5 ciclos, la hora a la que te "dormiste" en el paso 1.
- **Resultado esperado de la prueba automática:** a las 23:15, el modo "ahora" da 07:00 para 5 ciclos, y el modo "despertar" con 07:00 da 23:15 para 5 ciclos.
- **Límites a mano:** la prueba automática fija el reloj en las 23:15. A mano se usa la hora real, así que los números serán otros; lo que se comprueba es la coherencia (ida y vuelta dan la misma hora). Para reproducir exactamente el caso de las 23:15 habría que hacerlo a esa hora o cambiar el reloj del sistema (ver "Cambiar el reloj del sistema" en la prueba 7).

### Prueba 5 - Diario de digestión: datos que se conservan y se borran

- **Preparación:** abrir `http://localhost:4173/gut-diary.html` con F12 abierto en Application, Local Storage.
- **Pasos:**
  1. Elegir el alimento "Queso" y el síntoma "Hinchazón".
  2. Tocar "Guardar entrada del día".
  3. Recargar la página (F5).
  4. Ir a la pestaña "Historial" y buscar el registro.
  5. Tocar "Borrar todo" y aceptar la ventana de confirmación.
  6. En Local Storage, refrescar la lista (botón de recargar de esa tabla) y buscar la clave `vitalis_gut_entries`.
- **Qué mirar:** el historial después de recargar; el historial y el almacenamiento después de borrar.
- **Resultado esperado:** después de recargar, el registro sigue visible. Después de borrar, no hay registros y la clave `vitalis_gut_entries` ya no existe en el almacenamiento local.
- **Límites a mano:** ninguno importante.

### Prueba 6 - Fecha local a las 21:30 de Uruguay (6a diario, 6b agua)

- **Preparación:** la forma más simple es hacerla en Uruguay **después de las 21:00**, que es cuando la fecha local y la del horario universal ya son distintas.
- **Pasos:**
  1. **6a:** abrir `http://localhost:4173/gut-diary.html`, elegir "Queso" y tocar "Guardar entrada del día".
  2. **6b:** abrir `http://localhost:4173/water-tracker.html` y tocar "+250 ml".
  3. Abrir F12, Console, y pegar (cada línea por separado):

```js
JSON.parse(localStorage.getItem('vitalis_gut_entries'))[0].dateKey
JSON.parse(localStorage.getItem('vitalis_water_entries'))[0].date
```

- **Qué hace cada parte del código:**
  - `localStorage.getItem('vitalis_gut_entries')` trae el texto guardado bajo esa clave.
  - `JSON.parse(...)` convierte ese texto en una lista que se puede leer.
  - `[0]` toma el primer registro de la lista.
  - `.dateKey` (diario) o `.date` (agua) muestra la fecha con la que quedó guardado.
- **Qué mirar:** la fecha que devuelve cada línea.
- **Resultado esperado:** la fecha de hoy en Uruguay (en la prueba automática, "2026-12-21" a las 21:30 de ese día), no la del día siguiente.
- **Límites a mano:** fuera del horario de 21:00 a 24:00 de Uruguay, las dos fechas coinciden y el error, si existiera, no se ve. Alternativa: en Sensors, antes de abrir la página, elegir una zona horaria cuyo día ya sea distinto al del horario universal (por ejemplo una del Pacífico muy al este, como `Pacific/Kiritimati`, cuando en horario universal son más de las 10:00). En ese caso, la fecha esperada es la del día en esa zona horaria.

### Prueba 7 - Agua: cambio de día con la app abierta

- **Preparación:** abrir `http://localhost:4173/water-tracker.html` unos minutos antes de la medianoche.
- **Pasos:**
  1. A las 23:58 (o cualquier minuto antes de las 00:00), tocar "+250 ml".
  2. **Sin recargar la página**, esperar a que pasen las 00:00.
  3. Tocar "+250 ml" otra vez.
  4. En la consola, pegar:

```js
JSON.parse(localStorage.getItem('vitalis_water_entries'))
```

- **Qué hace el código:** trae el texto guardado bajo la clave del agua y lo convierte en una lista. Cada elemento de la lista es un día, con su fecha (`date`) y su total en mililitros (`amountMl`).
- **Qué mirar:** el registro de cada día.
- **Resultado esperado:** el día anterior tiene 250 ml y el día nuevo tiene 250 ml (en la prueba automática, 2026-12-21 y 2026-12-22).
- **Límites a mano:** exige estar despierto a medianoche, o **cambiar el reloj del sistema**:
  - En Windows: Configuración, "Hora e idioma", "Fecha y hora"; desactivar "Establecer la hora automáticamente" y usar "Cambiar" para poner, por ejemplo, las 23:58. Al terminar, volver a activar la hora automática.
  - Cambiar la hora del sistema afecta a todos los programas de la computadora (por ejemplo, el correo o los recordatorios). Hacerlo solo durante la prueba.
  - Alternativa no verificada: cambiar la zona horaria en Sensors con la página abierta, a una zona donde falte un minuto para la medianoche. No está comprobado que el cambio se aplique a una página ya abierta; si no funciona, queda el reloj del sistema.

### Prueba 7b - Agua: cambiar la meta después de medianoche

- **Preparación:** igual que la prueba 7.
- **Pasos:**
  1. Antes de la medianoche, tocar "+250 ml".
  2. Sin recargar, esperar a que pasen las 00:00.
  3. En "Meta diaria", escribir 2500 y salir del campo (tocar fuera de él o apretar Tab), para que la app tome el cambio.
  4. Mirar el número grande del total en pantalla.
  5. En la consola, pegar el mismo código de la prueba 7.
- **Qué mirar:** el total en pantalla y el registro de cada día.
- **Resultado esperado:** el día anterior tiene 250 ml; el día nuevo tiene 0 ml o no existe (nunca 250); la pantalla muestra 0.
- **Límites a mano:** los mismos que la prueba 7. Además, la app guarda la meta cuando el campo "termina de cambiar"; si no salís del campo, puede que todavía no la haya tomado.

### Prueba 7c - Agua: volver a la pestaña después de medianoche

- **Preparación:** igual que la prueba 7.
- **Pasos:**
  1. Antes de la medianoche, tocar "+250 ml" y comprobar que la pantalla muestra 250.
  2. Cambiar a otra pestaña del navegador (o minimizar la ventana) y dejarla así hasta que pasen las 00:00.
  3. Volver a la pestaña de Remanso. No tocar nada.
- **Qué mirar:** el número grande del total.
- **Resultado esperado:** sin tocar nada más, la pantalla muestra 0.
- **Límites a mano:** los mismos que la prueba 7. A diferencia de la prueba automática, que simula la vuelta a la pestaña, acá el cambio de pestaña es real, así que esta versión manual cubre algo que la automática no. Pero a mano no se puede separar esta prueba de la 7d: la app también revisa la fecha una vez por minuto, y los navegadores suelen seguir ejecutando, más espaciadas, las tareas programadas de las pestañas en segundo plano. Si la pantalla muestra 0, puede haberlo logrado cualquiera de las dos revisiones; la prueba automática sí las separa.

### Prueba 7d - Agua: pestaña a la vista, sin tocar nada, al pasar la medianoche

- **Preparación:** igual que la prueba 7, con F12 abierto en Console.
- **Pasos:**
  1. Antes de la medianoche, tocar "+250 ml" y comprobar que la pantalla muestra 250.
  2. Dejar la pestaña a la vista, sin tocar nada y sin cambiar de pestaña, hasta que pasen al menos 2 minutos después de las 00:00.
  3. Mirar el número grande del total.
  4. En la consola, pegar el código de la prueba 7 y buscar el registro del día anterior.
- **Qué mirar:** el total en pantalla y el registro guardado del día anterior.
- **Resultado esperado:** la pantalla muestra 0 y el registro del día anterior sigue con 250 ml.
- **Límites a mano:** los mismos que la prueba 7 (medianoche real o reloj del sistema). La app revisa la fecha una vez por minuto, así que el cambio puede tardar hasta un minuto después de las 00:00: no concluir antes. Si se cambia el reloj del sistema con la página abierta, la próxima revisión por minuto usa la hora nueva.

### Prueba 8 - Hábitos: marcar hoy y conservar

- **Preparación:** abrir `http://localhost:4173/habit-tracker.html`.
- **Pasos:**
  1. Escribir "Meditar 10 minutos" en el campo del nuevo hábito y tocar "+ Añadir".
  2. Tocar el círculo de hoy del hábito nuevo.
  3. Mirar la racha.
  4. Recargar la página.
- **Qué mirar:** la racha y el círculo de hoy, antes y después de recargar.
- **Resultado esperado:** la racha muestra 1; después de recargar, el día de hoy sigue marcado.
- **Límites a mano:** ninguno importante.

### Prueba 9 - Hábitos: dato guardado dañado

- **Preparación:** abrir `http://localhost:4173/habit-tracker.html` con F12 abierto en Console.
- **Pasos:**
  1. Pegar en la consola:

```js
localStorage.setItem('vitalis_habits', '{roto')
```

  2. Recargar la página.
  3. Escribir "Meditar 10 minutos" y tocar "+ Añadir".
  4. Tocar el círculo de hoy del hábito nuevo.
- **Qué hace el código:** guarda el texto `{roto` bajo la clave de los hábitos. Ese texto no es JSON válido (JSON es el formato en que la app guarda sus datos), así que simula un dato dañado.
- **Qué mirar:** si la página carga, si el hábito aparece en la lista, si existe el círculo de hoy (la fila de días de la semana) y si se marca, y la racha.
- **Resultado esperado:** el hábito aparece en "Mis hábitos"; el círculo de hoy queda marcado; la racha muestra 1.
- **Límites a mano:** la prueba automática deja el dato dañado antes de que cargue la página; a mano se deja con la página abierta y después se recarga, que para la app es lo mismo. Si el hábito aparece pero no hay fila de días para marcar, eso es justamente el defecto que esta prueba busca, no un error al hacerla. Al terminar, limpiar el navegador.

### Prueba 9b - Hábitos: dato guardado que se puede leer pero no es una lista

- **Preparación:** abrir `http://localhost:4173/habit-tracker.html` con F12 abierto en Console. Navegador limpio para cada caso.
- **Pasos (repetir para cada uno de los cuatro valores):**
  1. Pegar en la consola **una** de estas líneas, la del caso que se va a probar:

```js
localStorage.setItem('vitalis_habits', '{}')
localStorage.setItem('vitalis_habits', 'null')
localStorage.setItem('vitalis_habits', '"texto"')
localStorage.setItem('vitalis_habits', '42')
```

  2. Recargar la página.
  3. Escribir "Meditar 10 minutos" y tocar "+ Añadir".
  4. Tocar el círculo de hoy del hábito nuevo.
  5. Limpiar el navegador antes de probar el valor siguiente.
- **Qué hace el código, parte por parte:**
  - `localStorage.setItem(clave, valor)` guarda un texto en el almacenamiento local bajo esa clave. La clave es `'vitalis_habits'`, la de los hábitos.
  - Las comillas simples de afuera (`'...'`) marcan dónde empieza y termina el texto que se guarda. Lo de adentro es lo que queda guardado.
  - `'{}'` guarda un objeto vacío: algo que la app puede leer, pero no es una lista.
  - `'null'` guarda la palabra que en JSON significa "nada".
  - `'"texto"'` guarda un texto. Las comillas dobles de adentro son parte de lo guardado: en JSON, un texto va entre comillas dobles. Sin ellas, `texto` solo no sería JSON válido y se estaría probando el caso de la prueba 9, no este.
  - `'42'` guarda un número.
  - Los cuatro son JSON válido: la app los lee sin error. Eso es lo que distingue esta prueba de la 9, donde el dato no se podía leer.
- **Qué mirar:** si se puede escribir en el campo, si el hábito aparece en la lista, si se puede marcar hoy y la racha.
- **Resultado esperado:** en los cuatro casos, el hábito aparece en "Mis hábitos", el círculo de hoy queda marcado y la racha muestra 1.
- **Límites a mano:** hay que pegar **una sola** línea por vez y limpiar entre caso y caso: si se pegan las cuatro seguidas, solo queda guardada la última. Las comillas hay que copiarlas tal cual; con `"texto"` es fácil perder las dobles. Si con `"texto"` el campo para escribir aparece desactivado, o con los otros valores el hábito no aparece, eso es justamente el defecto que esta prueba busca, no un error al hacerla.

### Prueba 10 - Sin conexión después de la primera visita

- **Preparación:** navegador limpio, F12 abierto.
- **Pasos:**
  1. Abrir `http://localhost:4173/` con conexión.
  2. En Application, Service workers, esperar a que figure un service worker activo.
  3. Recargar la página una vez (un service worker recién instalado controla la página recién en la carga siguiente).
  4. En Network, elegir "Offline" en el menú de velocidad.
  5. Abrir `http://localhost:4173/burnout-test.html`.
  6. Tocar "Comenzar test".
- **Qué mirar:** si se ve el título y si el botón lleva a la pregunta 1.
- **Resultado esperado:** se ve el título "Test de Burnout" y el botón para comenzar funciona (lleva a la pregunta 1).
- **Límites a mano:**
  - El modo "Offline" de Network vale solo mientras las herramientas estén abiertas. Al terminar, volver a "No throttling".
  - Detener el servidor (Ctrl + C) no simula lo mismo: cortaría solo la app local, mientras los servicios externos siguen respondiendo. Usar el modo "Offline" del navegador.
  - El navegador guarda por su cuenta copias de archivos descargados. Puede funcionar sin conexión gracias a esas copias y no al service worker; la prueba no distingue entre las dos (está anotado en el informe de resultados).

### Prueba 11 - Privacidad: lo escrito no sale del dispositivo

- **Preparación:** abrir F12 en Network, marcar "Preserve log", y después abrir `http://localhost:4173/gut-diary.html`.
- **Pasos:**
  1. Escribir `prueba-privacidad-7391` en "Otros alimentos".
  2. Tocar "Guardar entrada del día".
  3. Recargar la página.
  4. Con el foco en el panel Network, apretar `Ctrl + F` y buscar `prueba-privacidad-7391`.
- **Qué mirar:** si la búsqueda encuentra el texto en alguna solicitud.
- **Resultado esperado:** ninguna solicitud de red contiene ese texto, ni en la dirección ni en el contenido enviado.
- **Límites a mano:** la búsqueda del panel Network recorre las solicitudes que quedaron registradas; por eso hay que marcar "Preserve log" antes de abrir la página. El texto es inventado y único a propósito: si aparece, salió de lo que se escribió.

### Prueba 12 - Privacidad: sin cookies propias y solo terceros declarados

- **Preparación:** abrir F12 en Network, marcar "Preserve log". Si no se ve la columna "Domain" ("Dominio"), hacer clic derecho sobre los títulos de las columnas y activarla.
- **Pasos:**
  1. Recorrer estas páginas, bajando cada una hasta el final, de a poco: `/`, `/burnout-test.html`, `/sleep-calculator.html`, `/breathing-tool.html`, `/gut-diary.html`, `/affirmations.html`, `/habit-tracker.html`, `/water-tracker.html`, `/faq.html`, `/privacidad.html`, `/terminos.html`, `/en/affirmations.html`, `/pt/affirmations.html`, `/en/water-tracker.html`, `/pt/water-tracker.html`.
  2. En Network, ordenar por "Domain" y anotar cada dominio distinto de `localhost`.
  3. En Application, Cookies, `http://localhost:4173`, mirar si hay cookies.
- **Qué mirar:** la lista de dominios externos y la tabla de cookies.
- **Resultado esperado:** cero cookies del dominio de la app. Las únicas direcciones externas son `cdn.jsdelivr.net`, `fonts.googleapis.com` y `fonts.gstatic.com`.
- **Límites a mano:** algunos contenidos incrustados solo se cargan cuando aparecen en pantalla, así que hay que bajar hasta el final de cada página. Las extensiones del navegador también pueden hacer solicitudes: por eso conviene la ventana de incógnito, donde normalmente están desactivadas.

### Prueba 13 - Idiomas (13a, 13b, 13c)

- **Preparación:** navegador limpio, F12 abierto en Application, Local Storage.
- **Pasos:**
  1. **13a:** abrir `/en/affirmations.html` y `/pt/affirmations.html` y mirar el título principal.
  2. **13b:** en `/en/affirmations.html`, tocar el botón de guardar en favoritos (el del corazón, "Save"). Anotar el texto de la afirmación. Recargar y comprobar que sigue en la lista de favoritas. Abrir `/affirmations.html` (español) y comprobar que esa afirmación no aparece y que el contador de favoritas dice 0.
  3. **13c:** abrir `/en/water-tracker.html`, tocar "+250 ml"; abrir `/pt/water-tracker.html`, tocar "+250 ml". Mirar en Local Storage qué claves aparecieron.
- **Qué mirar:** títulos, favoritas y claves del almacenamiento.
- **Resultado esperado:** "Affirmation Generator" en inglés y "Gerador de Afirmações" en portugués; el favorito en inglés se conserva y no aparece en español (la clave `vitalis_affirm_favorites` no existe); el agua en inglés se guarda en `calmkit_en_water_entries` y en portugués en `calmkit_pt_water_entries`, y la clave del español (`vitalis_water_entries`) no existe.
- **Límites a mano:** ninguno importante. En 13b, esperar a que la página en español termine de cargar antes de concluir que la lista está vacía.

### Prueba 14 - Diario: si no se puede guardar, la app avisa y no borra lo escrito

- **Preparación:** abrir `http://localhost:4173/gut-diary.html` con F12 abierto en Console.
- **Pasos:**
  1. Pegar en la consola, tal cual, esta línea:

```js
Storage.prototype.setItem = function () { throw new DOMException('Almacenamiento lleno (simulado)', 'QuotaExceededError'); };
```

  2. Elegir "Queso" y escribir "Mango" en "Otros alimentos".
  3. Tocar "Guardar entrada del día".
  4. Mirar la pantalla durante unos segundos.
  5. Ir a la pestaña "Historial".
- **Qué hace el código, parte por parte:**
  - `Storage.prototype.setItem` es la función que usa toda página para guardar en el almacenamiento local.
  - `= function () { ... }` la reemplaza, solo en esta pestaña, por una función nueva.
  - `throw new DOMException(...)` hace que esa función nueva siempre falle, con el mismo tipo de error (`QuotaExceededError`) que da el navegador cuando el espacio se acabó. El texto 'Almacenamiento lleno (simulado)' es solo una descripción.
  - El reemplazo vive en la memoria de la pestaña: **al recargar la página, todo vuelve a la normalidad.** No toca nada guardado.
- **Qué mirar:** el mensaje que aparece, el formulario y el historial.
- **Resultado esperado:** no aparece "Entrada guardada correctamente para hoy."; aparece el aviso "No se pudo guardar: el almacenamiento de tu navegador está lleno o bloqueado. Tu entrada sigue en el formulario."; "Queso" sigue marcado y "Mango" sigue escrito; el historial dice "Aún no has registrado ninguna entrada." y no hay tarjeta con "Queso".
- **Límites a mano:**
  - La línea hay que darla **tal cual**; un error de tipeo hace que no tenga efecto o que la consola muestre un error.
  - El mensaje de éxito, cuando aparece, se esconde solo a los 4 segundos. Hay que mirar la pantalla apenas se toca "Guardar"; si se mira tarde, se puede creer que no apareció.
  - Si se recarga después de pegar la línea, hay que volver a pegarla.

---

### Pruebas 14b y 14c - Diario: borrar con el almacenamiento bloqueado

- **Preparación:** abrir `http://localhost:4173/gut-diary.html` con F12 abierto en Console. Navegador limpio.
- **Pasos para 14b (un registro):**
  1. Elegir "Queso" y tocar "Guardar entrada del día". Esperar el mensaje de éxito.
  2. Ir a "Historial" y comprobar que está la tarjeta de "Queso".
  3. Pegar en la consola, tal cual, este bloque:

```js
Storage.prototype.setItem = function () { throw new DOMException('Almacenamiento bloqueado (simulado)', 'SecurityError'); };
Storage.prototype.removeItem = function () { throw new DOMException('Almacenamiento bloqueado (simulado)', 'SecurityError'); };
```

  4. Tocar el botón de eliminar de la tarjeta de "Queso".
  5. Mirar el aviso y el historial.
  6. Recargar la página (F5), ir a "Historial" y mirar de nuevo.
- **Pasos para 14c (borrar todo):** con el navegador limpio, guardar dos registros ("Queso" y después "Pan"), ir a "Historial", pegar el mismo bloque, tocar "Borrar todo", aceptar la confirmación, mirar, recargar y volver a mirar.
- **Qué hace el código, parte por parte:**
  - `Storage.prototype.setItem` es la función que usa la página para **guardar** en el almacenamiento local; `Storage.prototype.removeItem`, la que usa para **quitar** una clave.
  - `= function () { ... }` reemplaza cada una, solo en esta pestaña, por una función nueva.
  - `throw new DOMException(..., 'SecurityError')` hace que esa función nueva siempre falle, con el tipo de error que da el navegador cuando el almacenamiento está bloqueado. El texto 'Almacenamiento bloqueado (simulado)' es solo una descripción.
  - Se bloquean las dos porque borrar un registro vuelve a guardar la lista sin él (usa guardar) y "Borrar todo" quita la clave entera (usa quitar).
  - El reemplazo vive en la memoria de la pestaña: **al recargar, todo vuelve a la normalidad** y la página muestra lo que de verdad quedó guardado.
- **Resultado esperado:**
  - **14b:** el registro sigue visible; aparece el aviso "No se pudo borrar: el almacenamiento de tu navegador está bloqueado. El registro sigue guardado."; después de recargar, el registro sigue.
  - **14c:** los dos registros siguen visibles; aparece el aviso "No se pudo borrar: el almacenamiento de tu navegador está bloqueado. Tus registros siguen guardados."; después de recargar siguen los dos.
- **Límites a mano:** el bloque se pega **después** de guardar los registros: si se pega antes, no se puede guardar nada y la prueba no tiene qué borrar. Hay que darlo tal cual; un error de tipeo hace que no tenga efecto. Si se recarga antes de tocar el borrado, hay que volver a pegarlo.

### Prueba 14d - Diario: un borrado que funciona oculta el aviso

- **Preparación:** abrir `http://localhost:4173/gut-diary.html` con F12 abierto en Console. Navegador limpio.
- **Pasos:**
  1. Elegir "Queso" y tocar "Guardar entrada del día". Esperar el mensaje de éxito.
  2. Ir a "Historial" y comprobar que está la tarjeta de "Queso".
  3. Pegar en la consola esta línea, que guarda las funciones originales del almacenamiento:

```js
window.setItemOriginal = Storage.prototype.setItem; window.removeItemOriginal = Storage.prototype.removeItem;
```

  4. Pegar el bloque que bloquea el almacenamiento (el mismo de las pruebas 14b y 14c).
  5. Tocar el botón de eliminar de la tarjeta de "Queso". Comprobar que aparece el aviso "No se pudo borrar..." y que la tarjeta sigue.
  6. Pegar esta línea, que devuelve las funciones originales:

```js
Storage.prototype.setItem = window.setItemOriginal; Storage.prototype.removeItem = window.removeItemOriginal;
```

  7. Tocar otra vez el botón de eliminar de la misma tarjeta.
  8. Mirar el historial y el aviso.
  9. Recargar la página (F5), ir a "Historial" y mirar de nuevo.
- **Qué hace el código, parte por parte:**
  - `window` es el objeto que reúne todo lo de la pestaña. `window.setItemOriginal = Storage.prototype.setItem` guarda una copia de la función de guardar con un nombre propio; lo mismo con la de quitar. Hay que hacerlo **antes** de bloquear: después, las funciones ya serían las que fallan.
  - `Storage.prototype.setItem = window.setItemOriginal` pone de vuelta la función original; lo mismo con la de quitar. Desde ahí, el almacenamiento vuelve a funcionar sin recargar.
- **Qué mirar:** después del segundo intento, si la tarjeta desapareció y si el aviso se fue; después de recargar, si la tarjeta volvió.
- **Resultado esperado:** el registro desaparece del historial; el aviso ya no está visible; al recargar, el registro no vuelve.
- **Límites a mano:** no hay que recargar entre el paso 5 y el 7. Recargar devolvería el almacenamiento, pero también borraría el aviso, y ya no se sabría si lo ocultó la app. El orden de las líneas importa: si se pega el bloqueo antes de guardar las originales, ya no hay cómo devolverlas sin recargar, y hay que empezar de nuevo.

### Prueba 15 - Ninguna herramienta muestra errores en la consola

- **Preparación:** navegador limpio, F12 abierto en Console. Conviene que en el filtro de niveles de la consola estén visibles los errores (suele estar activado por defecto) y, si se quiere, marcar "Preserve log" en la consola para que no se borre al cambiar de página.
- **Pasos:** abrir cada página y usarla como una persona, mirando la consola después de cada una:
  1. Inicio (`/index.html`): solo abrirla.
  2. Burnout (`/burnout-test.html`): con el navegador limpio (es importante que sea la primera vez), comenzar y responder las 12 preguntas con el botón 2 ("A veces") hasta ver el resultado, 24 de 60.
  3. Sueño (`/sleep-calculator.html`): pestaña "Quiero despertar a las", 07:00, calcular.
  4. Respiración (`/breathing-tool.html`): iniciar el ejercicio, dejarlo correr unos segundos y pausarlo.
  5. Diario (`/gut-diary.html`): elegir "Queso", guardar, ir a "Historial".
  6. Afirmaciones: abrir `/affirmations.html`, `/en/affirmations.html` y `/pt/affirmations.html`.
  7. Hábitos (`/habit-tracker.html`): agregar "Meditar 10 minutos" y marcar el círculo de hoy.
  8. Agua: en `/water-tracker.html`, `/en/water-tracker.html` y `/pt/water-tracker.html`, tocar "+250 ml".
- **Qué mirar:** mensajes en rojo en la consola. La prueba automática cuenta dos tipos: los mensajes de error que la página escribe en la consola y los errores de programa sin atrapar (que en la consola suelen aparecer en rojo con la palabra "Uncaught").
- **Resultado esperado:** ningún error en ninguna página.
- **Límites a mano:**
  - Las extensiones del navegador pueden escribir sus propios errores en la consola. Por eso conviene la ventana de incógnito, donde normalmente están desactivadas.
  - Un error de un recurso que no se pudo descargar puede venir de la conexión o de un servicio externo, no de la app: comprobar la conexión y repetir antes de concluir.
  - La prueba automática empieza a anotar antes de que la página cargue. A mano, la consola tiene que estar abierta antes de abrir cada página para ver los errores de la carga.

## 5. Si el resultado a mano no coincide con el esperado

1. Repetir la prueba con el navegador limpio. Un dato viejo cambia resultados.
2. Revisar los límites de esa prueba en esta guía (velocidad de la mano, hora real, modo sin conexión).
3. Comparar con la prueba automática del mismo número, desde `remanso-tests`: `npx.cmd playwright test -g "Prueba 7 "` (reemplazar 7 por el número; el espacio final evita que, por ejemplo, "Prueba 1" traiga también la 13 y la 14). Para las que tienen letra, usar el número con la letra, por ejemplo `-g "Prueba 2a"`. Si la suite completa está corriendo en el puerto 4173, anteponer otro puerto: `$env:PORT = "4180"; npx.cmd playwright test -g "Prueba 7 "; Remove-Item Env:PORT`. Si la automática pasa y la manual no, lo más probable es una diferencia en cómo se hizo a mano.
4. Si las dos fallan igual, anotar qué se esperaba, qué apareció, y guardar una captura. Ese es el punto de partida para decidir si falla la app.
