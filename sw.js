/* PSM Matrouh service worker - caches ONLY the static app shell.
   Never caches Supabase, Google Drive/Apps Script, auth, or any API response.

   v34 (2026-12-19) fixes the offline app opening blank:
   - The install now reads quality.html / lib.html and pre-caches the EXACT
     script/style URLs those pages ask for (with their ?v= version), so the
     cached page can never point at a file the cache does not hold. The old
     hard-coded list drifted behind the pages and the offline open died with
     "Unexpected token '<'" (the offline fallback HTML was served as .js).
   - A navigation that refreshes quality.html/lib.html also warms the assets
     that page references, so a quick close right after opening cannot leave
     a new page next to missing scripts.
   - A missing script/style/image now fails as a network error instead of
     returning offline.html, so the page's own fallback shows a message. */
const CACHE = 'psm-shell-v117945';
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
// Base shell. Versioned URLs are added at install time from the pages themselves.
const SHELL = [
  'quality.html',
  'draft-autosave.js?v=20261228a',
  'lib.html',
  'offline.html',
  'manifest.webmanifest',
  'app.min.js',
  'sections.min.js',
  'gahar_map.js',
  'ach.js',
  'ask.js',
  'kpi-defs.json',
  'dmy.js',
  'minutes_tab.js',
  'offlib.js',
  'splash-logo.webp',
  'logo.webp',
  'logo-matrouh.jpg',
  'logo-training.jpg',
  'ico-ok.png',
  'ico-no.png',
  'ico-oh.png'
];
const PAGES = ['quality.html', 'lib.html'];

// Same-origin script/style/image URLs referenced by a page, exactly as written
// (so ?v= versions are preserved).
function pageAssets(html){
  const out = [];
  const re = /(?:src|href)\s*=\s*"([^"]+)"/g;
  let m;
  while ((m = re.exec(html))) {
    const u = m[1];
    if (!u || /^(https?:|data:|blob:|#|mailto:|javascript:)/i.test(u)) continue;
    if (!/\.(js|css|webp|png|jpe?g|svg|gif|woff2?|json)(\?|$)/i.test(u)) continue;
    if (out.indexOf(u) === -1) out.push(u);
  }
  return out;
}

function putUrl(cache, url){
  return fetch(url, {cache: 'reload'})
    .then(r => (r && r.ok) ? cache.put(url, r) : null)
    .catch(() => null);
}

// Make sure every asset a page references is in the cache (no-op when present).
function warmAssets(html){
  return caches.open(CACHE).then(c => Promise.all(
    /* c.match مش caches.match: البحث في الكاش الجديد نفسه. لو الملف موجود في كاش
       قديم بس، caches.match بيلاقيه ويتخطى إضافته، وبعد activate الكاش القديم
       بيتمسح → الملف يبقى ناقص أوفلاين. */
    pageAssets(html).map(u => c.match(u).then(hit => hit ? null : putUrl(c, u)))
  ));
}

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    // 1) the pages, so the asset list matches the deploy that is live right now
    for (const p of PAGES) {
      try {
        const r = await fetch(p, {cache: 'reload'});
        if (r && r.ok) {
          const html = await r.clone().text();
          await c.put(p, r);
          for (const a of pageAssets(html)) SHELL.push(a);
        }
      } catch (_) {}
    }
    // 2) everything the pages need, plus the base shell
    const uniq = SHELL.filter((v, i) => SHELL.indexOf(v) === i);
    await Promise.all(uniq.map(u => putUrl(c, u)));
    await self.skipWaiting();
  })());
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

// What to answer when both the network and the cache miss.
// A navigation gets the friendly offline page; anything the page loads as code
// or style must fail as a real error so the page's own fallback can react.
function offlineAnswer(request){
  if (request.mode === 'navigate') return caches.match('offline.html');
  const d = request.destination;
  if (d === 'script' || d === 'style' || d === 'image' || d === 'font' || d === 'manifest') return Response.error();
  if (/\.(js|css|webp|png|jpe?g|gif|svg|woff2?)$/i.test(new URL(request.url).pathname)) return Response.error();
  return caches.match('offline.html');
}

function netFirst(e) {
  return fetch(e.request, {cache: 'no-cache'}).then(res => {
    if (res && res.ok) {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
    }
    return res;
  }).catch(() => caches.match(e.request).then(hit => hit || offlineAnswer(e.request)));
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
    .then(hit => hit || net.then(res => res || offlineAnswer(e.request)));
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
    // when offline. Only a real quality.html / lib.html navigation may fill the
    // page key (QA 2026-12-04: quality.html opened on the GSR game screen).
    const pageKey = PAGES.find(p => url.pathname.endsWith('/' + p)) || null;
    e.respondWith(
      fetch(e.request, {cache: 'no-cache'}).then(res => {
        if (res && res.ok && pageKey) {
          const copy = res.clone();
          const textCopy = res.clone();
          e.waitUntil(
            caches.open(CACHE)
              .then(c => c.put(pageKey, copy).catch(() => {}))
              .then(() => textCopy.text())
              .then(html => warmAssets(html))
              .catch(() => {})
          );
        }
        return res;
      }).catch(() => caches.match(e.request, {ignoreSearch: true})
        .then(hit => hit || (pageKey && caches.match(pageKey)) || caches.match('offline.html')))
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
