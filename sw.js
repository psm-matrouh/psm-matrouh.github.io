/* PSM Matrouh service worker - caches ONLY the static app shell.
   Never caches Supabase, Google Drive/Apps Script, auth, or any API response.
   v33: true stale-while-revalidate - serve cache instantly, refresh in the
   background, and keep the worker alive (waitUntil) until the refresh lands. */
const CACHE = 'psm-shell-v117811';
const SHELL = [
  'quality.html',
  'sections.js',
  'minutes.html',
  'minutes_tab.js',
  'ico-oh.png',
  'ico-no.png',
  'ico-ok.png',
  'ach.js',
  'gahar_map.js',
  'ask.js',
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
  'survival.html',
  '34-survival-bank.js',
  'sn/32-hero.webp',
  'sn/24-bg.webp',
  'sn/22-nurse.webp',
  'sn/30-doctor.webp',
  'sn/26-win.webp',
  'sn/31-lose.webp',
  'sn/28-ward.webp',
  'offline.html',
  'gahar-data.json',
  'gahar-forms-292.json',
  'gahar-videos.json',
  'gahar-units.json'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => Promise.all(SHELL.map(p =>
        fetch(p, {cache: 'no-cache'})
          .then(r => { if (r && r.ok) return c.put(p, r); })
          .catch(() => {})
      )))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Network-first for the app's own code files: a new deploy must reach the user
// on the very next load, not one load later. Falls back to cache when offline.
const NETFIRST = ['gahar_map.js','minutes_tab.js','minutes.html','minutes_docx.js','sections.js','ach.js','quiz.html','quiz-play.html','mahkama.html','mahkama-play.html','mahkama.js','mahkama-cases.json'];
function netFirst(e) {
  return fetch(e.request, {cache: 'no-cache'}).then(res => {
    if (res && res.ok) {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
    }
    return res;
  }).catch(() => caches.match(e.request).then(hit => hit || caches.match('offline.html')));
}

// Stale-while-revalidate: return the cached copy immediately when present so
// page open stays instant, and ALWAYS revalidate in the background; waitUntil
// keeps the worker alive until the cache refresh completes.
function swr(e, matchOpts, extraPut) {
  const net = fetch(e.request, {cache: 'no-cache'}).then(res => {
    if (res && res.ok) {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
      if (extraPut) caches.open(CACHE).then(c => c.put(extraPut, res.clone())).catch(() => {});
    }
    return res;
  }).catch(() => null);
  e.waitUntil(net);
  return caches.match(e.request, matchOpts || undefined)
    .then(hit => hit || net.then(res => res || caches.match('offline.html')));
}

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // Only ever touch same-origin GET requests; everything else goes straight to network.
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;

  // Page navigations: instant from cache when present, refreshed in background;
  // offline fallback page when there is no network and no cache.
  if (e.request.mode === 'navigate') {
    // The page HTML must come from the same deploy as the scripts it loads, so
    // navigations go to the network first and only fall back to the cached copy
    // when offline. Only a real quality.html navigation may fill the app-shell key
    // (QA 2026-12-04: quality.html opened on the GSR game screen).
    const isAppShell = url.pathname.endsWith('/quality.html');
    e.respondWith(
      fetch(e.request, {cache: 'no-cache'}).then(res => {
        if (res && res.ok && isAppShell) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put('quality.html', copy)).catch(() => {});
        }
        return res;
      }).catch(() => caches.match(e.request, {ignoreSearch: true})
        .then(hit => hit || caches.match('quality.html') || caches.match('offline.html')))
    );
    return;
  }

  // App code (html/js): instant from cache, revalidated in background so a new
  // deploy reaches users on the next load without slowing this one.
  if (NETFIRST.some(p => url.pathname.endsWith(p))) {
    e.respondWith(netFirst(e));
    return;
  }

  if (/\.(js|html)$/.test(url.pathname)) {
    e.respondWith(swr(e));
    return;
  }

  // Static shell files (images etc): same stale-while-revalidate.
  if (SHELL.some(p => url.pathname.endsWith(p)) || url.pathname.startsWith(self.location.pathname.replace(/[^/]*$/, ''))) {
    e.respondWith(swr(e));
  }
});
