// Pruebas del registro de agua al pasar la medianoche (pruebas 7b y 7c del plan).
//
// Completan a la prueba 7 (en fechas.spec.ts). La prueba 7 revisa que, si la
// persona suma agua despues de medianoche con la pagina abierta, el dia nuevo
// empiece de cero. Estas dos revisan los otros caminos por los que el total de
// ayer podria colarse en el dia nuevo:
// - 7b: cambiar la meta diaria (la app guarda el dia al cambiar la meta).
// - 7c: volver a la pestaña (la pantalla tiene que mostrar el dia nuevo sin que
//   la persona toque nada).
//
// Igual que en fechas.spec.ts, usamos el reloj simulado de Playwright
// (page.clock) y la zona horaria de Uruguay fijada en playwright.config.ts.

import { test, expect } from '@playwright/test';

test('Prueba 7b - Agua: cambiar la meta después de medianoche no arrastra el agua de ayer', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-21T23:58:00-03:00') });
  await page.goto('/water-tracker.html');

  // 23:58 del 21: la persona toma 250 ml.
  await page.getByRole('button', { name: '+250 ml' }).click();

  // Pasan 5 minutos sin recargar la pagina: ya son las 00:03 del 22.
  await page.clock.runFor(5 * 60 * 1000);

  // Cambia la meta diaria a 2500 ml. "fill" escribe el valor y la app guarda
  // la meta cuando el campo cambia (evento "change").
  const meta = page.getByRole('spinbutton', { name: 'Meta diaria' });
  await meta.fill('2500');
  await meta.dispatchEvent('change');

  // Buscamos el registro de cada dia en lo guardado.
  const registros = await page.evaluate(() => JSON.parse(localStorage.getItem('vitalis_water_entries') || '[]'));
  const delDia21 = registros.find((r: { date: string }) => r.date === '2026-12-21');
  const delDia22 = registros.find((r: { date: string }) => r.date === '2026-12-22');

  // El 21 conserva sus 250 ml.
  expect(delDia21?.amountMl).toBe(250);
  // El 22 puede no tener registro, o tenerlo con 0 ml; nunca con el agua de ayer.
  expect(delDia22?.amountMl ?? 0).toBe(0);
  // La pantalla muestra el total del dia nuevo: 0 ml.
  // Leemos el total por el nombre accesible del indicador ("Consumiste X de Y ml"),
  // que es lo que anuncia un lector de pantalla, y no por su clase de diseño.
  await expect(page.getByRole('img', { name: /^Consumiste 0 de / })).toBeVisible();
});

test('Prueba 7c - Agua: al volver a la pestaña después de medianoche, la pantalla muestra el día nuevo', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-21T23:58:00-03:00') });
  await page.goto('/water-tracker.html');

  // 23:58 del 21: la persona toma 250 ml.
  await page.getByRole('button', { name: '+250 ml' }).click();
  await expect(page.getByRole('img', { name: /^Consumiste 250 de / })).toBeVisible();

  // Pasan 5 minutos sin recargar la pagina: ya son las 00:03 del 22.
  await page.clock.runFor(5 * 60 * 1000);

  // Simulamos que la persona se fue a otra pestaña y volvio.
  // El navegador avisa ese regreso con el evento "visibilitychange" y deja
  // document.visibilityState en 'visible'. Como visibilityState es de solo
  // lectura, lo redefinimos con Object.defineProperty y despues disparamos el
  // evento a mano, igual que lo haria el navegador.
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' });
    document.dispatchEvent(new Event('visibilitychange'));
  });

  // Sin tocar nada mas, la pantalla muestra el total del dia nuevo: 0 ml.
  // Leemos el total por el nombre accesible del indicador ("Consumiste X de Y ml"),
  // que es lo que anuncia un lector de pantalla, y no por su clase de diseño.
  await expect(page.getByRole('img', { name: /^Consumiste 0 de / })).toBeVisible();
});

test('Prueba 7d - Agua: con la pestaña a la vista y sin tocar nada, al pasar la medianoche la pantalla muestra el día nuevo', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-21T23:58:00-03:00') });
  await page.goto('/water-tracker.html');

  // 23:58 del 21: la persona toma 250 ml.
  await page.getByRole('button', { name: '+250 ml' }).click();
  await expect(page.getByRole('img', { name: /^Consumiste 250 de / })).toBeVisible();

  // Pasan 3 minutos con la pestaña a la vista: ya son las 00:01 del 22.
  // A diferencia de 7b y 7c, aca la persona no hace nada: no cambia la meta,
  // no suma agua y no se va a otra pestaña. runFor adelanta el reloj simulado
  // y ejecuta los temporizadores que la pagina tenga programados en ese lapso.
  await page.clock.runFor(3 * 60 * 1000);

  // Sin ninguna accion, la pantalla muestra el total del dia nuevo: 0 ml.
  // Leemos el total por el nombre accesible del indicador ("Consumiste X de Y ml"),
  // que es lo que anuncia un lector de pantalla, y no por su clase de diseño.
  await expect(page.getByRole('img', { name: /^Consumiste 0 de / })).toBeVisible();

  // El registro guardado del 21 sigue con sus 250 ml: la revision de la fecha
  // solo cambia lo que se ve, no borra ni pisa lo guardado.
  const registros = await page.evaluate(() => JSON.parse(localStorage.getItem('vitalis_water_entries') || '[]'));
  const delDia21 = registros.find((r: { date: string }) => r.date === '2026-12-21');
  expect(delDia21?.amountMl).toBe(250);
});
