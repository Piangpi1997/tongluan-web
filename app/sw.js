// made by build_web.mjs
const V = 'tl-cfc9700fc031', CORE = ["./","./manifest.webmanifest","./icon.png","./assets/index-CHk78UZG.js","./assets/index-cNeq-iFJ.css"];
self.addEventListener('install', (e) => e.waitUntil(caches.open(V).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('tl-') && n !== V).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || u.origin !== location.origin || q.headers.has('range') || u.pathname.endsWith('/updates.json')) return; // AI services and films are never touched
  const page = q.destination === 'document', keep = (r) => { if (r.ok && r.status === 200) { const c = r.clone(); caches.open(V).then((s) => s.put(page ? './' : q, c)).catch(() => {}); } return r; };
  // only the app itself (motions open in frames of their own): newest first, so an update shows at the next opening; everything else has a hash or never changes within a version
  e.respondWith(page ? fetch(q).then(keep).catch(() => caches.match('./')) : caches.match(q).then((h) => h || fetch(q).then(keep)));
});
