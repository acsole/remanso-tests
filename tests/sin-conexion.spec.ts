// Prueba sin conexion (prueba 10 del plan).
//
// El service worker es un pequeno programa que la app instala en el navegador
// la primera vez que se visita. Guarda copias de las paginas para que la app
// funcione despues sin internet.

import { test, expect } from '@playwright/test';

test('Prueba 10 - Sin conexión: después de la primera visita, el Test de Burnout abre y funciona', async ({ page, context }) => {
  // 1. Primera visita con conexion.
  // waitUntil 'domcontentloaded': esperamos a que la pagina este armada, sin
  // esperar a que termine de cargar todo. El reproductor externo incrustado en
  // el inicio deja conexiones abiertas y el evento "load" puede no llegar nunca.
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  // Esperamos a que el service worker este instalado y activo.
  await page.evaluate(() => navigator.serviceWorker.ready);

  // 2. Recargamos una vez para que el service worker controle la pagina.
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true);

  // 3. Cortamos la conexion del navegador simulado.
  await context.setOffline(true);

  // 4. Abrimos el test de burnout sin conexion.
  await page.goto('/burnout-test.html');
  await expect(page.getByRole('heading', { name: 'Test de Burnout' })).toBeVisible();

  // El boton para comenzar tiene que funcionar: lleva a la pregunta 1.
  await page.getByRole('button', { name: 'Comenzar el test de burnout' }).click();
  await expect(page.getByRole('progressbar', { name: 'Pregunta 1 de 12' })).toBeVisible();
});
