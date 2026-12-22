# Guía paso a paso: correr las pruebas contra Remanso en producción

Tarea #1 - Suite de pruebas de Remanso

## Para qué sirve esta corrida

"Producción" es la versión de Remanso que hoy usa la gente, publicada en `[BASE_URL]`. Esta corrida responde una sola pregunta: **qué errores de los que ya conocemos ven hoy las personas usuarias.**

**Sobre el marcador `[BASE_URL]`:** donde iría la dirección del sitio publicado, esta guía escribe `[BASE_URL]`. Es un marcador: la dirección real no se publica a propósito en este repositorio. Para usarla en tu computadora sin guardarla en el repositorio, reemplazá `[BASE_URL]` por la dirección solo en la terminal, por ejemplo `$env:BASE_URL = "<dirección>"`; dura lo que dura esa ventana.

Lo que esta corrida NO es:

- **No es el oráculo.** El oráculo (la referencia de lo que está bien) son los resultados esperados escritos en `PLAN_DE_PRUEBAS.md`. Si producción hace algo distinto a lo esperado, el defecto está en producción, no en el plan.
- **No es la versión de trabajo.** La versión válida para nuevo desarrollo es la copia local (decisión de Andrés del 2026-12-22). Producción es más vieja y le faltan páginas.

## Qué le hace la corrida al sitio

- Solo **abre páginas y las usa**, como una persona. No modifica el sitio ni lo que hay publicado.
- Cada prueba usa un **navegador nuevo y vacío**, que se borra al terminar. Los datos que escribe (un registro del diario, un hábito) quedan en ese navegador descartable, nunca en los dispositivos de nadie.
- Son unas 25 pruebas, de a una visita por vez. Para el sitio es un tráfico mínimo, comparable al de una persona que recorre la app con calma.

## Antes de empezar

1. Tener conexión a internet.
2. Haber hecho la instalación una vez (ver `README.md`, sección "Instalación"). Para comprobarlo, en PowerShell dentro de la carpeta `remanso-tests`:

```powershell
npx.cmd playwright --version
```

Si responde con un número de versión (por ejemplo `Version 1.66.1`), está listo.

Esta guía usa `npx.cmd` y `npm.cmd` en lugar de `npx` y `npm`. El motivo está explicado en detalle al final, en "Por qué `npx.cmd` y no `npx`".

## Paso 1. Anotar la predicción antes de correr

En testing se escribe qué se espera **antes** de mirar el resultado, para que el resultado no influya en la lectura. Esta es la predicción, armada leyendo el código publicado durante el reconocimiento. Las marcadas "a confirmar" no tienen base firme.

| Prueba | Predicción para producción | Por qué |
|---|---|---|
| 1 Burnout: límites de nivel | Verde | Los umbrales publicados son iguales a los de la copia local |
| 2a y 2b Burnout: doble toque | Rojo | El código publicado tiene el mismo error |
| 3 Sueño: despertar a las 07:00 | Rojo | El código publicado usa la misma regla equivocada |
| 4 Sueño: coherencia entre modos | Rojo | Depende de la prueba 3 |
| 5 Diario: conservar y borrar | Verde | Funciona igual que en la copia local |
| 6a Diario: fecha a las 21:30 | Rojo | El código publicado guarda la fecha en horario universal |
| 6b Agua: fecha a las 21:30 | Rojo, a confirmar | El código publicado tiene el mismo cálculo, pero la página de agua está armada distinto |
| 7 Agua: cambio de día con la app abierta | Rojo, a confirmar | Igual que 6b |
| 8 Hábitos: marcar y conservar | Verde, a confirmar | No se comparó el código de hábitos publicado |
| 9 Hábitos: dato guardado dañado | Verde, a confirmar | Igual que 8 |
| 10 Sin conexión | A confirmar | El service worker publicado es una versión anterior (`remanso-v4`) |
| 11 Privacidad: lo escrito no sale | Verde | Ninguna herramienta envía datos |
| 12 Privacidad: terceros declarados | Rojo | Producción todavía tiene el reproductor de Insight Timer, que contacta un servicio no declarado en la política |
| 13a Idiomas: afirmaciones en inglés y portugués | Verde | Esas páginas existen en producción |
| 13b Idiomas: favorito por idioma | Verde | Igual que 13a |
| 13c Idiomas: agua en cada idioma | No aplica | `/en/water-tracker.html` y `/pt/water-tracker.html` no existen en producción (responden "página no encontrada") |
| Verificación: almacenamiento lleno | Rojo, a confirmar | El diario publicado tiene el mismo mensaje de guardado |

