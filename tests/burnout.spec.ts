// Pruebas del Test de Burnout (pruebas 1 y 2 del plan).
//
// Idea general: una persona abre el test, responde las 12 preguntas y mira
// el resultado. Nosotros hacemos lo mismo, pero con un programa.
//
// Sobre los localizadores (la forma de encontrar un elemento en la pagina):
// usamos getByRole y getByText, que buscan por lo que la persona ve o por lo
// que lee un lector de pantalla. No usamos clases CSS porque cambian cuando se
// cambia el diseno, y la prueba se romperia sin que la app tenga un error.

import { test, expect, Page } from '@playwright/test';

// Nombres de los 6 botones de respuesta, en orden de valor (0 a 5).
// Son los textos que la app le da a cada boton para lectores de pantalla.
const respuestas = ['Nunca', 'Casi nunca', 'A veces', 'Con frecuencia', 'Casi siempre', 'Siempre'];

// Abre el test y toca "Comenzar test".
// Si usarReloj es true, antes instala el reloj simulado, que nos deja controlar
// las esperas internas de la app (por ejemplo, la pausa de 320 milisegundos
// antes de pasar de pregunta) avanzandolo a mano con page.clock.runFor.
async function abrirYComenzar(page: Page, usarReloj = false) {
  if (usarReloj) {
    await page.clock.install({ time: new Date('2026-12-21T10:00:00-03:00') });
  }
  await page.goto('/burnout-test.html');
  await page.getByRole('button', { name: 'Comenzar el test de burnout' }).click();
  if (usarReloj) await page.clock.runFor(1000); // deja terminar la animacion de entrada
  await expect(page.getByRole('progressbar', { name: 'Pregunta 1 de 12' })).toBeVisible();
}

// Reparte un total entre 12 respuestas de 0 a 5. Ejemplo: 21 -> 5,5,5,5,1,0,0...
function repartir(total: number): number[] {
  const lista: number[] = [];
  let resto = total;
  for (let i = 0; i < 12; i++) {
    const valor = Math.min(5, resto);
    lista.push(valor);
    resto -= valor;
  }
  return lista;
}

// Tabla de casos: total buscado y nivel que la app tiene que mostrar.
const casos = [
  { total: 0, nivel: 'Riesgo bajo' },
  { total: 20, nivel: 'Riesgo bajo' },
  { total: 21, nivel: 'Riesgo moderado' },
  { total: 35, nivel: 'Riesgo moderado' },
  { total: 36, nivel: 'Riesgo alto' },
  { total: 50, nivel: 'Riesgo alto' },
  { total: 51, nivel: 'Riesgo severo' },
  { total: 60, nivel: 'Riesgo severo' },
];

for (const caso of casos) {
  test(`Prueba 1 - Burnout: un total de ${caso.total} muestra "${caso.nivel}"`, async ({ page }) => {
    await abrirYComenzar(page);
    const valores = repartir(caso.total);

    for (let i = 0; i < 12; i++) {
      // Un solo toque en la respuesta elegida para esta pregunta.
      await page.getByRole('button', { name: respuestas[valores[i]], exact: true }).click();
      if (i < 11) {
        // Esperamos ver la pregunta siguiente antes de responder otra vez
        // (expect reintenta solo durante unos segundos hasta que aparezca).
        await expect(page.getByRole('progressbar', { name: `Pregunta ${i + 2} de 12` })).toBeVisible();
      }
    }

    // El puntaje aparece en un elemento con la descripcion "Puntuacion: N de 60".
    await expect(page.getByRole('img', { name: `Puntuación: ${caso.total} de 60` })).toBeVisible();
    // filter({ visible: true }): el mismo texto existe tambien en una parte
    // oculta de la pagina ("Ultima vez: ..."); solo nos importa el visible.
    await expect(page.getByText(caso.nivel).filter({ visible: true })).toBeVisible();
  });
}

test('Prueba 2a - Burnout: un doble toque en la pregunta 1 lleva a la pregunta 2, no a la 3', async ({ page }) => {
  // Aca si usamos el reloj simulado: asi las dos esperas de 320 ms que dispara
  // el doble toque se ejecutan completas y sabemos exactamente donde queda.
  await abrirYComenzar(page, true);
  // dblclick hace dos clics seguidos, como un doble toque en el celular.
  await page.getByRole('button', { name: 'Siempre', exact: true }).dblclick();
  await page.clock.runFor(1000);
  await expect(page.getByRole('progressbar', { name: 'Pregunta 2 de 12' })).toBeVisible();
});

test('Prueba 2b - Burnout: respondiendo todo con doble toque en "Siempre" el resultado es 60, Riesgo severo', async ({ page }) => {
  await abrirYComenzar(page);
  const puntaje = page.getByRole('img', { name: /Puntuación: \d+ de 60/ });
  const progreso = page.getByRole('progressbar');

  // Repetimos doble toque hasta que aparezca el resultado (como mucho 12 veces).
  for (let i = 0; i < 12; i++) {
    if (await puntaje.isVisible()) break;
    // Anotamos en que pregunta estamos antes del doble toque.
    const antes = await progreso.getAttribute('aria-label');
    await page.getByRole('button', { name: 'Siempre', exact: true }).dblclick();
    // Esperamos a que la pregunta cambie o a que aparezca el resultado.
    await expect(async () => {
      // Si ya aparecio el resultado, listo; si no, comparamos la pregunta.
      const termino = await puntaje.isVisible();
      // Tiempo corto a proposito (cambio C-08): si justo ahora la pantalla pasa al
      // resultado, la barra de progreso se oculta y getByRole ya no la encuentra.
      // Sin limite, la lectura esperaria para siempre; con 1 segundo falla, y
      // toPass reintenta: en el reintento el resultado ya es visible.
      const cambio = termino || (await progreso.getAttribute('aria-label', { timeout: 1000 })) !== antes;
      expect(cambio).toBe(true);
    }).toPass();
  }

  await expect(page.getByRole('img', { name: 'Puntuación: 60 de 60' })).toBeVisible();
  await expect(page.getByText('Riesgo severo').filter({ visible: true })).toBeVisible();
});
