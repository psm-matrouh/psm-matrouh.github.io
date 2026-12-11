/* PSM Matrouh service worker — offline-first app shell.
   - First open: downloads the whole app shell once, with a visible progress report
     to the page ("جاري تجهيز البرنامج"), then serves it instantly from the device.
   - Updates never apply mid-work: a new version waits until the user taps the update
     bar, then SKIP_WAITING + reload.
   - Caches ONLY same-origin static files. Supabase, Drive, Apps Script and auth are
     never cached and always go to the network. */
const VER = '20261212q';
/* اسم الكاش ثابت: كل ملف بيتغيّر رابطه (?v=) لما يتغيّر، فالملفات القديمة بتتشال
   والملفات اللي ما اتغيرتش مش بتتنزّل تاني مع كل تحديث. */
const CACHE = 'psm-shell-v2';

/* phase 1 = the shell the login screen and every in-app page needs */
const CORE = [
  'quality.html',
  'offline.html',
  'lib.html',
  'manifest.webmanifest',
  'vendor/supabase-2.min.js?v=' + VER,
  'gahar_map.js?v=' + VER,
  'dmy.js?v=' + VER,
  'app.js?v=' + VER,
  'ach.js?v=' + VER,
  'sections.js?v=' + VER,
  'minutes_tab.js',
  'offlib.js?v=20261212a',
  'fonts/cairo-arabic.woff2',
  'fonts/cairo-latin.woff2',
  'logo.jpg',
  'splash-logo.webp',
  '1-login-bg-A2-desktop-b98c741f.jpg',
  'ico-ok.png',
  'ico-no.png',
  'ico-oh.png',
  'icon-192.png',
  'apple-touch-icon.png'
];

/* phase 2 = the standalone pages (games, minutes, forms). Best effort, in the
   background, so the first open is not held up by them. */
const EXTRA = [
  'index.html',
  'minutes.html',
  'attendance.html',
  'survey.html',
  'quiz.html',
  'quiz-play.html',
  'mahkama.html',
  'mahkama-play.html',
  'mahkama.js',
  'mahkama-cases.json',
  'gsr.html',
  't.html',
  'survival.html',
  'spot.html',
  'spot2.html',
  'test.html',
  'policy.html',
  'minutes_docx.js',
  'policy-report.js',
  'policy-demo.js',
  'ask.js',
  '34-survival-bank.js',
  '35-survival-bank.js',
  'gsr-img.js'
];

const PROG = { phase: 'idle', done: 0, total: CORE.length + EXTRA.length, bytes: 0, coreDone: 0, coreTotal: CORE.length };

function tell(msg) {
  try {
    self.clients.matchAll({ includeUncontrolled: true, type: 'window' }).then(function (cs) {
      cs.forEach(function (c) { try { c.postMessage(msg); } catch (e) {} });
    });
  } catch (e) {}
}

async function grab(cache, url) {
  const req = new Request(url, { cache: 'no-cache', credentials: 'same-origin' });
  const res = await fetch(req);
  if (!res || !res.ok) throw new Error('bad ' + url + ' ' + (res && res.status));
  const buf = await res.arrayBuffer();
  const copy = new Response(buf, { status: res.status, statusText: res.statusText, headers: res.headers });
  await cache.put(url, copy);
  return buf.byteLength;
}

const KEEP = {};
CORE.concat(EXTRA).forEach(function (u) { KEEP[u] = 1; });
async function prune(cache) {
  try {
    const keys = await cache.keys();
    for (const k of keys) {
      const u = new URL(k.url);
      const rel = u.pathname.replace(self.location.pathname.replace(/[^/]*$/, ''), '') + u.search;
      if (u.search.indexOf('v=') >= 0 && !KEEP[rel]) await cache.delete(k);
    }
  } catch (e) {}
}

async function precache(list) {
  const cache = await caches.open(CACHE);
  for (let i = 0; i < list.length; i++) {
    const url = list[i];
    try {
      const hit = await cache.match(url);
      if (!hit) {
        PROG.bytes += await grab(cache, url);
      }
    } catch (e) {
      /* a missing optional file must not break the install */
    }
    PROG.done++;
    if (list === CORE) PROG.coreDone = PROG.done;
    tell({ type: 'psm-prep', phase: PROG.phase, done: PROG.done, total: PROG.total, bytes: PROG.bytes, coreDone: PROG.coreDone, coreTotal: PROG.coreTotal });
  }
}

self.addEventListener('install', function (e) {
  PROG.phase = 'core';
  e.waitUntil(
    precache(CORE)
      .then(function () {
        /* first install: nothing to replace, take over at once.
           an update (there is an active worker): wait for the user to tap the update bar */
        if (!self.registration.active) return self.skipWaiting();
      })
      .then(function () { return caches.open(CACHE).then(prune); })
      .then(function () {
        PROG.phase = 'ready';
        tell({ type: 'psm-prep-done', phase: 'core', bytes: PROG.bytes, done: PROG.done, total: PROG.total });
      })
      .catch(function () { PROG.phase = 'ready'; })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.filter(function (k) { return k !== CACHE && k.indexOf('psm-shell') === 0; }).map(function (k) { return caches.delete(k); }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('message', function (e) {
  const d = e.data || {};
  if (d.type === 'PSM_SKIP_WAITING') { self.skipWaiting(); return; }
  if (d.type === 'PSM_PREP_STATUS') {
    tell({ type: 'psm-prep', phase: PROG.phase, done: PROG.done, total: PROG.total, bytes: PROG.bytes, coreDone: PROG.coreDone, coreTotal: PROG.coreTotal });
    return;
  }
  if (d.type === 'PSM_PREP_EXTRA') {
    if (PROG.phase === 'extra' || PROG.phase === 'done') return;
    PROG.phase = 'extra';
    precache(EXTRA).then(function () {
      PROG.phase = 'done';
      tell({ type: 'psm-prep-done', phase: 'extra', bytes: PROG.bytes, done: PROG.done, total: PROG.total });
    }).catch(function () { PROG.phase = 'done'; });
  }
});

const SHELLSET = {};
CORE.concat(EXTRA).forEach(function (u) { SHELLSET[u.split('?')[0]] = 1; });

self.addEventListener('fetch', function (e) {
  const req = e.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;   /* Supabase / Drive / CDN: never touched */

  /* page navigations: fresh HTML when online (so a deploy is picked up), cached copy offline */
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req, { cache: 'no-cache' }).then(function (res) {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(url.pathname.endsWith('/quality.html') ? 'quality.html' : req, copy); }).catch(function () {});
        }
        return res;
      }).catch(function () {
        return caches.match(req, { ignoreSearch: true })
          .then(function (hit) { return hit || caches.match('quality.html') || caches.match('offline.html'); });
      })
    );
    return;
  }

  const path = url.pathname.replace(/^.*\//, '');
  const key = url.pathname.replace(self.location.pathname.replace(/[^/]*$/, ''), '');

  /* app shell: instant from the device, refreshed in the background */
  if (SHELLSET[key] || SHELLSET[path]) {
    e.respondWith(
      caches.match(req, { ignoreSearch: false }).then(function (hit) {
        const net = fetch(req).then(function (res) {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then(function (c) { c.put(req, copy); }).catch(function () {});
          }
          return res;
        }).catch(function () { return null; });
        if (hit) { e.waitUntil(net); return hit; }
        return net.then(function (res) { return res || caches.match('offline.html'); });
      })
    );
    return;
  }
  /* anything else on our own origin: plain network, no interception */
});
