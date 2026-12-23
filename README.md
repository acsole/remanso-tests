# Pruebas automatizadas de Remanso

**La historia del proyecto, contada paso a paso:** https://acsole.github.io/remanso-historia/ (página bilingüe, con su fuente en el repositorio [remanso-historia](https://github.com/acsole/remanso-historia)).

Suite de pruebas para Remanso (publicada en `[BASE_URL]`), una app web de bienestar. Vive en un repositorio aparte de la app y la prueba **desde afuera**: abre un navegador, entra a la dirección web de la app y la usa como lo haría una persona. No importa ni modifica el código de la app.

**Sobre el marcador `[BASE_URL]`:** donde iría la dirección del sitio publicado de Remanso, este repositorio escribe `[BASE_URL]`. Es un marcador: la dirección real no se publica a propósito. Para usarla en tu computadora sin guardarla en el repositorio, definila solo en la terminal, por ejemplo `$env:BASE_URL = "<dirección>"`; dura lo que dura esa ventana.

Reparto de roles: Andrés Curcio decide qué se prueba y revisa cada prueba; el código lo escribe una IA bajo su dirección.

Las pruebas verifican que la app haga lo que dice. **No** validan afirmaciones de salud.

## Palabras que conviene conocer

- **Playwright:** la herramienta que maneja el navegador por nosotros. Abre páginas, toca botones, escribe y comprueba lo que aparece.
- **Prueba:** un recorrido corto con un resultado esperado. Si la app hace lo esperado, la prueba pasa (verde); si no, falla (rojo).
- **Localizador:** la forma en que una prueba encuentra un elemento de la página. Acá se busca por el texto visible o por el rol (botón, casilla, título), que es lo que percibe una persona o un lector de pantalla, y no por detalles de diseño que cambian seguido.
- **Almacenamiento local (localStorage):** un espacio del navegador donde la app guarda los datos en el propio dispositivo.
- **Service worker:** un pequeño programa que la app instala en el navegador para guardar copias de sus páginas y funcionar sin conexión.
- **Reloj simulado:** Playwright puede hacerle creer a la página que es una fecha y hora concretas, para probar, por ejemplo, qué pasa a las 21:30 en Uruguay.

## Qué hace falta

- [Node.js](https://nodejs.org) 18 o más nuevo.
- Conexión a internet (la app descarga Alpine.js y las tipografías de servicios externos).
- La carpeta de la app al lado de esta, con el nombre `remanso-app` (o indicar otra, ver más abajo).

## Instalación (una sola vez)

En PowerShell, dentro de esta carpeta:

```powershell
npm.cmd install
npx.cmd playwright install chromium
```

El segundo comando descarga el navegador Chromium (unos 150 MB).

## Cómo correr las pruebas

Todas, contra la copia local de la app:

```powershell
npx.cmd playwright test
```

Ese comando arranca solo un servidor local (`tools/servir-app.mjs`) que sirve la app en `http://localhost:4173`, corre las pruebas y lo apaga al terminar.

Otras formas útiles:

```powershell
# Un solo archivo de pruebas
npx.cmd playwright test tests/sueno.spec.ts

# Las pruebas cuyo nombre contenga un texto
npx.cmd playwright test -g "Prueba 3"

# Toda la suite 3 veces seguidas, para detectar pruebas inestables
npx.cmd playwright test --repeat-each=3

# Ver el informe navegable de la última corrida
npx.cmd playwright show-report
```

### Contra otra carpeta de la app

```powershell
$env:APP_DIR = "C:\ruta\a\otra\copia\de\remanso-app"; npx.cmd playwright test; Remove-Item Env:APP_DIR
```

### Contra el sitio publicado

```powershell
$env:BASE_URL = "[BASE_URL]"; npx.cmd playwright test; Remove-Item Env:BASE_URL
```

Reemplazá `[BASE_URL]` por la dirección real solo en tu terminal, sin guardarla en ningún archivo del repositorio. Con `BASE_URL` no se arranca el servidor local: las pruebas van directo al sitio. Paso a paso completo, con cómo guardar y clasificar los resultados: [docs/GUIA_CORRIDA_PRODUCCION.md](docs/GUIA_CORRIDA_PRODUCCION.md).

## Qué significa verde y rojo

- **Verde (passed):** la app hizo exactamente lo que dice el resultado esperado.
- **Rojo (failed):** la app hizo otra cosa. La terminal muestra qué se esperaba y qué apareció. En `test-results/` quedan una captura de pantalla y una traza (una grabación paso a paso que se abre con `npx.cmd playwright show-trace <archivo>`).

Un rojo no siempre es un error de la app: también puede fallar la prueba. Antes de concluir, se mira la traza, la captura y el código. Nunca se cambia una prueba para que quede en verde pasando por alto un error.

## Privacidad antes de publicar

Este repositorio es público, pero se armó con material que no lo es (la dirección del sitio, rutas de la computadora donde se escribió, notas internas). Para que nada de eso se suba por accidente hay un guardián: `tools/verificar-privacidad.mjs`.

- **Qué hace:** revisa todo lo que git subiría (nombres de archivos y contenido), sin distinguir mayúsculas y también en su forma codificada para web (por ejemplo `@` escrito como `%40`). Si encuentra un término prohibido, falla y muestra el archivo, la línea y el número del término, no el término, para no mostrarlo en pantalla. También falla si la lista de términos no existe o está vacía, y si un archivo `.privado` está o estaría en git.
- **Por qué la lista vive en un archivo `.privado`:** la lista de términos prohibidos contiene justamente lo que no se quiere publicar. Por eso está en `terminos-prohibidos.privado`, en la raíz, y `.gitignore` excluye `*.privado`. La extensión es propia de este repositorio: excluye esos archivos y ningún otro.
- **Cómo crear el tuyo:** en la raíz del repositorio, creá `terminos-prohibidos.privado` como texto plano, con un término por línea. Las líneas que empiezan con `#` son comentarios. Poné ahí lo que no querés publicar: direcciones privadas, correos, tu usuario en las rutas de tu computadora, identificadores de cuentas.
- **Cómo instalar el gancho** (una vez, en PowerShell, desde la carpeta del repositorio), para que el guardián corra solo antes de cada commit. Los ganchos no se suben con el repositorio, por eso hay que copiarlo:

```powershell
Copy-Item tools/pre-commit .git/hooks/pre-commit
```

- **Cómo correr el guardián a mano:**

```powershell
node tools/verificar-privacidad.mjs
```

## Organización

```
tests/            una prueba por herramienta o tema
tools/            servidor local de la app
docs/
  PLAN_DE_PRUEBAS.md          qué se prueba, por qué, y el resultado esperado de cada prueba
  INFORME_DE_RESULTADOS.md    qué pasó al correrlas
  REGISTRO_DE_CAMBIOS.md      cambios a la app y a las pruebas, con su motivo
playwright.config.ts          configuración (navegador, idioma, zona horaria, servidor)
```