## Paso 2. Preparar una carpeta para guardar los resultados

Cada corrida pisa el informe de la anterior. Para poder comparar después, los resultados de producción se guardan aparte, con la fecha:

```powershell
$fecha = Get-Date -Format yyyy-MM-dd
New-Item -ItemType Directory -Force "resultados\produccion-$fecha"
```

## Paso 3. Correr las pruebas contra producción

```powershell
$env:BASE_URL = "[BASE_URL]"; npx.cmd playwright test | Tee-Object "resultados\produccion-$fecha\terminal.txt"; Remove-Item Env:BASE_URL
```

Qué hace cada parte:

- `$env:BASE_URL = "..."` le dice a la suite que pruebe el sitio publicado. Con esa variable, la suite **no** arranca el servidor local.
- `npx.cmd playwright test` corre todas las pruebas.
- `Tee-Object ...` muestra el resultado en pantalla y al mismo tiempo lo guarda en `terminal.txt`.
- `Remove-Item Env:BASE_URL` borra la variable al terminar. Si se olvida, la próxima corrida "local" también iría contra producción sin avisar.

Tarda unos minutos. Cada línea con una tilde es una prueba que pasó; cada línea con una cruz es una que falló.

## Paso 4. Guardar el informe navegable

```powershell
Copy-Item playwright-report "resultados\produccion-$fecha\informe" -Recurse
Copy-Item test-results "resultados\produccion-$fecha\evidencia" -Recurse
```

- `informe` es el informe navegable: se abre con `npx.cmd playwright show-report "resultados\produccion-$fecha\informe"`.
- `evidencia` tiene las capturas de pantalla y las trazas de cada prueba que falló.

## Paso 5. Clasificar cada resultado

Comparar cada prueba con la predicción del paso 1. Cada una cae en una de estas cuatro categorías:

| Categoría | Cómo se reconoce | Qué significa |
|---|---|---|
| **Defecto en producción** | Rojo, y la traza muestra que la app hizo algo distinto al resultado esperado (por ejemplo, la lista de sueño dice 22:15 donde se esperaba 23:15) | Las personas usuarias ven ese error hoy |
| **No aplica** | Rojo porque la página no existe en producción (la captura muestra "página no encontrada") | La función todavía no se publicó. No es un defecto de producción |
| **Diferencia de versión** | Rojo porque la prueba no encuentra un botón o un texto que en producción tiene otro nombre o lugar | La prueba está escrita para la copia local. Hay que mirar la captura antes de concluir: no es un defecto ni un error de la prueba hasta confirmarlo |
| **Funciona en producción** | Verde | Producción hace lo esperado en ese punto |

Para mirar por qué falló una prueba:

```powershell
npx.cmd playwright show-report "resultados\produccion-$fecha\informe"
```

En el informe, hacer clic en la prueba roja: muestra el resultado esperado, lo que apareció, la captura y la traza (la grabación paso a paso, donde se puede ver cada clic).

**Regla de integridad:** si una prueba falla en producción, no se cambia la prueba. Se clasifica y se anota.

## Paso 6. Comparar con la copia local y sacar conclusiones

Correr la misma suite contra la copia local:

```powershell
npx.cmd playwright test
```

