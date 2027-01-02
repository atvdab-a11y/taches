// Garde l'application sur l'appareil pour qu'elle s'ouvre sans réseau.
// À chaque mise en ligne d'une nouvelle version, augmenter le numéro.
const CACHE = 'taches-v4';
const FICHIERS = ['./', 'config.js', 'manifest.webmanifest', 'garamond.woff2', 'garamond-italique.woff2', 'icone-180.png', 'icone-192.png', 'icone-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
// Seuls les anciens caches de Tâches sont effacés : Courses partage la même adresse GitHub.
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('taches-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Copie locale d'abord (ouverture immédiate), mise à jour en arrière-plan pour l'ouverture suivante.
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // les échanges avec Google passent directement
  const cle = e.request.mode === 'navigate' ? './' : e.request;
  const reseau = fetch(e.request, { cache: 'no-cache' }).then(async r => {
    if (r.ok && !r.redirected) await (await caches.open(CACHE)).put(cle, r.clone());
    return r;
  });
  e.waitUntil(reseau.catch(() => {}));
  e.respondWith(caches.open(CACHE).then(c => c.match(cle)).then(r => r || reseau));
});
