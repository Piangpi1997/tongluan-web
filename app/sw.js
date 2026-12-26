// made by build_web.mjs
const V = 'tl-3e4b52749df3', CORE = ["./","./manifest.webmanifest","./icon.png","./assets/index-B7rqU7Xb.js","./assets/index-B7Qn9waV.css"];
self.addEventListener('install', (e) => e.waitUntil(caches.open(V).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())));
// older versions go, what did not change moves along; models, voices and fonts have stores of their own and stay
const old = (n) => /^tl-[0-9a-f]{12}$/.test(n) && n !== V;
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim().then(() => caches.keys()).then(async (k) => {
  const now = await caches.open(V), list = await fetch('./files.json').then((r) => r.json()).then((j) => new Set(j.files.map((f) => new URL(f, location.href).href)), () => new Set());
  for (const n of k.filter(old)) { const c = await caches.open(n); for (const q of await c.keys()) if (/\/assets\//.test(q.url) && list.has(q.url) && !(await now.match(q))) { const r = await c.match(q); if (r) await now.put(q, r).catch(() => {}); } await caches.delete(n); }
})));
self.addEventListener('fetch', (e) => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || u.origin !== location.origin || q.headers.has('range') || u.pathname.endsWith('/updates.json') || u.pathname.includes('/models/')) return; // AI services and films are never touched; models are kept by the app itself
  const page = q.destination === 'document', keep = (r) => { if (r.ok && r.status === 200) { const c = r.clone(); caches.open(V).then((s) => s.put(page ? './' : q, c)).catch(() => {}); } return r; };
  // only the app itself (motions open in frames of their own): newest first, so an update shows at the next opening; everything else has a hash or never changes within a version
  e.respondWith(page ? fetch(q).then(keep).catch(() => caches.match('./')) : caches.match(q).then((h) => h || fetch(q).then(keep)));
});
