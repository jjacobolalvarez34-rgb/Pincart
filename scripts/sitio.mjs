// Arma el sitio para publicar en dist/sitio: la landing (sitio/) en "/" y la app (web/) en "/app/".
// Completa la lista del trabajador de servicio (para que la app funcione sin internet) con todos los
// archivos de la app y le pone una versión por contenido, así cada publicación renueva lo guardado.
// Uso: node scripts/sitio.mjs      Probar: npx --yes serve dist/sitio -l 5174
// Cloudflare Workers: wrangler.toml arma y sube dist/sitio con "npx wrangler deploy". Vercel: ver vercel.json.
import { readdirSync, statSync, mkdirSync, rmSync, copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, dirname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const salida = join(raiz, 'dist', 'sitio');
const archivos = d => readdirSync(d).flatMap(n => { const p = join(d, n); return statSync(p).isDirectory() ? archivos(p) : [p]; });
const copiar = (desde, hacia) => { for (const f of archivos(desde)) { const h = join(hacia, relative(desde, f)); mkdirSync(dirname(h), { recursive: true }); copyFileSync(f, h); } };

rmSync(salida, { recursive: true, force: true });
copiar(join(raiz, 'sitio'), salida);
copiar(join(raiz, 'web'), join(salida, 'app'));

// Trabajador de servicio: lista de archivos y versión por contenido
const app = join(salida, 'app');
const lista = archivos(app).map(f => relative(app, f).split(sep).join('/')).filter(f => f !== 'sw.js').sort();
const hash = createHash('sha256');
for (const f of lista) hash.update(f).update(readFileSync(join(app, f)));
const version = 'pincart-' + hash.digest('hex').slice(0, 10);
const sw = join(app, 'sw.js');
writeFileSync(sw, readFileSync(sw, 'utf8')
  .replace("const VERSION = 'pincart-dev';", `const VERSION = '${version}';`)
  .replace('/*ARCHIVOS*/[]', JSON.stringify(['./', ...lista.filter(f => !/^icono-(maskable|apple)/.test(f))])));

// Cabeceras (Cloudflare Pages lee _headers; Vercel usa vercel.json con las mismas reglas)
writeFileSync(join(salida, '_headers'), `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(self), geolocation=(), microphone=()
  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; worker-src 'self'; frame-ancestors 'none'; base-uri 'self'
/app/sw.js
  Cache-Control: no-cache
/app/tiendas/*
  Cache-Control: no-cache
/app/vendor/*
  Cache-Control: public, max-age=31536000, immutable
/app/fonts/*
  Cache-Control: public, max-age=31536000, immutable
`);

const kb = archivos(salida).reduce((a, f) => a + statSync(f).size, 0) / 1024;
console.log(`Sitio listo en dist/sitio: ${archivos(salida).length} archivos, ${Math.round(kb)} KB. Trabajador de servicio ${version} con ${lista.length} archivos.`);
