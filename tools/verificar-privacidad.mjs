// Guardian de privacidad: impide publicar informacion que no debe salir.
//
// Que revisa: todos los archivos que git subiria (los ya seguidos y los nuevos
// que no estan ignorados), o con --staged solo lo preparado para el commit.
// Busca cada termino prohibido, sin distinguir mayusculas, en el NOMBRE y en el
// CONTENIDO de cada archivo, tambien en su forma codificada para web (%2F, etc.).
//
// De donde salen los terminos: de un archivo local con extension .privado
// (por defecto "terminos-prohibidos.privado" en la raiz del repositorio, o la
// ruta en la variable TERMINOS_PRIVADOS). Ese archivo NUNCA se publica: si los
// terminos estuvieran escritos aca, este mismo archivo filtraria lo que protege.
// Formato: un termino por linea; las lineas vacias y las que empiezan con # se ignoran.
//
// Falla (sale con codigo 1) si:
//   1. el archivo de terminos no existe o no tiene terminos (si no, pasaria en
//      verde sin haber revisado nada: un falso negativo del propio control);
//   2. algun archivo .privado esta o estaria en git;
//   3. algun termino aparece en un nombre o en un contenido.
// Para no filtrar los terminos en la pantalla, los hallazgos muestran el NUMERO
// del termino (su linea en el archivo .privado), no el termino.
//
// Uso:
//   node tools/verificar-privacidad.mjs              revisa lo que git subiria
//   node tools/verificar-privacidad.mjs --staged     revisa solo lo preparado (gancho pre-commit)
//   node tools/verificar-privacidad.mjs --inventario  ademas imprime una lista archivo<TAB>linea<TAB>termino#
//                                                     para conciliar con otras verificaciones

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const args = new Set(process.argv.slice(2));
const soloPreparado = args.has('--staged');
const inventario = args.has('--inventario');

function git(...a) {
  return execFileSync('git', a, { encoding: 'utf8', maxBuffer: 1 << 28 });
}

function fallar(mensaje) {
  console.error(`PRIVACIDAD: ${mensaje}`);
  process.exit(1);
}

// Raiz del repositorio: sin repositorio git no se puede saber que se subiria.
let raiz;
try {
  raiz = git('rev-parse', '--show-toplevel').trim();
} catch {
  fallar('esta carpeta no es un repositorio git. Ejecutar "git init" antes de revisar.');
}

// 1. Leer los terminos.
const rutaTerminos = process.env.TERMINOS_PRIVADOS
  ? path.resolve(process.env.TERMINOS_PRIVADOS)
  : path.join(raiz, 'terminos-prohibidos.privado');
if (!fs.existsSync(rutaTerminos)) {
  fallar(`no existe el archivo de terminos (${path.basename(rutaTerminos)}). Sin el, no se revisa nada.`);
}
const terminos = [];
fs.readFileSync(rutaTerminos, 'utf8').split(/\r?\n/).forEach((linea, i) => {
  const t = linea.trim();
  if (t && !t.startsWith('#')) terminos.push({ numero: i + 1, minusculas: t.toLowerCase(), codificado: encodeURIComponent(t).toLowerCase() });
});
if (terminos.length === 0) fallar('el archivo de terminos esta vacio. Sin terminos, no se revisa nada.');

// 2. Lista de archivos a revisar.
const lista = soloPreparado
  ? git('diff', '--cached', '--name-only', '--diff-filter=ACMR', '-z')
  : git('ls-files', '--cached', '--others', '--exclude-standard', '-z');
const archivos = lista.split('\0').filter(Boolean);

const hallazgos = [];
const privadosEnGit = archivos.filter((a) => a.toLowerCase().endsWith('.privado'));

function leer(archivo) {
  // Con --staged se lee la version preparada, que es la que se va a subir.
  if (soloPreparado) return execFileSync('git', ['show', `:${archivo}`], { maxBuffer: 1 << 28 });
  const ruta = path.join(raiz, archivo);
  return fs.existsSync(ruta) ? fs.readFileSync(ruta) : Buffer.alloc(0);
}

for (const archivo of archivos) {
  const nombre = archivo.toLowerCase();
  for (const t of terminos) {
    if (nombre.includes(t.minusculas) || nombre.includes(t.codificado)) {
      hallazgos.push({ archivo, linea: 0, numero: t.numero });
    }
  }
  // latin1 conserva cada byte: sirve tambien para archivos binarios (imagenes, zip).
  // utf8 es el texto normal; se revisan las dos lecturas. El salto de linea es el
  // mismo byte en ambas, asi que los numeros de linea coinciden.
  const contenido = leer(archivo);
  const lineas = contenido.toString('latin1').toLowerCase().split('\n');
  const lineasUtf8 = contenido.toString('utf8').toLowerCase().split('\n');
  lineas.forEach((linea, i) => {
    const otra = lineasUtf8[i] || '';
    for (const t of terminos) {
      if (linea.includes(t.minusculas) || otra.includes(t.minusculas) || linea.includes(t.codificado) || otra.includes(t.codificado)) {
        hallazgos.push({ archivo, linea: i + 1, numero: t.numero });
      }
    }
  });
}

if (inventario) {
  for (const h of hallazgos) console.log(`${h.archivo}\t${h.linea}\t${h.numero}`);
}

let error = false;
if (privadosEnGit.length) {
  error = true;
  console.error('PRIVACIDAD: estos archivos .privado estan o estarian en git (tienen que quedar afuera):');
  for (const a of privadosEnGit) console.error(`  ${a}`);
}
if (hallazgos.length) {
  error = true;
  console.error(`PRIVACIDAD: ${hallazgos.length} aparicion(es) de terminos prohibidos (linea 0 = en el nombre del archivo):`);
  for (const h of hallazgos) console.error(`  ${h.archivo}:${h.linea}  termino #${h.numero}`);
}
if (error) process.exit(1);
console.log(`PRIVACIDAD: sin hallazgos en ${archivos.length} archivo(s), con ${terminos.length} termino(s) revisados.`);
