/* PSM Matrouh service worker - caches ONLY the static app shell.
   Never caches Supabase, Google Drive/Apps Script, auth, or any API response.
   v33: true stale-while-revalidate - serve cache instantly, refresh in the
   background, and keep the worker alive (waitUntil) until the refresh lands. */
const CACHE = 'psm-shell-v117855';
// All-images cache: filled automatically by the page on first home screen (no tap), served first for same-origin images. Survives deploys.
const OFFIMG = 'psm-offline-img-v1';
// Cross-origin image cache (facility logos on Supabase storage, GAHAR video thumbs).
const IMG_CACHE = 'psm-img-v1';
const IMG_HOSTS = [
  /^https:\/\/xqmkrqonnjvspljbupbs\.supabase\.co\/storage\/v1\/object\/public\//,
  /^https:\/\/math6-lessons-eg\.github\.io\/gahar\/thumbs\//
];
const IMG_MAX = 240;
function trimImg(c){
  return c.keys().then(function(ks){
    if (ks.length <= IMG_MAX) return;
    return Promise.all(ks.slice(0, ks.length - IMG_MAX).map(function(k){ return c.delete(k) }));
  }).catch(function(){});
}
const SHELL = [
  'quality.html',
  'app.min.js?v=20261218c',
  'splash-logo.webp',
  'sections.min.js',
  'gahar_map.js',
  'ach.js',
  'ask.js',
  'dmy.js',
  'minutes_tab.js',
  'manifest.webmanifest',
  'logo.webp',
  'logo-matrouh.jpg',
  'logo-training.jpg',
  'ico-ok.png',
  'ico-no.png',
  'ico-oh.png',
  'offline.html',
  'lib.html',
  'offlib.js?v=20261212a'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => Promise.all(SHELL.map(p =>
        fetch(p)
          .then(r => { if (r && r.ok) return c.put(p, r); })
          .catch(() => {})
      )))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== IMG_CACHE && k !== OFFIMG).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Network-first for the app's own code files: a new deploy must reach the user
// on the very next load, not one load later. Falls back to cache when offline.
const NETFIRST = ['gahar_map.js','minutes_tab.js','minutes.html','minutes_docx.js','sections.min.js','app.min.js','ach.js','quiz.html','quiz-play.html','mahkama.html','mahkama-play.html','mahkama.js','mahkama-cases.json'];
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
  // Cross-origin images the app shows: Supabase facility logos and GAHAR video
  // thumbnails. Cached so they load instantly on the next visit and work offline.
  // Scoped to public image URLs only - never API responses.
  if (e.request.method === 'GET' && (e.request.destination === 'image' || /\.(webp|jpe?g|png)$/i.test(url.pathname)) && IMG_HOSTS.some(function(rx){return rx.test(e.request.url)})) {
    const net = fetch(e.request).then(function(res){
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(IMG_CACHE).then(function(c){ return c.put(e.request, copy).then(function(){ return trimImg(c) }) }).catch(function(){});
      }
      return res;
    }).catch(function(){ return null; });
    e.waitUntil(net.then(function(){}, function(){}));
    e.respondWith(caches.open(IMG_CACHE).then(function(c){
      return c.match(e.request, {ignoreSearch:true});
    }).then(function(hit){
      return hit || net.then(function(r){ return r || Response.error(); });
    }));
    return;
  }

  // Only ever touch same-origin GET requests; everything else goes straight to network.
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;

  // The page's own download-all-images fetches go straight to the network (it stores them itself).
  if (e.request.headers.get('x-psm-dl')) return;

  // Images the user downloaded for offline use: serve them first, otherwise behave as before.
  if (/\.(webp|jpe?g|png|gif)$/i.test(url.pathname)) {
    e.respondWith(
      caches.open(OFFIMG).then(c => c.match(e.request, {ignoreSearch: true})).catch(() => null)
        .then(hit => hit || swr(e))
    );
    return;
  }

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
  // Versioned requests (?v=...) get a new URL on every deploy, so serving them
  // cache-first cannot hide a deploy; unversioned ones stay network-first.
  if (NETFIRST.some(p => url.pathname.endsWith(p))) {
    if (/[?&]v=/.test(url.search)) { e.respondWith(swr(e)); return; }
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
