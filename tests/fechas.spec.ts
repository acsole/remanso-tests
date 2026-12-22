// Pruebas de fechas (pruebas 6 y 7 del plan).
//
// En Uruguay la hora es 3 horas menos que en Greenwich (UTC). Desde las 21:00
// de Montevideo, en Greenwich ya es el dia siguiente. Si la app usa la fecha de
// Greenwich, un registro hecho a la noche queda anotado en el dia equivocado.
//
// Usamos el reloj simulado de Playwright (page.clock) para que la pagina crea
// que es una fecha y hora concretas. La zona horaria (America/Montevideo) esta
// fijada para todas las pruebas en playwright.config.ts.

import { test, expect } from '@playwright/test';

test('Prueba 6a - Diario: a las 21:30 de Uruguay el registro se guarda con la fecha 2026-12-21', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-21T21:30:00-03:00') });
  await page.goto('/gut-diary.html');

  await page.getByRole('button', { name: 'Queso', exact: true }).click();
  await page.getByRole('button', { name: 'Guardar entrada del día' }).click();

  // La fecha guardada (dateKey) no se ve en pantalla: la leemos del almacenamiento.
  const registros = await page.evaluate(() => JSON.parse(localStorage.getItem('vitalis_gut_entries') || '[]'));
  expect(registros[0].dateKey).toBe('2026-12-21');
});

test('Prueba 6b - Agua: a las 21:30 de Uruguay el agua se guarda con la fecha 2026-12-21', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-21T21:30:00-03:00') });
  await page.goto('/water-tracker.html');

  await page.getByRole('button', { name: '+250 ml' }).click();

  const registros = await page.evaluate(() => JSON.parse(localStorage.getItem('vitalis_water_entries') || '[]'));
  expect(registros[0].date).toBe('2026-12-21');
});

test('Prueba 7 - Agua: al pasar la medianoche con la app abierta, el día nuevo empieza de cero', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-21T23:58:00-03:00') });
  await page.goto('/water-tracker.html');

  // 23:58 del 21: la persona toma 250 ml.
  await page.getByRole('button', { name: '+250 ml' }).click();

  // Pasan 5 minutos sin recargar la pagina: ya son las 00:03 del 22.
  await page.clock.runFor(5 * 60 * 1000);
  await page.getByRole('button', { name: '+250 ml' }).click();

  // Buscamos el registro de cada dia en lo guardado.
  const registros = await page.evaluate(() => JSON.parse(localStorage.getItem('vitalis_water_entries') || '[]'));
  const delDia21 = registros.find((r: { date: string }) => r.date === '2026-12-21');
  const delDia22 = registros.find((r: { date: string }) => r.date === '2026-12-22');

  expect(delDia21?.amountMl).toBe(250);
  expect(delDia22?.amountMl).toBe(250);
});
