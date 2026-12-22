// Prueba 14 del plan: diario con el almacenamiento lleno.
//
// Antes era una verificacion que solo se informaba (etiqueta @verificacion),
// porque Andres tenia que decidir que mensaje veria la persona. Ya lo decidio,
// asi que pasa a ser una prueba como las demas (cambio C-06 del registro).
//
// Que protege: si el navegador no puede guardar (almacenamiento lleno o
// bloqueado), la app no puede decir "guardada" ni borrar lo que la persona
// escribio. Tiene que avisar, y dejar todo en el formulario para que no se pierda.

import { test, expect } from '@playwright/test';

test('Prueba 14 - Diario: si no se puede guardar, la app avisa y no borra lo escrito', async ({ page }) => {
  // Antes de que cargue la pagina, reemplazamos la funcion de guardado del
  // navegador por una que siempre falla, como si el almacenamiento estuviera lleno.
  await page.addInitScript(() => {
    Storage.prototype.setItem = function () {
      throw new DOMException('Almacenamiento lleno (simulado)', 'QuotaExceededError');
    };
  });

  await page.goto('/gut-diary.html');

  // La persona marca un alimento y escribe otro en "otros alimentos".
  await page.getByRole('button', { name: 'Queso', exact: true }).click();
  await page.getByRole('textbox', { name: 'Otros alimentos consumidos' }).fill('Mango');
  await page.getByRole('button', { name: 'Guardar entrada del día' }).click();

  // El mensaje de confirmacion aparece con una animacion que arranca un instante
  // despues. Como aca comprobamos que algo NO aparezca, no hay un evento que
  // esperar: damos 1 segundo de margen y recien ahi miramos.
  await page.waitForTimeout(1000);

  // 1) No aparece el mensaje de exito.
  // Miramos UNA sola vez, en este instante. No usamos toBeHidden() porque
  // reintenta durante 5 segundos, y la app esconde el mensaje sola a los 4:
  // la comprobacion terminaria pasando aunque el mensaje si se haya mostrado.
  const seMuestra = await page.getByText('Entrada guardada correctamente para hoy.').isVisible();
  expect(seMuestra).toBe(false);

  // 2) Aparece el aviso, con este texto exacto, como alerta (role="alert"):
  // asi los lectores de pantalla lo anuncian apenas aparece.
  await expect(page.getByRole('alert')).toHaveText(
    'No se pudo guardar: el almacenamiento de tu navegador está lleno o bloqueado. Tu entrada sigue en el formulario.'
  );

  // 3) Lo escrito sigue en el formulario: "Queso" sigue marcado y "Mango"
  // sigue escrito en "otros alimentos".
  await expect(page.getByRole('button', { name: 'Queso', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('textbox', { name: 'Otros alimentos consumidos' })).toHaveValue('Mango');

  // 4) El registro no aparece en el historial como guardado: el historial
  // sigue vacio y no hay ninguna tarjeta con "Queso".
  await page.getByRole('tab', { name: /Historial/ }).click();
  await expect(page.getByText('Aún no has registrado ninguna entrada.')).toBeVisible();
  await expect(page.getByRole('listitem').filter({ hasText: 'Queso' })).toHaveCount(0);
});