Con los dos resultados a la vista, las conclusiones posibles por prueba son:

- **Rojo en producción, verde en la copia local:** el arreglo existe y llega a las personas usuarias cuando se publique.
- **Rojo en los dos:** el defecto sigue sin arreglarse.
- **Verde en los dos:** comportamiento correcto y estable.
- **Verde en producción, rojo en la copia local:** atención, posible **regresión** (algo que funcionaba y se rompió en la versión nueva). Es el hallazgo más importante de la comparación.

Anotar las conclusiones en `INFORME_DE_RESULTADOS.md`, en una sección "Corrida contra producción" con la fecha, la tabla de categorías y las diferencias con la predicción. Una predicción que no se cumplió no es un problema: es información, y se anota tal cual.

## Si algo sale mal

| Síntoma | Causa probable | Qué hacer |
|---|---|---|
| Todas las pruebas fallan enseguida | Sin conexión a internet | Revisar la conexión y repetir el paso 3 |
| Mensaje "Executable doesn't exist" | Falta el navegador Chromium | `npx.cmd playwright install chromium` |
| La corrida arranca un servidor en `localhost:4173` | La variable `BASE_URL` no quedó puesta | Repetir el paso 3 completo, en una sola línea |
| Una prueba a veces pasa y a veces falla | Prueba inestable o red lenta | Repetirla sola con `npx.cmd playwright test -g "Prueba 10" --repeat-each=3` (con `BASE_URL` puesta) y anotarla como inestable. No se agregan esperas para taparlo |

## Nota sobre la carpeta `resultados`

La carpeta `resultados` queda solo en esta computadora. Antes de publicar el repositorio en GitHub hay que decidir si los resultados se suben (muestran defectos del sitio publicado) o se agregan a `.gitignore`. Esa decisión es de Andrés.

## Resumen de comandos

En PowerShell, en este orden y sin cerrar la ventana entre uno y otro:

```powershell
cd "<carpeta del repositorio remanso-tests>"
```

```powershell
$fecha = Get-Date -Format yyyy-MM-dd; New-Item -ItemType Directory -Force "resultados\produccion-$fecha"
```

```powershell
$env:BASE_URL = "[BASE_URL]"; npx.cmd playwright test | Tee-Object "resultados\produccion-$fecha\terminal.txt"; Remove-Item Env:BASE_URL
```

```powershell
Copy-Item playwright-report "resultados\produccion-$fecha\informe" -Recurse; Copy-Item test-results "resultados\produccion-$fecha\evidencia" -Recurse
```

```powershell
npx.cmd playwright show-report "resultados\produccion-$fecha\informe"
```

## Por qué `npx.cmd` y no `npx`

### Qué pasó

La primera vez, el comando de la corrida usaba `npx` y PowerShell respondió:

```
npx : No se puede cargar el archivo C:\Program Files\nodejs\npx.ps1 porque la ejecución de scripts está deshabilitada en este sistema.
    + CategoryInfo          : SecurityError
    + FullyQualifiedErrorId : UnauthorizedAccess
```

Con `npx.cmd` en su lugar, el mismo comando funcionó. La suite y Playwright no tenían nada que ver: el problema estaba en **cómo PowerShell arranca el programa**.

### Leer el error: tres pistas

1. **`SecurityError` y `UnauthorizedAccess`**: no es un error del programa ni de la prueba. Es PowerShell negándose a arrancar algo por una regla de seguridad.
2. **La ruta `npx.ps1`**: lo bloqueado no es "npx" en general, sino un archivo concreto con extensión `.ps1`, que es la extensión de los scripts de PowerShell.
3. **"la ejecución de scripts está deshabilitada"**: nombra la regla responsable, la **política de ejecución** (en inglés, *execution policy*).

### La regla: la política de ejecución

