// שומר את קבצי המערכת בטלפון, כדי שהיא תיפתח מהר גם עם קליטה חלשה.
// הנתונים עצמם תמיד מגיעים מהענן.
const CACHE = 'home-shopping-v202612311958';
const SHELL = ['./', 'app.css', 'app.js', 'blueprint.js', 'config.js', 'custom.js', 'supabase.min.js', 'icon.svg', 'icon-180.png', 'icon-512.png', 'manifest.webmanifest'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('home-shopping-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // קודם הרשת. אם אין קליטה, או שהיא איטית מ-4 שניות, מהזיכרון
  const key = url.origin + url.pathname; // בלי ?k= במטמון
  const net = fetch(e.request, { cache: 'no-cache' }).then(res => {
    if (res.ok && !res.redirected) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(key, copy)); }
    return res;
  });
  e.respondWith(new Promise((resolve, reject) => {
    const old = () => caches.match(key);
    const t = setTimeout(() => old().then(r => r && resolve(r)), 4000);
    net.then(resolve, err => old().then(r => (r ? resolve(r) : reject(err)))).finally(() => clearTimeout(t));
  }));
});
