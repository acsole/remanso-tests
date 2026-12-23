# Tarea #1 - Registro de cambios

Todo cambio a la app o a una prueba queda anotado acá, con su motivo. Ninguna prueba se cambió para pasar por alto una condición de error, y ningún resultado esperado del plan se modificó.

## Cambios a la app real (`remanso-app`)

### 2026-12-22, cuarta tanda (bloque D)

- `habit-tracker.html`: si el dato guardado se puede leer pero no es una lista (por ejemplo `{}`, `null`, un texto o un número), la app arranca con la lista vacía (`Array.isArray`, una línea en `init`). Antes, según el valor, el hábito no aparecía o, con un texto de 5 letras, la app lo tomaba como 5 hábitos, el máximo, y desactivaba el campo para escribir. Prueba 9b: los cuatro casos fallaron sin arreglo y pasan con él.
- `sleep-calculator.html`: **por decisión de Andrés**, se quitó la referencia a la National Sleep Foundation (una verificación de fuentes mostró que la atribución no se sostenía) y se agregó un aviso destacado: "esta herramienta en ningún momento, de ninguna manera y bajo ningún concepto sustituye la revisión ni la atención médica". No cambia ningún comportamiento; las pruebas de sueño y de consola siguen en verde.
- `sw.js`: caché de `remanso-v9` a `remanso-v10`.

### 2026-12-22, tercera tanda (bloque C)

- `habit-tracker.html`: la lectura del dato guardado va dentro de `try`/`catch` y arranca con lista vacía si está dañado, como las demás herramientas. Antes, con un dato dañado, `JSON.parse` cortaba el inicio de la app antes de armar la fila de días de la semana: se podía agregar un hábito pero no marcarlo (prueba 9 ampliada, cambio C-09).

### 2026-12-22, segunda tanda (bloque A), con las recomendaciones aprobadas por Andrés

- `burnout-test.html`: el avance automático guarda su temporizador, y "Anterior" y "Siguiente" lo cancelan (pruebas 2c y 2d). La comparación con el test anterior lee el puntaje solo si existe, lo que elimina el error de consola de la primera vez (prueba 15: antes del arreglo falló solo en la página del burnout, con el error "Cannot read properties of null (reading 'score')" dos veces; las demás páginas no tuvieron errores ni antes del arreglo).
- `gut-diary.html`: borrar un registro y "Borrar todo" intentan primero la operación en el almacenamiento; solo si funciona se actualiza la pantalla. Si falla, aviso con `role="alert"`: "No se pudo borrar: el almacenamiento de tu navegador está bloqueado. El registro sigue guardado." / "... Tus registros siguen guardados." (pruebas 14b y 14c).
- `assets/water-tracker/water-tracker.js`: revisión de la fecha una vez por minuto con `_syncDay`, sin guardar nada (prueba 7d).
- `sw.js`: caché de `remanso-v7` a `remanso-v8`.

Cada prueba nueva falló contra la app sin arreglar, por la razón que busca, antes de aplicar el arreglo. Respaldo de la app previo a esta tanda guardado fuera del repositorio.

### 2026-12-22, por decisión de Andrés

- `index.html`: se quitó por completo la sección "Meditaciones guiadas" con el reproductor de Insight Timer. Motivo: decisión de producto de Andrés; además contactaba servicios externos no declarados en la política de privacidad (prueba 12).
- `burnout-test.html`: bandera `advancing` que ignora toques extra mientras la pantalla avanza a la pregunta siguiente. Pruebas 2a y 2b. Diff en "Arreglos propuestos".
- `sleep-calculator.html`: acostarse = despertar - 90 min por ciclo - 15 min, una sola vez. Pruebas 3 y 4. Diff en "Arreglos propuestos".
- `gut-diary.html`: fecha local (prueba 6a) y guardado honesto (prueba 14): intenta guardar primero; si el almacenamiento falla, no agrega el registro, no limpia el formulario, no muestra el éxito y muestra un aviso con `role="alert"`: "No se pudo guardar: el almacenamiento de tu navegador está lleno o bloqueado. Tu entrada sigue en el formulario." Texto aprobado por Andrés.
- `assets/water-tracker/water-tracker.js`: fecha local (6b) y arreglo revisado de medianoche (`dayKey` y `_syncDay` al comienzo de sumar, cambiar la meta y deshacer; pruebas 7 y 7b), más revisión de la fecha cuando la pestaña vuelve a estar visible (prueba 7c). Diff en "Revisión del arreglo de medianoche", más el escuchador de `visibilitychange` en `init`.
- `sw.js`: caché de `remanso-v6` a `remanso-v7`, para que quien ya usó la app reciba los archivos nuevos.

