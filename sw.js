// Fichier généré par tools/gen-sw.mjs : ne pas modifier à la main.
const VERSION = '26526120c093';
const CACHE = 'algomaster-' + VERSION;
const FILES = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "css/app.css",
  "js/app.js",
  "js/data/challenges.js",
  "js/data/grades/g1-novice.js",
  "js/data/grades/g2-apprenti.js",
  "js/data/grades/g3-bronze.js",
  "js/data/grades/g4-argent.js",
  "js/data/grades/g5-or.js",
  "js/data/grades/g6-platine.js",
  "js/data/grades/g7-expert.js",
  "js/data/grades/g8-diamant.js",
  "js/data/helpers.js",
  "js/data/index.js",
  "js/data/showcases.js",
  "js/lang/checker.js",
  "js/lang/interpreter.js",
  "js/lang/parser.js",
  "js/lang/python.js",
  "js/progress.js",
  "js/store.js",
  "js/ui/check.js",
  "js/ui/dom.js",
  "js/ui/editor.js",
  "js/ui/gems.js",
  "js/ui/highlight.js",
  "js/ui/md.js",
  "js/ui/runner.js",
  "js/ui/workspace.js",
  "js/views/aide.js",
  "js/views/atelier.js",
  "js/views/badges.js",
  "js/views/certificat.js",
  "js/views/defis.js",
  "js/views/demos.js",
  "js/views/evaluation.js",
  "js/views/exam.js",
  "js/views/exercise.js",
  "js/views/grade.js",
  "js/views/home.js",
  "js/views/level.js",
  "js/views/profil.js",
  "js/views/vitrine.js",
  "js/worker.js",
  "assets/fonts/atkinson-400.woff2",
  "assets/fonts/atkinson-400i.woff2",
  "assets/fonts/atkinson-700.woff2",
  "assets/fonts/bricolage.woff2",
  "assets/fonts/redhatmono-400.woff2",
  "assets/fonts/redhatmono-500.woff2",
  "assets/fonts/redhatmono-700.woff2",
  "assets/icons/favicon.svg",
  "assets/icons/icon-180.png",
  "assets/icons/icon-192.png",
  "assets/icons/icon-512.png",
  "assets/icons/icon-maskable-512.png"
];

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
