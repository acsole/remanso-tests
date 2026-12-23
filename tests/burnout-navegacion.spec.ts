// Pruebas de navegacion del Test de Burnout (prueba 2c del plan, y 2d propuesta).
//
// Que pasa en la app: al elegir una respuesta, la app espera 320 milisegundos
// y pasa sola a la pregunta siguiente (avance automatico). Si en ese lapso la
// persona toca "Siguiente" o "Anterior", la app tiene que hacer lo que la
// persona pidio y NO sumarle despues el avance automatico.
//
// Por que usamos el reloj simulado (page.clock): un toque "justo despues" tiene
// que ocurrir dentro de los 320 ms. Con el reloj real eso depende de la
// velocidad de la computadora y la prueba podria dar distinto cada vez. Con el
// reloj simulado PAUSADO, el tiempo de la pagina no avanza mientras tocamos:
// los dos toques ocurren, para la pagina, en el mismo instante. Despues
// avanzamos el reloj a mano y dejamos que la espera de 320 ms se cumpla.

import { test, expect, Page } from '@playwright/test';

const inicio = new Date('2026-12-21T10:00:00-03:00');

// Abre el test, toca "Comenzar" y deja el reloj de la pagina pausado.
async function abrirYComenzarConRelojPausado(page: Page) {
  await page.clock.install({ time: inicio });
  await page.goto('/burnout-test.html');
  await page.getByRole('button', { name: 'Comenzar el test de burnout' }).click();
  // pauseAt adelanta el reloj un minuto (asi terminan las animaciones de
  // entrada) y lo deja quieto hasta que nosotros lo movamos.
  await page.clock.pauseAt(new Date(inicio.getTime() + 60_000));
  await expect(page.getByRole('progressbar', { name: 'Pregunta 1 de 12' })).toBeVisible();
}

test('Prueba 2c - Burnout: tocar "Siguiente" justo después de responder no saltea preguntas', async ({ page }) => {
  await abrirYComenzarConRelojPausado(page);

  // Con el reloj quieto: respuesta y "Siguiente" ocurren dentro de los 320 ms.
  await page.getByRole('button', { name: 'A veces', exact: true }).click();
  await page.getByRole('button', { name: 'Siguiente pregunta' }).click();

  // Ahora dejamos pasar un segundo: si el avance automatico seguia pendiente,
  // se ejecuta aca y la pantalla saltaria a la pregunta 3.
  await page.clock.runFor(1000);

  await expect(page.getByRole('progressbar', { name: 'Pregunta 2 de 12' })).toBeVisible();
});

test('Prueba 2d - Burnout: tocar "Anterior" justo después de responder vuelve a la pregunta anterior', async ({ page }) => {
  await abrirYComenzarConRelojPausado(page);

  // Respondemos la pregunta 1 y dejamos que la app avance sola a la 2.
  await page.getByRole('button', { name: 'A veces', exact: true }).click();
  await page.clock.runFor(1000);
  await expect(page.getByRole('progressbar', { name: 'Pregunta 2 de 12' })).toBeVisible();

  // En la pregunta 2: respondemos y enseguida tocamos "Anterior".
  await page.getByRole('button', { name: 'Siempre', exact: true }).click();
  await page.getByRole('button', { name: 'Pregunta anterior' }).click();
  await page.clock.runFor(1000);

  // La persona pidio volver: tiene que quedar en la pregunta 1, no en la 2.
  await expect(page.getByRole('progressbar', { name: 'Pregunta 1 de 12' })).toBeVisible();
});
