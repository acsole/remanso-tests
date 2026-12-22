// Pruebas del Diario de Digestion (prueba 5 del plan).
//
// El almacenamiento local (localStorage) es un espacio del navegador donde la
// app guarda los datos en el propio dispositivo. La pantalla no muestra los
// nombres de las claves guardadas, por eso a veces los leemos directamente con
// page.evaluate, que ejecuta un pedacito de codigo dentro de la pagina.

import { test, expect } from '@playwright/test';

test('Prueba 5 - Diario: un registro guardado sobrevive a la recarga y "Borrar todo" lo elimina', async ({ page }) => {
  await page.goto('/gut-diary.html');

  // Elegimos un alimento (boton "Queso") y un sintoma (casilla "Hinchazón").
  await page.getByRole('button', { name: 'Queso', exact: true }).click();
  await page.getByText('Hinchazón', { exact: true }).click();
  await page.getByRole('button', { name: 'Guardar entrada del día' }).click();

  // Recargamos la pagina, como si la persona la cerrara y la volviera a abrir.
  await page.reload();
  await page.getByRole('tab', { name: /Historial/ }).click();

  // El registro sigue ahi: una tarjeta del historial con el alimento y el sintoma.
  const registro = page.getByRole('listitem').filter({ hasText: 'Queso' });
  await expect(registro).toBeVisible();
  await expect(registro).toContainText('Hinchazón');

  // "Borrar todo" abre una ventana de confirmacion del navegador. Le decimos a
  // Playwright que la acepte (como si la persona tocara "Aceptar").
  page.once('dialog', (ventana) => ventana.accept());
  await page.getByRole('button', { name: 'Borrar todo' }).click();

  await expect(page.getByText('Aún no has registrado ninguna entrada.')).toBeVisible();
  // La clave del diario tiene que haber desaparecido del almacenamiento local.
  const guardado = await page.evaluate(() => localStorage.getItem('vitalis_gut_entries'));
  expect(guardado).toBeNull();
});
