// Configuracion de Playwright para la suite de Remanso.
// Playwright lee este archivo antes de correr las pruebas.

import { defineConfig, devices } from '@playwright/test';

// Contra que direccion se prueba:
// - Si existe la variable BASE_URL (por ejemplo [BASE_URL], un marcador: la
//   direccion real no se publica a proposito; se define solo en la terminal con
//   $env:BASE_URL = "<direccion>", sin guardarla en el repositorio),
//   se prueba el sitio publicado y NO se arranca ningun servidor local.
// - Si no existe, se arranca nuestro servidor local y se prueba la copia local.
const sitioPublicado = process.env.BASE_URL;
// Puerto del servidor local: 4173 salvo que la variable PORT diga otro.
// Sirve para correr varias suites a la vez (por ejemplo, varios agentes en
// paralelo) sin que choquen por el mismo puerto. tools/servir-app.mjs lee la misma variable.
const puerto = process.env.PORT || '4173';
const direccionLocal = `http://localhost:${puerto}`;

export default defineConfig({
  // Carpeta donde viven las pruebas.
  testDir: './tests',

  // Una prueba que tarde mas de 60 segundos se da por fallida.
  timeout: 60_000,

  // Sin reintentos: si una prueba falla, queremos verlo, no esconderlo.
  retries: 0,

  // Reporteros: "list" muestra cada prueba en la terminal; "html" arma un
  // informe navegable en playwright-report/ que se abre a mano con "npm run informe".
  reporter: [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL: sitioPublicado || direccionLocal,
    // Idioma y zona horaria del navegador simulado: Espanol y hora de Uruguay.
    locale: 'es-ES',
    timezoneId: 'America/Montevideo',
    // Si una prueba falla, guardamos la traza (grabacion paso a paso) y una captura.
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },

  // Solo probamos en Chromium (el motor de Chrome y Edge).
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],

  // Servidor local: solo se arranca si NO estamos probando el sitio publicado.
  webServer: sitioPublicado
    ? undefined
    : {
        command: 'node tools/servir-app.mjs',
        url: direccionLocal,
        // false: nunca reutilizar un servidor que ya estuviera abierto, para estar
        // seguros de probar la carpeta indicada en APP_DIR y no otra.
        reuseExistingServer: false,
      },
});
