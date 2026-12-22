// Pruebas de idiomas (prueba 13 del plan).
//
// Las versiones en ingles (/en/) y portugues (/pt/) usan su propia clave en el
// almacenamiento local, para que los datos de un idioma no se mezclen con otro.

import { test, expect } from '@playwright/test';

test('Prueba 13a - Idiomas: las afirmaciones abren en inglés y en portugués', async ({ page }) => {
  await page.goto('/en/affirmations.html');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Affirmation Generator');

  await page.goto('/pt/affirmations.html');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Gerador de Afirmações');
});

test('Prueba 13b - Idiomas: un favorito guardado en inglés se conserva y no aparece en español', async ({ page }) => {
  await page.goto('/en/affirmations.html');
  await page.getByRole('button', { name: 'Save to favorites' }).click();

  // El texto de la afirmacion guardada lo leemos de la clave del ingles.
  const favoritos = await page.evaluate(() => JSON.parse(localStorage.getItem('calmkit_en_affirm_favorites') || '[]'));
  expect(favoritos.length).toBe(1);
  const texto: string = favoritos[0].text;

  // Recargamos la version en ingles: el favorito sigue en la lista.
  await page.reload();
  await expect(page.getByRole('listitem').filter({ hasText: texto })).toBeVisible();

  // En la version en espanol no aparece, y la clave del espanol sigue vacia.
  await page.goto('/affirmations.html');
  // Primero esperamos a que la app muestre su contador de favoritas en "0/∞":
  // asi sabemos que ya leyo lo guardado (si miraramos antes, la lista estaria
  // vacia solo porque la app todavia no cargo).
  await expect(page.getByText('0/∞', { exact: true })).toBeVisible();
  await expect(page.getByRole('listitem').filter({ hasText: texto })).toHaveCount(0);
  const favoritosEs = await page.evaluate(() => localStorage.getItem('vitalis_affirm_favorites'));
  expect(favoritosEs).toBeNull();
});

test('Prueba 13c - Idiomas: el registro de agua abre en cada idioma y guarda con su propia clave', async ({ page }) => {
  await page.goto('/en/water-tracker.html');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Water Tracker');
  await page.getByRole('button', { name: '+250 ml' }).click();
  const ingles = await page.evaluate(() => JSON.parse(localStorage.getItem('calmkit_en_water_entries') || '[]'));
  expect(ingles[0].amountMl).toBe(250);

  await page.goto('/pt/water-tracker.html');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Registro de Água');
  await page.getByRole('button', { name: '+250 ml' }).click();
  const portugues = await page.evaluate(() => JSON.parse(localStorage.getItem('calmkit_pt_water_entries') || '[]'));
  expect(portugues[0].amountMl).toBe(250);

  // El registro en espanol no recibio nada.
  const espanol = await page.evaluate(() => localStorage.getItem('vitalis_water_entries'));
  expect(espanol).toBeNull();
});
