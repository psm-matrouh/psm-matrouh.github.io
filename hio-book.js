/* دليل مؤشرات أداء المستشفيات (HIO 2013) — كتاب ستاتيك في المكتبة (٢٨ ديسمبر)
   بيضيف زرار في شاشة المكتبة، ويفتح عارض صفحات: نص + بحث + التعريفات العربي ال٢٤ فوقه.
   مفيش أي كتابة في قاعدة البيانات، وكل حاجة من ملفين ستاتيك: hio-book.json و kpi-defs.json */
(function () {
  if (window.__hioBookLoaded) return;
  window.__hioBookLoaded = true;

  var BOOK = null, DEFS = null, ready = null;
  function load() {
    if (ready) return ready;
    ready = Promise.all([
      fetch('hio-book.json', { cache: 'force-cache' }).then(function (r) { return r.json(); }),
      fetch('kpi-defs.json', { cache: 'force-cache' }).then(function (r) { return r.json(); }).catch(function () { return { definitions: [] }; })
    ]).then(function (a) { BOOK = a[0]; DEFS = a[1]; return BOOK; });
    return ready;
  }

  var CSS = ''
    + '#hioFab{position:fixed;left:14px;bottom:86px;z-index:9990;background:#0b5c3b;color:#fff;border:0;border-radius:24px;'
    + 'padding:10px 16px;font:600 14px system-ui,"Segoe UI",Tahoma;box-shadow:0 6px 18px #0004;cursor:pointer;display:none}'
    + '#hioFab.show{display:block}'
    + '#hioOv{position:fixed;inset:0;background:#0b1f17cc;z-index:9995;display:none;padding:12px}'
    + '#hioOv.open{display:flex;align-items:center;justify-content:center}'
    + '#hioSheet{background:#fff;border-radius:14px;max-width:900px;width:100%;max-height:92vh;display:flex;flex-direction:column;overflow:hidden;'
    + 'font-family:system-ui,"Segoe UI",Tahoma}'
    + '#hioHd{background:#0b5c3b;color:#fff;padding:12px 14px;display:flex;align-items:center;gap:10px}'
    + '#hioHd b{font-size:15px}#hioHd small{opacity:.85;font-size:11.5px;display:block;font-weight:400}'
    + '#hioX{margin-inline-start:auto;background:#ffffff22;border:0;color:#fff;border-radius:8px;padding:6px 10px;cursor:pointer;font-size:16px}'
    + '#hioBar{display:flex;gap:8px;padding:10px 12px;border-bottom:1px solid #e6ece9;flex-wrap:wrap;align-items:center}'
    + '#hioQ{flex:1;min-width:160px;border:1px solid #cfdad5;border-radius:8px;padding:8px 10px;font:14px system-ui;direction:rtl}'
    + '.hioBtn{border:1px solid #cfdad5;background:#f6faf8;border-radius:8px;padding:7px 11px;cursor:pointer;font:13px system-ui}'
    + '.hioBtn.on{background:#0b5c3b;color:#fff;border-color:#0b5c3b}'
    + '#hioBody{padding:14px 16px;overflow:auto;line-height:1.65;font-size:14.5px;color:#16241d}'
    + '#hioBody .pg{direction:ltr;text-align:left;white-space:pre-wrap;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:13px}'
    + '#hioBody .pgrtl{direction:rtl;text-align:right;white-space:normal;font-family:system-ui,Tahoma}'
    + '#hioFoot{padding:9px 12px;border-top:1px solid #e6ece9;display:flex;gap:8px;align-items:center;font:13px system-ui;color:#3c5147}'
    + '.hioDef{border:1px solid #e6ece9;border-radius:10px;padding:10px 12px;margin:0 0 10px;background:#fbfdfc}'
    + '.hioDef h4{margin:0 0 4px;font-size:14px;color:#0b5c3b}'
    + '.hioDef .en{direction:ltr;text-align:left;font-size:12.5px;color:#546b60;margin:2px 0 6px}'
    + '.hioDef .ar{direction:rtl;text-align:right;font-size:13.5px}'
    + '#hioPgN{min-width:70px;text-align:center}';

  var page = 1, mode = 'pages', q = '', lang = 'ar';

  function el(t, a, h) {
    var e = document.createElement(t);
    if (a) for (var k in a) e.setAttribute(k, a[k]);
    if (h != null) e.innerHTML = h;
    return e;
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }

  function build() {
    var st = el('style'); st.textContent = CSS; document.head.appendChild(st);
    var fab = el('button', { id: 'hioFab', type: 'button' }, '📊 دليل مؤشرات الأداء (HIO 2013)');
    document.body.appendChild(fab);
    var ov = el('div', { id: 'hioOv' });
    ov.innerHTML = '<div id="hioSheet">'
      + '<div id="hioHd"><div><b>دليل مؤشرات أداء المستشفيات</b>'
      + '<small>HIO 2013 · نسخة عربية مترجمة صفحة بصفحة من النسخة الرسمية الإنجليزية · ' + (BOOK ? BOOK.pages.length : 0) + ' صفحة</small></div>'
      + '<button id="hioX" type="button">✕</button></div>'
      + '<div id="hioBar"><input id="hioQ" placeholder="ابحث في الكتاب… (مثال: bed occupancy)">'
      + '<button class="hioBtn on" id="hioMPages" type="button">الصفحات</button>'
      + '<button class="hioBtn" id="hioMDefs" type="button">التعريفات العربي</button>'
      + '<button class="hioBtn" id="hioLang" type="button">English</button></div>'
      + '<div id="hioBody"></div>'
      + '<div id="hioFoot"><button class="hioBtn" id="hioPrev" type="button">→ السابق</button>'
      + '<span id="hioPgN"></span>'
      + '<button class="hioBtn" id="hioNext" type="button">التالي ←</button>'
      + '<span style="margin-inline-start:auto">' + esc(BOOK && BOOK.source_url ? 'المصدر: HIO' : '') + '</span></div>'
      + '</div>';
    document.body.appendChild(ov);

    fab.addEventListener('click', function () { ov.classList.add('open'); render(); });
    ov.querySelector('#hioX').addEventListener('click', function () { ov.classList.remove('open'); });
    ov.addEventListener('click', function (e) { if (e.target === ov) ov.classList.remove('open'); });
    ov.querySelector('#hioQ').addEventListener('input', function (e) { q = e.target.value.trim().toLowerCase(); render(); });
    ov.querySelector('#hioMPages').addEventListener('click', function () { mode = 'pages'; syncMode(); render(); });
    ov.querySelector('#hioMDefs').addEventListener('click', function () { mode = 'defs'; syncMode(); render(); });
    ov.querySelector('#hioLang').addEventListener('click', function () { lang = (lang === 'ar' ? 'en' : 'ar'); this.textContent = (lang === 'ar' ? 'English' : 'عربي'); render(); });
    ov.querySelector('#hioPrev').addEventListener('click', function () { if (page > 1) { page--; render(); } });
    ov.querySelector('#hioNext').addEventListener('click', function () { if (BOOK && page < BOOK.pages.length) { page++; render(); } });
  }
  function syncMode() {
    document.querySelector('#hioMPages').classList.toggle('on', mode === 'pages');
    document.querySelector('#hioMDefs').classList.toggle('on', mode === 'defs');
  }

  function render() {
    var body = document.querySelector('#hioBody');
    if (!BOOK) { body.innerHTML = '<div class="hioDef">جارٍ تحميل الكتاب…</div>'; return; }
    if (mode === 'defs') {
      var ds = (DEFS && DEFS.definitions) || [];
      var html = '';
      for (var i = 0; i < ds.length; i++) {
        var d = ds[i];
        var hay = (d.term_ar || '') + ' ' + (d.term_en || '') + ' ' + (d.definition_ar || '') + ' ' + (d.definition_en || '');
        if (q && hay.toLowerCase().indexOf(q) < 0) continue;
        html += '<div class="hioDef"><h4>' + esc(d.term_ar || '') + (d.page ? ' · ص' + esc(d.page) : '') + '</h4>'
          + '<div class="en">' + esc(d.term_en || '') + '</div>'
          + '<div class="ar">' + esc(d.definition_ar || '') + '</div></div>';
      }
      body.innerHTML = html || '<div class="hioDef">مفيش تعريف مطابق للبحث.</div>';
      document.querySelector('#hioPgN').textContent = ds.length + ' تعريف';
      return;
    }
    var pg = BOOK.pages[page - 1] || { text: '' };
    var txt = (lang === 'ar' ? (pg.text_ar || pg.text) : (pg.text || '')) || '';
    if (q) {
      var low = txt.toLowerCase(), idx = low.indexOf(q);
      if (idx >= 0) {
        txt = txt.slice(Math.max(0, idx - 200), idx + 900);
        body.innerHTML = '<div class="pg">' + esc(txt) + '</div>';
        document.querySelector('#hioPgN').textContent = 'نتيجة في ص' + pg.page;
        return;
      }
      var hits = [];
      for (var j = 0; j < BOOK.pages.length; j++) {
        var _t=((BOOK.pages[j].text_ar||'')+' '+(BOOK.pages[j].text||'')).toLowerCase();
        if (_t.indexOf(q) >= 0) hits.push(BOOK.pages[j].page);
      }
      body.innerHTML = hits.length
        ? '<div class="pg">صفحات فيها «' + esc(q) + '»: ' + hits.join('، ') + '</div>'
        : '<div class="pg">مفيش نتيجة لـ «' + esc(q) + '» في الكتاب.</div>';
      document.querySelector('#hioPgN').textContent = hits.length + ' نتيجة';
      return;
    }
    body.innerHTML = '<div class="' + (lang === 'ar' ? 'pgrtl' : 'pg') + '">' + esc(txt) + '</div>';
    document.querySelector('#hioPgN').textContent = 'صفحة ' + page + ' من ' + BOOK.pages.length;
  }

  function showFab() {
    var fab = document.getElementById('hioFab');
    if (!fab) return;
    var ofl = document.getElementById('ofl');
    var vis = ofl && ofl.offsetParent !== null;
    fab.classList.toggle('show', !!vis);
  }

  load().then(function () {
    build();
    setInterval(showFab, 1200);
    showFab();
  }).catch(function () { /* مفيش كتاب: نسيب الشاشة زي ما هي */ });
})();
