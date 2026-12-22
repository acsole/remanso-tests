// Pruebas de la Calculadora de Sueno (pruebas 3 y 4 del plan).
//
// Regla de la propia app: acostarse + 15 minutos para dormirse
// + 90 minutos por cada ciclo = hora de despertar.
//
// Cada resultado de la app es un elemento de lista con una descripcion como
// "21:45, 6 ciclos, 9h de sueño. Clic para guardar.". Lo buscamos por esa
// descripcion (rol "listitem"), que es lo que lee un lector de pantalla.

import { test, expect, Page } from '@playwright/test';

// Comprueba que la app muestre exactamente estas horas con estos ciclos.
async function verResultados(page: Page, esperados: { hora: string; ciclos: number }[]) {
  for (const r of esperados) {
    await expect(page.getByRole('listitem', { name: `${r.hora}, ${r.ciclos} ciclos` })).toBeVisible();
  }
  // Ademas, que no haya resultados de mas.
  await expect(page.getByRole('listitem', { name: /ciclos/ })).toHaveCount(esperados.length);
}

test('Prueba 3 - Sueño: despertar a las 07:00 da 21:45, 23:15, 00:45, 02:15, 03:45 y 05:15', async ({ page }) => {
  await page.goto('/sleep-calculator.html');
  await page.getByRole('tab', { name: /Quiero despertar a las/ }).click();
  await page.getByLabel('Hora de despertar').fill('07:00');
  await page.getByRole('button', { name: 'Calcular horas para acostarse' }).click();

  await verResultados(page, [
    { hora: '21:45', ciclos: 6 },
    { hora: '23:15', ciclos: 5 },
    { hora: '00:45', ciclos: 4 },
    { hora: '02:15', ciclos: 3 },
    { hora: '03:45', ciclos: 2 },
    { hora: '05:15', ciclos: 1 },
  ]);
});

test('Prueba 4 - Sueño: a las 23:15 los dos modos coinciden (07:00 con 5 ciclos)', async ({ page }) => {
  // Fijamos el reloj de la pagina en las 23:15 de Montevideo.
  await page.clock.install({ time: new Date('2026-12-21T23:15:00-03:00') });
  await page.goto('/sleep-calculator.html');

  // Modo "Si me duermo ahora": 23:15 + 15 + 5 x 90 = 07:00.
  await page.getByRole('tab', { name: /Si me duermo ahora/ }).click();
  await page.getByRole('button', { name: 'Calcular horas para despertar' }).click();
  await page.clock.runFor(1000); // deja terminar la animacion de los resultados
  await expect(page.getByRole('listitem', { name: '07:00, 5 ciclos' })).toBeVisible();

  // Modo "Quiero despertar a las" 07:00: con 5 ciclos hay que acostarse a las 23:15.
  await page.getByRole('tab', { name: /Quiero despertar a las/ }).click();
  await page.getByLabel('Hora de despertar').fill('07:00');
  await page.getByRole('button', { name: 'Calcular horas para acostarse' }).click();
  await page.clock.runFor(1000);
  await expect(page.getByRole('listitem', { name: '23:15, 5 ciclos' })).toBeVisible();
});