Respaldo previo a los arreglos: copia completa de la app, con su historia de git y los cambios sin commit, guardada fuera del repositorio antes de empezar.

### 2026-12-21

Ninguno: la puerta de versión estaba cerrada (sin remoto para comparar). Los arreglos se probaron solo en copias temporales.

## Arreglos propuestos (aplicados solo en una copia temporal)

Se aplicaron en una copia de la app en la carpeta temporal de la sesión, no en `remanso-app`. Con esa copia, las pruebas 2, 3, 4, 6 y 7 pasan sin tocar las pruebas (ver el informe). Cuando la puerta de versión se abra, este es el cambio a aplicar:

| Archivo | Qué cambia | Por qué | Prueba que lo demuestra |
|---|---|---|---|
| `burnout-test.html` | Bandera `advancing`: mientras la pantalla avanza, se ignoran toques extra | Un doble toque saltaba preguntas y bajaba el puntaje | 2a y 2b |
| `sleep-calculator.html` | `wake - 90*i - 15` en lugar de `wake - 105*i` | El cálculo sumaba 15 minutos por ciclo en vez de una sola vez | 3 y 4 |
| `gut-diary.html` | Fecha local (año, mes, día) en lugar de la fecha de Greenwich | Desde las 21:00 de Uruguay el registro quedaba en el día siguiente | 6a |
| `assets/water-tracker/water-tracker.js` | Fecha local, y al sumar, si cambió el día, el total del día nuevo empieza en 0 | Fecha corrida y total arrastrado al día nuevo | 6b y 7 |
| `sw.js` | Caché `remanso-v6` pasa a `remanso-v7` (se conserva el BOM) | Los cuatro archivos de arriba están en la caché del service worker; sin subir la versión, quien ya instaló la app seguiría viendo la versión vieja | ninguna en particular |

No se proponen arreglos para las pruebas 9 y 10: pasaron contra la app original, contra lo que se sospechaba en el reconocimiento.

Diff (formato unificado: `-` línea que sale, `+` línea que entra):

