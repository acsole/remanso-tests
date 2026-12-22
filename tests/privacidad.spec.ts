// Pruebas de privacidad (pruebas 11 y 12 del plan).
//
// "Escuchar la red" quiere decir anotar cada solicitud que la pagina hace a
// internet: la direccion a la que va y, si envia datos, el contenido enviado.

import { test, expect } from '@playwright/test';

test('Prueba 11 - Privacidad: el texto escrito en el diario no sale del dispositivo', async ({ page }) => {
  const textoSecreto = 'prueba-privacidad-7391';
  const solicitudes: string[] = [];

  // Anotamos cada solicitud de red: direccion y contenido enviado (si lo hay).
  page.on('request', (solicitud) => {
    solicitudes.push(solicitud.url() + ' ' + (solicitud.postData() || ''));
  });

  await page.goto('/gut-diary.html');
  await page.getByLabel('Otros alimentos consumidos').fill(textoSecreto);
  await page.getByRole('button', { name: 'Guardar entrada del día' }).click();

  // Recargamos: asi cualquier envio que haya salido al guardar ya quedo anotado.
  await page.reload();

  // Ninguna solicitud anotada puede contener el texto.
  const conElTexto = solicitudes.filter((s) => s.includes(textoSecreto));
  expect(conElTexto).toEqual([]);
});

test('Prueba 12 - Privacidad: sin cookies propias y solo los terceros que declara la política', async ({ page, context, baseURL }) => {
  // Los unicos servicios externos que declara la politica de privacidad.
  const declarados = ['cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com'];
  const dominioApp = new URL(baseURL!).hostname;
  const externos = new Set<string>();

  // Escuchamos todo el contexto (incluye ventanas incrustadas, como reproductores).
  context.on('request', (solicitud) => {
    const direccion = new URL(solicitud.url());
    if (direccion.protocol.startsWith('http') && direccion.hostname !== dominioApp) {
      externos.add(direccion.hostname);
    }
  });

  const paginas = [
    '/', '/burnout-test.html', '/sleep-calculator.html', '/breathing-tool.html',
    '/gut-diary.html', '/affirmations.html', '/habit-tracker.html', '/water-tracker.html',
    '/faq.html', '/privacidad.html', '/terminos.html',
    '/en/affirmations.html', '/pt/affirmations.html', '/en/water-tracker.html', '/pt/water-tracker.html',
  ];

  // Recorrer 15 paginas lleva mas que el limite normal de 60 segundos.
  test.setTimeout(180_000);

  for (const ruta of paginas) {
    // waitUntil 'domcontentloaded': esperamos a que la pagina este armada, sin
    // esperar a que termine de cargar todo (el reproductor externo del inicio
    // deja conexiones abiertas y el evento "load" puede no llegar nunca).
    await page.goto(ruta, { waitUntil: 'domcontentloaded' });
    // Bajamos hasta el final de la pagina, de a poco, como una persona que lee.
    // Algunos contenidos (por ejemplo reproductores incrustados) solo se cargan
    // cuando aparecen en pantalla.
    for (let i = 0; i < 15; i++) await page.mouse.wheel(0, 800);
    // Pausa breve para dar tiempo a que carguen esos contenidos. No es para
    // estabilizar la prueba: es parte de "recorrer la pagina".
    await page.waitForTimeout(1500);
  }

  // Cookies del dominio de la app: tienen que ser cero.
  const cookiesPropias = (await context.cookies()).filter((c) => c.domain.includes(dominioApp));
  expect(cookiesPropias).toEqual([]);

  // Direcciones externas no declaradas: tienen que ser cero.
  const noDeclarados = [...externos].filter((h) => !declarados.includes(h));
  expect(noDeclarados).toEqual([]);
});
