// Génère sw.js : la liste de tous les fichiers de l'application, mis en cache pour le mode hors ligne.
// À relancer après chaque modification : node tools/gen-sw.mjs
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, relative, sep } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const INCLUDE = ['index.html', 'manifest.webmanifest', 'css', 'js', 'assets'];
const files = [];
const walk = (p) => {
  const st = statSync(p);
  if (st.isDirectory()) { for (const f of readdirSync(p).sort()) walk(join(p, f)); return; }
  const rel = relative(ROOT, p).split(sep).join('/');
  if (/\.(txt|md)$/i.test(rel) || /(^|\/)\./.test(rel)) return;
  files.push(rel);
};
for (const f of INCLUDE) walk(join(ROOT, f));
const hash = createHash('sha256');
for (const f of files) { hash.update(f); hash.update(readFileSync(join(ROOT, f))); }
const version = hash.digest('hex').slice(0, 12);

const sw = `// Fichier généré par tools/gen-sw.mjs : ne pas modifier à la main.
const VERSION = '${version}';
const CACHE = 'algomaster-' + VERSION;
const FILES = ${JSON.stringify(['./', ...files], null, 2)};

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('algomaster-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {
    event.respondWith(caches.match('./index.html').then((r) => r || fetch(req)));
    return;
  }
  event.respondWith(caches.match(req, { ignoreSearch: true }).then((r) => r || fetch(req).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
    return res;
  })));
});
`;
if (process.argv.includes('--check')) {
  let cur = '';
  try { cur = readFileSync(join(ROOT, 'sw.js'), 'utf8'); } catch {}
  if (cur !== sw) { console.error('sw.js n’est pas à jour : lance « node tools/gen-sw.mjs ».'); process.exit(1); }
  console.log('sw.js est à jour (' + version + ').');
} else {
  writeFileSync(join(ROOT, 'sw.js'), sw);
  console.log(`sw.js : ${files.length + 1} fichiers, version ${version}`);
}
