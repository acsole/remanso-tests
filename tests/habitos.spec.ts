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

test('Prueba 9 - Hábitos: con el dato guardado dañado, la página carga, permite agregar un hábito y marcarlo hoy', async ({ page }) => {
  // addInitScript corre antes que el codigo de la pagina: dejamos un dato
  // roto en la clave de habitos, como si se hubiera danado.
  await page.addInitScript(() => localStorage.setItem('vitalis_habits', '{roto'));
  await page.goto('/habit-tracker.html');

  await page.getByLabel('Nombre del nuevo hábito').fill('Meditar 10 minutos');
  await page.getByRole('button', { name: 'Añadir hábito', exact: true }).click();

  const lista = page.getByRole('list', { name: 'Mis hábitos' });
  await expect(lista.getByText('Meditar 10 minutos')).toBeVisible();

  // Cambio C-09: ademas, el habito recien agregado se tiene que poder marcar hoy.
  // Si la app no arranco bien con el dato danado, no arma la fila de dias de la
  // semana y la casilla de hoy no existe: esta parte lo detecta.
  await page.getByRole('checkbox', { name: /^Hoy: pendiente/ }).click();
  await expect(page.getByRole('checkbox', { name: /^Hoy: completado/ })).toBeChecked();
  await expect(page.getByLabel('Racha actual: 1 días consecutivos')).toBeVisible();
});

// Prueba 9b: la prueba 9 cubre un dato que no se puede leer ('{roto').
// Esta cubre otro caso: un dato que SI se puede leer como JSON, pero que no
// es una lista de habitos. Armamos un caso por cada valor, con un bucle:
// cada vuelta crea una prueba separada, asi el reporte dice cual fallo.
const datosQueNoSonLista = ['{}', 'null', '"texto"', '42'];

for (const dato of datosQueNoSonLista) {
  test(`Prueba 9b - Hábitos: con el dato guardado ${dato} (se puede leer pero no es una lista), la página carga, permite agregar un hábito y marcarlo hoy`, async ({ page }) => {
    // Igual que la prueba 9: dejamos el dato en la clave de habitos antes de
    // que corra el codigo de la pagina. addInitScript recibe el valor como
    // segundo argumento porque la funcion corre dentro del navegador.
    await page.addInitScript((valor) => localStorage.setItem('vitalis_habits', valor), dato);
    await page.goto('/habit-tracker.html');

    // Antes del arreglo (corrida del 2026-12-22), con '"texto"' fallaba ACA:
    // "locator.fill: Test timeout ... element is not enabled". Causa: la app
    // tomaba el texto como si fuera la lista; un texto de 5 letras tiene
    // largo 5, que es el maximo de habitos, y el campo quedaba desactivado.
    await page.getByLabel('Nombre del nuevo hábito').fill('Meditar 10 minutos');
    await page.getByRole('button', { name: 'Añadir hábito', exact: true }).click();

    // Antes del arreglo, con '{}', 'null' y '42' fallaba ACA:
    // "expect(locator).toBeVisible() failed ... element(s) not found".
    // Causa: JSON.parse los lee sin error (el try/catch no salta) y devuelve
    // un objeto, null o un numero en lugar de una lista; al agregar, la app
    // intenta sumar el habito a algo que no es una lista y no aparece nada.
    const lista = page.getByRole('list', { name: 'Mis hábitos' });
    await expect(lista.getByText('Meditar 10 minutos')).toBeVisible();

    await page.getByRole('checkbox', { name: /^Hoy: pendiente/ }).click();
    await expect(page.getByRole('checkbox', { name: /^Hoy: completado/ })).toBeChecked();
    await expect(page.getByLabel('Racha actual: 1 días consecutivos')).toBeVisible();
  });
}
