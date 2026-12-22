// Servidor estatico minimo para Remanso, sin dependencias externas.
//
// Que hace: entrega los archivos de una carpeta (la app) en http://localhost:4173,
// como lo haria un servicio de alojamiento web. La app usa rutas absolutas como "/sw.js", por eso la
// carpeta se sirve en la raiz "/" del sitio.
//
// Que carpeta sirve: la que diga la variable de entorno APP_DIR. Si no hay
// ninguna, sirve "../remanso-app" (la app real, al lado de esta carpeta).

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Carpeta de este archivo (tools/), para calcular rutas relativas a la suite.
const aqui = path.dirname(fileURLToPath(import.meta.url));
const carpetaApp = path.resolve(aqui, '..', process.env.APP_DIR || '../remanso-app');
const puerto = Number(process.env.PORT || 4173);

// Tipo de contenido segun la extension: el navegador lo necesita para saber
// si lo que recibe es una pagina, un script, una imagen, etc.
const tipos = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.mp3': 'audio/mpeg',
  '.txt': 'text/plain; charset=utf-8',
};

http.createServer((pedido, respuesta) => {
  // Nos quedamos con la ruta, sin lo que va despues de "?".
  let ruta = decodeURIComponent(new URL(pedido.url, 'http://localhost').pathname);
  if (ruta.endsWith('/')) ruta += 'index.html';

  // path.join + la comprobacion de abajo impiden salir de la carpeta de la app.
  const archivo = path.join(carpetaApp, ruta);
  const dentro = archivo.startsWith(carpetaApp);

  if (dentro && fs.existsSync(archivo) && fs.statSync(archivo).isFile()) {
    const tipo = tipos[path.extname(archivo).toLowerCase()] || 'application/octet-stream';
    respuesta.writeHead(200, { 'Content-Type': tipo, 'Cache-Control': 'no-store' });
    fs.createReadStream(archivo).pipe(respuesta);
  } else {
    // Si el archivo no existe, devolvemos la pagina 404 de la app con estado 404.
    respuesta.writeHead(404, { 'Content-Type': tipos['.html'] });
    fs.createReadStream(path.join(carpetaApp, '404.html')).pipe(respuesta);
  }
}).listen(puerto, () => {
  console.log(`Remanso servido desde ${carpetaApp} en http://localhost:${puerto}`);
});