```diff
--- a/burnout-test.html
+++ b/burnout-test.html
@@ -743,6 +743,7 @@
       lastResult:     null,
       previousResult: null,
       resultDate:     '',
+      advancing:      false,
 
       questions: [
         'Me siento emocionalmente agotado/a por mi trabajo.',
@@ -802,9 +803,12 @@
       },
 
       selectAnswer(value) {
+        if (this.advancing) return; // ignora toques extra mientras la pantalla avanza
         this.answers[this.currentQ] = value;
+        this.advancing = true;
         // Auto-advance after short delay
         setTimeout(() => {
+          this.advancing = false;
           if (this.currentQ < 11) {
             this.currentQ++;
           } else {
--- a/sleep-calculator.html
+++ b/sleep-calculator.html
@@ -686,7 +686,7 @@
           const wakeMin  = h * 60 + m;
 
           for (let i = 6; i >= 1; i--) {
-            const bedMin  = ((wakeMin - 105 * i) % 1440 + 1440) % 1440;
+            const bedMin  = ((wakeMin - 90 * i - 15) % 1440 + 1440) % 1440;
             res.push(this._buildResult(bedMin, i));
           }
         } else {
--- a/gut-diary.html
+++ b/gut-diary.html
@@ -862,7 +862,8 @@
       },
 
       get todayKey() {
-        return new Date().toISOString().split('T')[0];
+        const d = new Date();
+        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
       },
 
       get canSave() {
--- a/assets/water-tracker/water-tracker.js
+++ b/assets/water-tracker/water-tracker.js
@@ -29,6 +29,7 @@
     customAmount: null,
     sessionLog: [],
     entries: [],
+    dayKey: '',
 
     get amountDisplay() {
       return this.units[this.unit].fromMl(this.amountMl);
@@ -40,7 +41,8 @@
     },
 
     get todayKey() {
-      return new Date().toISOString().split('T')[0];
+      const d = new Date();
+      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
     },
 
     get last7() {
@@ -73,7 +75,8 @@
         this.entries = JSON.parse(localStorage.getItem(S.storageEntriesKey) || '[]');
       } catch { this.entries = []; }
 
-      const today = this.entries.find(e => e.date === this.todayKey);
+      this.dayKey = this.todayKey;
+      const today = this.entries.find(e => e.date === this.dayKey);
       this.amountMl = today ? today.amountMl : 0;
 
       this.goalInput = this.units[this.unit].fromMl(this.goalMl);
@@ -104,6 +107,11 @@
     },
 
     addMl(ml) {
+      // Si cambio el dia con la app abierta, el total del dia nuevo empieza en 0.
+      if (this.dayKey !== this.todayKey) {
+        this.dayKey = this.todayKey;
+        this.amountMl = 0;
+      }
       this.amountMl += ml;
       this.sessionLog.push(ml);
       this.saveToday();
--- a/sw.js
+++ b/sw.js
@@ -1,4 +1,4 @@
-const CACHE = 'remanso-v6';
+const CACHE = 'remanso-v7';
 
 const STATIC = [
   '/',
```

## Cambios a las pruebas

### C-01 - Prueba 1 (burnout, límites): localizador del nivel

- **Qué pasó:** en la primera corrida, 3 casos fallaron con "strict mode violation": el texto "Riesgo bajo" o "Riesgo severo" aparecía dos veces en la página, una en el resultado visible y otra en un bloque oculto ("Última vez: ...") que la app actualiza al terminar.
- **Diagnóstico:** falla de la prueba, no de la app. El resultado visible era el correcto (se ve en la captura y en el mensaje de error).
- **Cambio:** buscar solo el texto visible (`filter({ visible: true })`). El resultado esperado no cambió.

### C-02 - Pruebas 1 y 2b (burnout): sin reloj simulado

- **Qué pasó:** en la primera corrida, 5 casos fallaron con `clock.runFor: TypeError: Cannot read properties of null (reading 'score')`.
- **Diagnóstico:** es un error real de la app, pero no es el que estas pruebas verifican. Al terminar el test por primera vez (sin resultado anterior guardado), la línea del resultado que compara con la vez anterior intenta leer `previousResult.score` aunque `previousResult` está vacío. En un navegador normal ese error solo aparece en la consola y no afecta lo que ve la persona; con el reloj simulado, Playwright lo trae a la prueba y la corta antes de llegar a lo que se quería comprobar.
- **Cambio:** las pruebas 1 y 2b corren con el reloj real y esperan a que cambie la pregunta. La prueba 2a sigue con el reloj simulado (no llega al resultado, así que no la afecta). El error se informa aparte en el informe de resultados como hallazgo, sin arreglo autorizado. Los resultados esperados no cambiaron.

### C-03 - Pruebas 10 y 12: no esperar el evento "load" del inicio

- **Qué pasó:** en la primera corrida, las pruebas 10 y 12 se cortaron por tiempo (60 segundos) al abrir el inicio (`/`).
- **Diagnóstico:** con un script aparte se vio que el inicio no termina de cargar en 30 segundos: quedan abiertas solicitudes del reproductor de Insight Timer incrustado (entre ellas una a `cdn.growthbook.io`). La causa exacta no se verificó más allá de eso. No es lo que estas pruebas verifican; es parte del hallazgo de la prueba 12.
- **Cambio:** abrir las páginas con `waitUntil: 'domcontentloaded'` (esperar a que la página esté armada, sin esperar a que termine de cargar todo). En la prueba 12, además, se amplió el tiempo máximo a 180 segundos porque recorre 15 páginas. Los resultados esperados no cambiaron.

