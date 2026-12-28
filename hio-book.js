/* دليل مؤشرات أداء المستشفيات (HIO 2013) — الكتاب الخامس جوه مكتبة المعايير (٢٨ ديسمبر)
   بند في نفس قائمة الكتب (#gms) وبيعرض صفحاته في نفس مساحة العرض (#gt).
   مفيش إشعار ولا زرار ولا تاب منفصل. مفيش كتابة في قاعدة البيانات: hio-book.json ستاتيك. */
(function () {
  if (window.__hioBookLoaded) return;
  window.__hioBookLoaded = true;

  var BOOK = null, ready = null, VAL = '__HIO__', LABEL = 'دليل مؤشرات الأداء (HIO 2013)', want = false;

  function load() {
    if (ready) return ready;
    ready = fetch('hio-book.json', { cache: 'force-cache' }).then(function (r) { return r.json(); })
      .then(function (j) { BOOK = j; return BOOK; });
    return ready;
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }

  function render(q) {
    var gt = document.getElementById('gt');
    if (!gt || !BOOK) return;
    var pages = BOOK.pages || [];
    var needle = String(q || '').trim().toLowerCase();
    var list = pages.filter(function (p) {
      if (!needle) return true;
      return (String(p.text_ar || '') + ' ' + String(p.text || '') + ' ص' + p.page).toLowerCase().indexOf(needle) >= 0;
    });
    var html = '<div style="padding:8px 4px 10px;color:#556;font-size:13px">'
      + esc(LABEL) + ' — ' + list.length + ' صفحة'
      + '<input id="hioQ" placeholder="بحث داخل الدليل (عربي أو إنجليزي)" value="' + esc(q || '') + '" '
      + 'style="display:block;width:100%;margin-top:8px;border:1px solid #cfdad5;border-radius:8px;padding:8px 10px;font:14px system-ui;direction:rtl">'
      + '</div>';
    list.forEach(function (p) {
      var ar = String(p.text_ar || '').trim(), en = String(p.text || '').trim();
      html += '<details class="std" style="margin:6px 0">'
        + '<summary style="cursor:pointer;font-weight:700">ص' + p.page + (ar ? ' — ' + esc(ar.split('\n')[0].slice(0, 70)) : '') + '</summary>'
        + (ar ? '<div dir="rtl" style="text-align:right;white-space:pre-wrap;line-height:1.7;margin:6px 0">' + esc(ar) + '</div>' : '')
        + (en ? '<div dir="ltr" style="text-align:left;white-space:pre-wrap;line-height:1.6;font-size:12.5px;color:#546b60;margin:6px 0">' + esc(en) + '</div>' : '')
        + '</details>';
    });
    gt.innerHTML = html;
    var box = document.getElementById('hioQ');
    if (box) {
      box.addEventListener('input', function () { render(box.value); });
      if (q) { box.focus(); box.setSelectionRange(box.value.length, box.value.length); }
    }
  }

  function inject() {
    var sel = document.getElementById('gms');
    if (!sel) return false;
    if (!sel.querySelector('option[value="' + VAL + '"]')) {
      var o = document.createElement('option');
      o.value = VAL; o.textContent = LABEL;
      sel.appendChild(o);
      sel.addEventListener('change', function () {
        want = (sel.value === VAL);
        if (want) render('');
      });
    }
    return true;
  }

  function tick() {
    if (!inject()) return;
    var sel = document.getElementById('gms');
    if (!sel || !BOOK) return;
    if (!want) return;
    /* المكتبة بترجّع القايمة لقيمة الكتاب القديم: نرجّع اختيارنا ونعرض الدليل */
    if (sel.value !== VAL) sel.value = VAL;
    var gt = document.getElementById('gt');
    if (gt && !gt.querySelector('#hioQ')) render('');
  }

  load().then(function () { inject(); setInterval(tick, 900); }).catch(function () { /* مفيش كتاب */ });
})();
