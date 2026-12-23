// Pruebas 14b y 14c del plan: diario, borrar cuando el almacenamiento falla.
//
// Que protegen: si el navegador no puede borrar (almacenamiento bloqueado), la
// app no puede hacer desaparecer el registro de la pantalla como si se hubiera
// borrado, porque al recargar volveria a aparecer. Tiene que avisar y dejar a la
// vista lo que sigue guardado, para que la pantalla diga la verdad.
//
// Como lo simulamos: primero guardamos registros de verdad, con el almacenamiento
// funcionando. Despues, con la pagina ya cargada, reemplazamos las funciones de
// guardar (setItem) y de quitar (removeItem) del navegador por otras que siempre
// fallan. Lo hacemos con page.evaluate, que ejecuta codigo dentro de la pagina:
// el reemplazo dura solo hasta que la pagina se recarga.

import { test, expect, Page } from '@playwright/test';

// Guarda un registro desde el formulario, como lo haria una persona.
async function guardarRegistro(page: Page, alimento: string) {
  await page.getByRole('tab', { name: /Registrar/ }).click();
  await page.getByRole('button', { name: alimento, exact: true }).click();
  await page.getByRole('button', { name: 'Guardar entrada del día' }).click();
  await expect(page.getByText('Entrada guardada correctamente para hoy.')).toBeVisible();
}

// Hace que el almacenamiento del navegador falle al guardar y al quitar.
async function bloquearAlmacenamiento(page: Page) {
  await page.evaluate(() => {
    Storage.prototype.setItem = function () {
      throw new DOMException('Almacenamiento bloqueado (simulado)', 'SecurityError');
    };
    Storage.prototype.removeItem = function () {
      throw new DOMException('Almacenamiento bloqueado (simulado)', 'SecurityError');
    };
  });
}

test('Prueba 14b - Diario: si no se puede borrar un registro, la app avisa y el registro sigue a la vista', async ({ page }) => {
  await page.goto('/gut-diary.html');
  await guardarRegistro(page, 'Queso');

  await page.getByRole('tab', { name: /Historial/ }).click();
  const registro = page.getByRole('listitem').filter({ hasText: 'Queso' });
  await expect(registro).toBeVisible();

  // Desde aca el almacenamiento falla.
  await bloquearAlmacenamiento(page);

  // Si la app pidiera confirmacion, la aceptamos (hoy borrar uno no la pide).
  page.once('dialog', (ventana) => ventana.accept());
  await registro.getByRole('button', { name: /^Eliminar entrada del / }).click();

  // 1) Aparece el aviso, con este texto exacto, como alerta (role="alert").
  await expect(page.getByRole('alert')).toHaveText(
    'No se pudo borrar: el almacenamiento de tu navegador está bloqueado. El registro sigue guardado.'
  );

  // 2) El registro sigue visible en el historial.
  await expect(registro).toBeVisible();

  // 3) Al recargar (el reemplazo desaparece con la recarga) el registro sigue.
  await page.reload();
  await page.getByRole('tab', { name: /Historial/ }).click();
  await expect(page.getByRole('listitem').filter({ hasText: 'Queso' })).toBeVisible();
});

test('Prueba 14c - Diario: si no se puede borrar todo, la app avisa y los registros siguen a la vista', async ({ page }) => {
  await page.goto('/gut-diary.html');
  await guardarRegistro(page, 'Queso');
  await guardarRegistro(page, 'Pan');

  await page.getByRole('tab', { name: /Historial/ }).click();
  await expect(page.getByRole('listitem')).toHaveCount(2);

  // Desde aca el almacenamiento falla.
  await bloquearAlmacenamiento(page);

  // "Borrar todo" pide confirmacion: la aceptamos.
  page.once('dialog', (ventana) => ventana.accept());
  await page.getByRole('button', { name: 'Borrar todo' }).click();

  // 1) Aparece el aviso, con este texto exacto, como alerta (role="alert").
  await expect(page.getByRole('alert')).toHaveText(
    'No se pudo borrar: el almacenamiento de tu navegador está bloqueado. Tus registros siguen guardados.'
  );

  // 2) Los dos registros siguen visibles.
  await expect(page.getByRole('listitem').filter({ hasText: 'Queso' })).toBeVisible();
  await expect(page.getByRole('listitem').filter({ hasText: 'Pan' })).toBeVisible();

  // 3) Al recargar siguen los dos.
  await page.reload();
  await page.getByRole('tab', { name: /Historial/ }).click();
  await expect(page.getByRole('listitem')).toHaveCount(2);
});

test('Prueba 14d - Diario: después de un borrado fallido, un borrado que funciona oculta el aviso', async ({ page }) => {
  await page.goto('/gut-diary.html');
  await guardarRegistro(page, 'Queso');

  await page.getByRole('tab', { name: /Historial/ }).click();
  const registro = page.getByRole('listitem').filter({ hasText: 'Queso' });
  await expect(registro).toBeVisible();

  // Guardamos las funciones originales del almacenamiento ANTES de reemplazarlas,
  // dentro de la pagina (en window), para poder devolverlas despues.
  await page.evaluate(() => {
    (window as any).setItemOriginal = Storage.prototype.setItem;
    (window as any).removeItemOriginal = Storage.prototype.removeItem;
  });

  // Primer intento: el almacenamiento falla y aparece el aviso (como en la 14b).
  await bloquearAlmacenamiento(page);
  page.once('dialog', (ventana) => ventana.accept());
  await registro.getByRole('button', { name: /^Eliminar entrada del / }).click();
  await expect(page.getByRole('alert')).toHaveText(
    'No se pudo borrar: el almacenamiento de tu navegador está bloqueado. El registro sigue guardado.'
  );
  await expect(registro).toBeVisible();

  // Devolvemos las funciones originales: el almacenamiento vuelve a funcionar.
  await page.evaluate(() => {
    Storage.prototype.setItem = (window as any).setItemOriginal;
    Storage.prototype.removeItem = (window as any).removeItemOriginal;
  });

  // Segundo intento, con el mismo registro: ahora el borrado funciona.
  page.once('dialog', (ventana) => ventana.accept());
  await registro.getByRole('button', { name: /^Eliminar entrada del / }).click();

  // 1) El registro desaparece del historial.
  await expect(registro).toHaveCount(0);

  // 2) El aviso de error ya no esta a la vista: un aviso viejo que sigue en
  //    pantalla despues de un borrado exitoso diria algo que ya no es verdad.
  await expect(page.getByRole('alert')).toBeHidden();

  // 3) Al recargar, el registro no vuelve: el borrado quedo guardado de verdad.
  await page.reload();
  await page.getByRole('tab', { name: /Historial/ }).click();
  await expect(page.getByRole('listitem').filter({ hasText: 'Queso' })).toHaveCount(0);
});