### C-04 - Verificación de almacenamiento lleno: mirar en el momento justo

- **Qué pasó:** la verificación pasaba aunque la app sí mostraba "Entrada guardada correctamente para hoy.". Se comprobó con un script aparte que el mensaje aparece.
- **Diagnóstico:** falla de la prueba (un falso negativo). `toBeHidden()` reintenta durante 5 segundos y la app esconde el mensaje sola a los 4, así que la comprobación terminaba pasando.
- **Cambio:** esperar a que la app procese el guardado, dar 1 segundo para la animación y mirar una sola vez con `isVisible()`. Con el cambio, la verificación detecta el defecto (rojo).

### C-05 - Prueba 13b: esperar a que la versión en español cargue sus favoritas

- **Qué pasó:** nada falló; se detectó al revisar el caso C-04 que la comprobación "no aparece en español" podía pasar antes de que la app cargara.
- **Cambio:** antes de comprobar, esperar a que el contador de favoritas muestre "0/∞". Refuerza la prueba; no la relaja.

### C-06 - Verificación de almacenamiento lleno pasa a ser la prueba 14 (2026-12-22)

- **Qué pasó:** Andrés aprobó el texto del aviso que ve la persona cuando el diario no puede guardar, así que la verificación (que solo se informaba) pasó a ser una prueba.
- **Cambio:** título nuevo y sin la etiqueta `@verificacion`. Se conserva la comprobación original (no aparece el mensaje de éxito). Se suman: aparece el aviso con el texto exacto y como alerta; "Queso" sigue marcado y "Mango" sigue escrito; el historial queda vacío.
- **Espera:** se quitó la espera "Queso deja de estar marcado", que era la señal de que la app había procesado el guardado. Con el comportamiento correcto el formulario no se limpia, así que esa señal ya no existe; queda la pausa de 1 segundo antes de mirar (ver C-04). Ningún resultado esperado cambió.
- **Comprobación:** contra la app sin arreglar falla porque aparece el mensaje de éxito; con el arreglo pasa.

### C-07 - Pruebas 7b y 7c: leer el total por su nombre accesible (2026-12-22)

- **Qué pasó:** la revisión de la documentación detectó que 7b y 7c leían el total de agua por la clase de diseño `.gauge-amount`, contra la regla de la suite de buscar por rol o texto visible.
- **Cambio:** se lee por el indicador con rol de imagen y nombre accesible "Consumiste X de Y ml", que es lo que anuncia un lector de pantalla. Refuerza la prueba; no cambia ningún resultado esperado.
- **Comprobación:** con la app arreglada, 7b y 7c pasan (3 de 3 seguidas). Contra una copia con solo el arreglo de fecha, las dos fallan; la 7c falla justamente en el localizador nuevo ("Consumiste 0 de" no aparece porque el indicador muestra 250).

### C-08 - Prueba 2b: una lectura que podía esperar para siempre (2026-12-22)

- **Qué pasó:** en la corrida repetida del bloque A, la 2b falló de vez en cuando (1 de 5 y 1 de 10 en corridas sueltas) por tiempo agotado. La captura del fallo mostraba el resultado correcto: 60 de 60 y "Riesgo severo".
- **Diagnóstico:** falla de la prueba, no de la app. En la última pregunta, la prueba comprobaba que el resultado todavía no era visible y en ese instante pedía el texto de la barra de progreso; si justo entonces la pantalla pasaba al resultado, la barra se ocultaba, `getByRole` ya no la encontraba y la lectura esperaba sin límite.
- **Cambio:** esa lectura espera como máximo 1 segundo; si falla, el bloque `toPass` reintenta y en el reintento el resultado ya es visible. Las comprobaciones finales (60 de 60, "Riesgo severo") no cambiaron.
- **Comprobación:** con la app arreglada, 15 de 15 seguidas en verde. Contra el respaldo sin el arreglo del doble toque, la prueba sigue fallando porque no aparece "Puntuación: 60 de 60".

### C-09 - Prueba 9 ampliada: el hábito agregado se puede marcar hoy (2026-12-22)

