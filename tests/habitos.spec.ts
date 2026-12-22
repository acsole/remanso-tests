// Pruebas del Registro de Habitos (pruebas 8 y 9 del plan).

import { test, expect } from '@playwright/test';

test('Prueba 8 - Hábitos: agregar "Meditar 10 minutos", marcar hoy, racha 1, y sigue marcado al recargar', async ({ page }) => {
  await page.goto('/habit-tracker.html');

  await page.getByLabel('Nombre del nuevo hábito').fill('Meditar 10 minutos');
  // exact: true porque las sugerencias tienen nombres parecidos ("Añadir hábito: ...").
  await page.getByRole('button', { name: 'Añadir hábito', exact: true }).click();

  // El habito aparece en la lista "Mis hábitos".
  const lista = page.getByRole('list', { name: 'Mis hábitos' });
  await expect(lista.getByText('Meditar 10 minutos')).toBeVisible();

  // El circulo de hoy es una casilla (rol "checkbox") cuyo nombre empieza con "Hoy: pendiente".
  await page.getByRole('checkbox', { name: /^Hoy: pendiente/ }).click();
  await expect(page.getByLabel('Racha actual: 1 días consecutivos')).toBeVisible();

  // Recargamos: el dia de hoy tiene que seguir marcado.
  await page.reload();
  await expect(page.getByRole('checkbox', { name: /^Hoy: completado/ })).toBeChecked();
});

test('Prueba 9 - Hábitos: con el dato guardado dañado, la página carga y permite agregar un hábito', async ({ page }) => {
  // addInitScript corre antes que el codigo de la pagina: dejamos un dato
  // roto en la clave de habitos, como si se hubiera danado.
  await page.addInitScript(() => localStorage.setItem('vitalis_habits', '{roto'));
  await page.goto('/habit-tracker.html');

  await page.getByLabel('Nombre del nuevo hábito').fill('Meditar 10 minutos');
  await page.getByRole('button', { name: 'Añadir hábito', exact: true }).click();

  const lista = page.getByRole('list', { name: 'Mis hábitos' });
  await expect(lista.getByText('Meditar 10 minutos')).toBeVisible();
});