La política de ejecución es una protección de PowerShell que decide si puede correr **scripts** (archivos `.ps1`). En una instalación nueva de Windows suele estar en `Restricted`: no corre ningún script `.ps1`. Los **programas** (`.exe`) y los **archivos por lotes clásicos** (`.cmd`, `.bat`) quedan fuera de esa regla.

Para ver cómo está configurada:

```powershell
Get-ExecutionPolicy -List
```

En esta computadora (comprobado el 2026-12-22) la política del equipo (`LocalMachine`) es `Restricted`, y por eso la ventana de PowerShell de Andrés bloqueó el script. La política se puede fijar en varios niveles, uno por línea de esa lista, y puede cambiar de una ventana a otra. Eso explica algo que confunde: la ventana que usa Claude tiene el nivel `Process` (solo esa ventana) en `Bypass`, por eso el mismo `npx` funcionaba ahí y no en la de Andrés.

### Por qué PowerShell eligió el `.ps1`

Node.js instala cada herramienta en tres versiones, en la misma carpeta. Se ven con:

```powershell
Get-Command npx -All
```

| Versión | Tipo | Para qué terminal está pensada |
|---|---|---|
| `npx.ps1` | Script de PowerShell | PowerShell |
| `npx.cmd` | Archivo por lotes clásico | Símbolo del sistema (cmd) y PowerShell |
| `npx` (sin extensión) | Script de shell | Git Bash y otras terminales tipo Unix |

Las tres arrancan el mismo programa: Node.js con el código de npx. Cuando se escribe solo `npx`, PowerShell prefiere la versión `.ps1` porque es la suya. Pero esa es justamente la que la política bloquea.

### Qué cambia `npx.cmd`

Escribir `npx.cmd` le dice a PowerShell exactamente qué archivo usar y le saca la elección. El `.cmd` no es un script de PowerShell, así que la política no lo frena, y el programa que arranca es el mismo. El resultado es idéntico. La única diferencia está en **la puerta por la que se entra**.

Ventaja: no hace falta tocar ninguna configuración de seguridad del sistema.

### Las otras salidas, y por qué no se eligieron

- **Cambiar la política**, por ejemplo con `Set-ExecutionPolicy RemoteSigned -Scope CurrentUser`. Permitiría los scripts propios y los descargados que estén firmados. Funciona, pero relaja una protección de Windows para todo el usuario. Esa decisión es de la persona dueña de la computadora, no de una guía de pruebas.
- **Usar otra terminal**: el Símbolo del sistema (cmd) o Git Bash no tienen esta política. También funciona, pero obliga a cambiar de herramienta y la sintaxis de los comandos es otra (por ejemplo, las variables no se escriben `$env:BASE_URL`).

### Cuándo usar esta solución

Siempre que en PowerShell aparezca "la ejecución de scripts está deshabilitada" con una ruta a un archivo `.ps1` de una herramienta instalada con Node.js o npm: `npm`, `npx`, `yarn`, `pnpm`, `tsc` y similares. Se le agrega `.cmd` al nombre: `npm.cmd install`, `npx.cmd playwright test`.

No sirve cuando el `.ps1` es un script propio que se quiere correr a propósito (no hay un `.cmd` equivalente). En ese caso la decisión pasa por la política de ejecución.

### El razonamiento, para repetirlo en otros casos

1. **Leer el error entero**, no solo la primera línea. Buscar el tipo de error (acá `SecurityError`) y el archivo que nombra (acá `npx.ps1`).
2. **Separar el programa de la forma de arrancarlo.** El bloqueo era sobre el tipo de archivo, no sobre npx ni sobre Playwright.
3. **Ver qué alternativas existen** para lo mismo: `Get-Command <nombre> -All` muestra todas las versiones que PowerShell encuentra.
4. **Elegir la salida que no relaja la seguridad** y no cambia el resultado.
5. **Verificar**: correr de nuevo y confirmar que el resultado es el esperado, no solo que el error desapareció.
6. **Documentarlo** para la próxima vez, como esta sección.
