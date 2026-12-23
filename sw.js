const V = 'pawsitive-v14';
const SHELL = ['./', './index.html', './manifest.webmanifest', './appli-192.png', './appli-512.png', './figtree.woff2', './logo.svg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
// Seulement nos anciens caches : les autres applis de tonyn02.github.io partagent le même espace
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('pawsitive-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.hostname.endsWith('google.com') || u.hostname.endsWith('googleusercontent.com')) return; // données : toujours en direct
  const copie = () => caches.match(e.request).then(r => r || (e.request.mode === 'navigate' ? caches.match('./index.html') : undefined));
  const reseau = fetch(e.request);
  e.waitUntil(reseau.then(r => { const c = r.clone(); if (r.ok || r.type === 'opaque') return caches.open(V).then(x => x.put(e.request, c)); }).catch(() => {}));
  // Réseau lent : après 2,5 s, la copie du téléphone s'affiche
  const lent = new Promise(ok => setTimeout(ok, 2500)).then(copie).then(r => r || reseau);
  e.respondWith(Promise.race([reseau, lent]).catch(() => copie().then(r => r || Response.error())));
});