- **Qué pasó:** la prueba 9 pasaba desde el principio, pero solo verificaba que la página cargara y dejara agregar un hábito. La lectura del código sugería que, con el dato dañado, la fila de días no se armaba.
- **Cambio, aprobado por Andrés:** se sumó que el hábito agregado se pueda marcar hoy (casilla marcada, racha 1). Las comprobaciones anteriores se conservan.
- **Resultado:** contra la app sin arreglar falló, porque no existía la casilla de hoy; se confirmó en la página que `JSON.parse` cortaba el inicio y la semana quedaba vacía. Con el arreglo, la misma prueba pasa.
- **Lección:** una prueba verde puede estar mirando demasiado poco.

## Revisión del arreglo de medianoche (2026-12-22)

**Motivo:** al aislar la prueba 7 se encontró que el arreglo original reinicia el día solo en `addMl`. `updateGoal` y `undoLast` también guardan el día y seguían usando el total de ayer (detalle en el informe, "Prueba 7 aislada"). **Las pruebas no se tocaron.**

**Cambio propuesto:** reemplaza al bloque de `assets/water-tracker/water-tracker.js` de la sección anterior. Una sola función, `_syncDay`, detecta el cambio de día y pone el total en 0 y vacía la lista para deshacer. Se llama al comienzo de las tres acciones que guardan el día.

```diff
--- a/assets/water-tracker/water-tracker.js
+++ b/assets/water-tracker/water-tracker.js
@@ -29,6 +29,7 @@
     customAmount: null,
     sessionLog: [],
     entries: [],
+    dayKey: '',
 
     get amountDisplay() {
       return this.units[this.unit].fromMl(this.amountMl);
@@ -40,7 +41,8 @@
     },
 
     get todayKey() {
-      return new Date().toISOString().split('T')[0];
+      const d = new Date();
+      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
     },
 
     get last7() {
@@ -73,12 +75,22 @@
         this.entries = JSON.parse(localStorage.getItem(S.storageEntriesKey) || '[]');
       } catch { this.entries = []; }
 
-      const today = this.entries.find(e => e.date === this.todayKey);
+      this.dayKey = this.todayKey;
+      const today = this.entries.find(e => e.date === this.dayKey);
       this.amountMl = today ? today.amountMl : 0;
 
       this.goalInput = this.units[this.unit].fromMl(this.goalMl);
     },
 
+    // Si cambio el dia con la app abierta, el dia nuevo empieza de cero:
+    // total en 0 y sin deshacer pendientes del dia anterior.
+    _syncDay() {
+      if (this.dayKey === this.todayKey) return;
+      this.dayKey = this.todayKey;
+      this.amountMl = 0;
+      this.sessionLog = [];
+    },
+
     savePrefs() {
       try { localStorage.setItem(S.storagePrefsKey, JSON.stringify({ unit: this.unit, goalMl: this.goalMl })); } catch {}
     },
@@ -97,6 +109,7 @@
     },
 
     updateGoal() {
+      this._syncDay();
       if (!this.goalInput || this.goalInput <= 0) { this.goalInput = this.units[this.unit].fromMl(this.goalMl); return; }
       this.goalMl = this.units[this.unit].toMl(this.goalInput);
       this.savePrefs();
@@ -104,6 +117,7 @@
     },
 
     addMl(ml) {
+      this._syncDay();
       this.amountMl += ml;
       this.sessionLog.push(ml);
       this.saveToday();
@@ -117,6 +131,7 @@
     },
 
     undoLast() {
+      this._syncDay();
       if (this.sessionLog.length === 0) return;
       const last = this.sessionLog.pop();
       this.amountMl = Math.max(0, this.amountMl - last);
```

## Cambio a la configuración: puerto configurable (2026-12-22)

**Archivo:** `playwright.config.ts`. **Motivo:** en la sesión de arreglos trabajan varios agentes en paralelo y cada uno corre sus pruebas; con el puerto fijo en 4173, dos corridas simultáneas chocan. Ahora el puerto sale de la variable `PORT` (4173 si no existe), la misma que ya leía `tools/servir-app.mjs`. **Efecto en las pruebas:** ninguno; no cambia ningún resultado esperado.
