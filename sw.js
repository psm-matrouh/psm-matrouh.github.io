/* PSM Matrouh service worker - caches ONLY the static app shell.
   Never caches Supabase, Google Drive/Apps Script, auth, or any API response. */
const CACHE = 'psm-shell-v32';
const SHELL = [
  'quality.html',
  'sections.js',
  'ach.js',
  'manifest.webmanifest',
  'logo.jpg',
  '2-bg-faint-v1.jpg',
  'doc.jpg',
  'nurse.jpg',
  'icon-192.png',
  'icon-512.png',
  'icon-maskable-192.png',
  'icon-maskable-512.png',
  'apple-touch-icon.png',
  'splash-1170x2532.png',
  'splash-1179x2556.png',
  'splash-1290x2796.png',
  'splash-750x1334.png',
  'offline.html'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // Only ever touch same-origin GET requests; everything else goes straight to network.
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;

  // Page navigations: network first, offline fallback page when there is no network.
  if (e.request.mode === 'navigate') {
    e.respondWith(
      caches.match(e.request, {ignoreSearch: true}).then(hit => {
        const net = fetch(e.request)
          .then(res => {
            if (res && res.ok) {
              const copy = res.clone();
              caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
              caches.open(CACHE).then(c => c.put('quality.html', res.clone())).catch(() => {});
            }
            return res;
          })
          .catch(() => hit || caches.match('offline.html'));
        return hit || net;
      })
    );
    return;
  }

  // App code (html/js): network first so a new deploy is used immediately, cache only as offline fallback.
  if (/\.(js|html)$/.test(url.pathname)) {
    e.respondWith(
      caches.match(e.request).then(hit => {
        const net = fetch(e.request).then(res => {
          if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {}); }
          return res;
        }).catch(() => hit || caches.match('offline.html'));
        return hit || net;
      })
    );
    return;
  }

  // Static shell files (images etc): cache first, then network (and refresh the cache).
  if (SHELL.some(p => url.pathname.endsWith(p)) || url.pathname.startsWith(self.location.pathname.replace(/[^/]*$/, ''))) {
    e.respondWith(
      caches.match(e.request).then(hit => {
        const net = fetch(e.request).then(res => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
          }
          return res;
        }).catch(() => hit);
        return hit || net;
      })
    );
  }
});
