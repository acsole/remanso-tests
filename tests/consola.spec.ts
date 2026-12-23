// Prueba 15 del plan: ninguna herramienta muestra errores en la consola.
//
// La consola es el lugar donde el navegador anota los problemas de una pagina.
// La persona no la ve, pero un error ahi suele significar que algo de la
// pantalla no se dibujo bien o que una funcion se corto a la mitad.
//
// Como lo medimos: antes de abrir cada pagina nos suscribimos a dos avisos:
// - page.on('console'): mensajes que la pagina escribe; nos quedamos con los de tipo "error".
// - page.on('pageerror'): errores de programa que nadie atrapo.
// Despues usamos la herramienta como lo haria una persona y, al final,
// comprobamos que la lista de errores este vacia. Una prueba por pagina, para
// que el informe diga exactamente cual fallo y con que mensaje.

import { test, expect, Page } from '@playwright/test';

// Empieza a anotar errores de la pagina y devuelve la lista (se va llenando sola).
function anotarErrores(page: Page): string[] {
  const errores: string[] = [];
  page.on('console', (mensaje) => {
    if (mensaje.type() === 'error') errores.push(`consola: ${mensaje.text()}`);
  });
  page.on('pageerror', (error) => {
    errores.push(`error de programa: ${error.message}`);
  });
  return errores;
}

// Comprueba que no haya errores. El texto del fallo muestra la lista completa.
async function sinErrores(page: Page, errores: string[]) {
  // Una pausa corta: algunos errores se informan un instante despues de la accion.
  await page.waitForTimeout(500);
  expect(errores, `Errores en ${page.url()}`).toEqual([]);
}

test('Prueba 15 - Consola: inicio sin errores', async ({ page }) => {
  const errores = anotarErrores(page);
  await page.goto('/index.html');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await sinErrores(page, errores);
});

test('Prueba 15 - Consola: burnout completo hasta el resultado (primera vez) sin errores', async ({ page }) => {
  const errores = anotarErrores(page);
  // Cada prueba empieza con el almacenamiento vacio: es la primera vez que la
  // persona hace el test, asi que no hay "resultado anterior".
  await page.goto('/burnout-test.html');
  await page.getByRole('button', { name: 'Comenzar el test de burnout' }).click();
  for (let i = 0; i < 12; i++) {
    await page.getByRole('button', { name: 'A veces', exact: true }).click();
    if (i < 11) {
      await expect(page.getByRole('progressbar', { name: `Pregunta ${i + 2} de 12` })).toBeVisible();
    }
  }
  await expect(page.getByRole('img', { name: 'Puntuación: 24 de 60' })).toBeVisible();
  await sinErrores(page, errores);
});

test('Prueba 15 - Consola: sueño con un cálculo sin errores', async ({ page }) => {
  const errores = anotarErrores(page);
  await page.goto('/sleep-calculator.html');
  await page.getByRole('tab', { name: /Quiero despertar a las/ }).click();
  await page.getByLabel('Hora de despertar').fill('07:00');
  await page.getByRole('button', { name: 'Calcular horas para acostarse' }).click();
  await expect(page.getByRole('listitem', { name: /^21:45, 6 ciclos/ })).toBeVisible();
  await sinErrores(page, errores);
});

test('Prueba 15 - Consola: respiración sin errores', async ({ page }) => {
  const errores = anotarErrores(page);
  await page.goto('/breathing-tool.html');
  await page.getByRole('button', { name: 'Iniciar ejercicio' }).click();
  // Dejamos correr el ejercicio unos segundos y lo pausamos.
  await page.waitForTimeout(2000);
  await page.getByRole('button', { name: 'Pausar ejercicio' }).click();
  await sinErrores(page, errores);
});

test('Prueba 15 - Consola: diario con un registro sin errores', async ({ page }) => {
  const errores = anotarErrores(page);
  await page.goto('/gut-diary.html');
  await page.getByRole('button', { name: 'Queso', exact: true }).click();
  await page.getByRole('button', { name: 'Guardar entrada del día' }).click();
  await page.getByRole('tab', { name: /Historial/ }).click();
  await expect(page.getByRole('listitem').filter({ hasText: 'Queso' })).toBeVisible();
  await sinErrores(page, errores);
});

// Afirmaciones y agua: la version en espanol y sus traducciones.
for (const ruta of ['/affirmations.html', '/en/affirmations.html', '/pt/affirmations.html']) {
  test(`Prueba 15 - Consola: afirmaciones (${ruta}) sin errores`, async ({ page }) => {
    const errores = anotarErrores(page);
    await page.goto(ruta);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await sinErrores(page, errores);
  });
}

test('Prueba 15 - Consola: hábitos sin errores', async ({ page }) => {
  const errores = anotarErrores(page);
  await page.goto('/habit-tracker.html');
  await page.getByLabel('Nombre del nuevo hábito').fill('Meditar 10 minutos');
  await page.getByRole('button', { name: 'Añadir hábito', exact: true }).click();
  await page.getByRole('checkbox', { name: /^Hoy: pendiente/ }).click();
  await expect(page.getByRole('checkbox', { name: /^Hoy: completado/ })).toBeChecked();
  await sinErrores(page, errores);
});

for (const ruta of ['/water-tracker.html', '/en/water-tracker.html', '/pt/water-tracker.html']) {
  test(`Prueba 15 - Consola: agua (${ruta}) sin errores`, async ({ page }) => {
    const errores = anotarErrores(page);
    await page.goto(ruta);
    await page.getByRole('button', { name: '+250 ml' }).click();
    await sinErrores(page, errores);
  });
}
