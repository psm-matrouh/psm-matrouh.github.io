/* ٢٢ ديسمبر ٢٠٢٦ — إصلاح: الرجوع من صفحة داخل الموقع (الألعاب وغيرها اللي بتتفتح في تاب
   جديد) كان بيطلّع المستخدم من البرنامج. التاب الجديد مالوش علامة psmTabAuth، و boot()
   في app.min.js بيعمل تسجيل خروج ويمسح الجلسة من الجهاز. هنا بنعلّم التاب إنه جاي من صفحة
   داخل البرنامج قبل ما البرنامج يشتغل، فالجلسة بتفضل شغالة. مفيش أي تغيير في الشكل أو الوظائف. */
(function(){
  try{
    if(!/\/quality\.html$/.test(location.pathname))return;
    if(sessionStorage.getItem('psmTabAuth')==='1')return;
    var rf=document.referrer||'';
    if(rf.indexOf(location.origin+'/')!==0)return;
    var nm=rf.split('?')[0].split('#')[0].split('/').pop().toLowerCase();
    var ok=['gsr.html','spot.html','spot2.html','survival.html','quiz.html','quiz-play.html','mahkama.html','mahkama-play.html','minutes.html','policy.html','ramadan.html','ramadan-admin.html','survey.html','attendance.html','pe-survey.html','test.html'];
    if(ok.indexOf(nm)<0)return;
    sessionStorage.setItem('psmTabAuth','1');
    if(!sessionStorage.getItem('psmSessStart'))sessionStorage.setItem('psmSessStart',String(Date.now()));
  }catch(e){}
})();
/* مكوّن التاريخ العربي الموحّد: يوم / شهر / سنة + قراءة عربية.
   الاستخدام: PSM_DMY.cell({id:'rs_f', value:'2026-12-09'}) أو cell({attr:' data-due="12"', value:...})
   القيمة المحفوظة تفضل ISO في input مخفي بنفس id/السمة القديمة، فأي كود قديم بيقرأ .value يشتغل زي ما هو. */
(function () {
  if (window.PSM_DMY) return;
  var MNAR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var WD = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

  function pad(n) { return ('0' + n).slice(-2); }

  function isoOf(y, m, d) {
    y = parseInt(y, 10); m = parseInt(m, 10); d = parseInt(d, 10);
    if (!(y >= 1900 && y <= 2100) || !(m >= 1 && m <= 12) || !(d >= 1 && d <= 31)) return '';
    var t = new Date(Date.UTC(y, m - 1, d));
    if (t.getUTCFullYear() !== y || t.getUTCMonth() !== m - 1 || t.getUTCDate() !== d) return '';
    return y + '-' + pad(m) + '-' + pad(d);
  }

  /* عرض عربي موحّد: 9 ديسمبر 2026 (والشكل الكامل: الأربعاء، 9 ديسمبر 2026) */
  function ar(v, full) {
    var iso = String(v == null ? '' : v).slice(0, 10);
    var p = iso.split('-');
    if (p.length !== 3 || p[0].length !== 4) return iso || '—';
    var y = parseInt(p[0], 10), m = parseInt(p[1], 10), d = parseInt(p[2], 10);
    var mi = MNAR[m - 1] || '';
    var out = d + ' ' + mi + ' ' + y;
    if (full) {
      var t = new Date(Date.UTC(y, m - 1, d));
      var w = WD[t.getUTCDay()];
      if (w) out = w + '، ' + out;
    }
    return out;
  }

  function cell(o) {
    o = o || {};
    var iso = String(o.value || '').slice(0, 10);
    var y = iso ? iso.slice(0, 4) : '';
    var m = iso ? String(parseInt(iso.slice(5, 7), 10)) : '';
    var d = iso ? String(parseInt(iso.slice(8, 10), 10)) : '';
    var hid = (o.id ? ' id="' + o.id + '"' : '') + (o.attr || '') + (o.cls ? ' class="' + o.cls + '"' : '');
    var sel = '<option value="">—</option>' + MNAR.map(function (n, k) {
      var v = String(k + 1);
      return '<option value="' + v + '"' + (m === v ? ' selected' : '') + '>' + n + '</option>';
    }).join('');
    var sm = !!o.sm;
    var fs = sm ? 11.5 : 14, pw = sm ? '3px 2px' : '7px 4px';
    return '<div class="psm_dmy" style="display:flex;gap:5px;align-items:flex-end;flex-wrap:nowrap;direction:rtl">' +
      '<div style="flex:0 0 ' + (sm ? 46 : 62) + 'px"><input type="number" inputmode="numeric" min="1" max="31" class="psm_dd" value="' + d + '" placeholder="يوم" title="اليوم" style="width:100%;padding:' + pw + ';text-align:center;font-size:' + fs + 'px;border:1px solid #cdd8e8;border-radius:8px"></div>' +
      '<div style="flex:1 1 ' + (sm ? 74 : 96) + 'px;min-width:' + (sm ? 70 : 92) + 'px"><select class="psm_mm" title="الشهر" style="width:100%;padding:' + pw + ';font-size:' + fs + 'px;border:1px solid #cdd8e8;border-radius:8px">' + sel + '</select></div>' +
      '<div style="flex:0 0 ' + (sm ? 58 : 74) + 'px"><input type="number" inputmode="numeric" min="1900" max="2100" class="psm_yy" value="' + y + '" placeholder="سنة" title="السنة" style="width:100%;padding:' + pw + ';text-align:center;font-size:' + fs + 'px;border:1px solid #cdd8e8;border-radius:8px"></div>' +
      '<input type="hidden"' + hid + ' value="' + iso + '">' +
      '<div class="psm_derr" style="display:none;font-size:11.5px;font-weight:700;color:#a42222;background:#fdeaea;border-radius:8px;padding:4px 7px;margin-top:4px;line-height:1.4"></div>' +
      '</div>';
  }

  function sync(box) {
    if (!box) return '';
    var dd = box.querySelector('.psm_dd'), mm = box.querySelector('.psm_mm'), yy = box.querySelector('.psm_yy');
    var hid = box.querySelector('input[type=hidden]'), err = box.querySelector('.psm_derr');
    if (!dd || !mm || !yy || !hid) return hid ? hid.value : '';
    var iso = isoOf(yy.value, mm.value, dd.value);
    hid.value = iso;
    if (err) {
      var touched = (dd.value !== '' || mm.value !== '');
      if (!iso && touched) {
        var msg;
        if (!yy.value || String(yy.value).length !== 4) msg = 'السنة لازم 4 أرقام';
        else if (mm.value === '') msg = 'اختر الشهر';
        else if (dd.value === '') msg = 'اكتب اليوم';
        else msg = 'التاريخ غير موجود (' + dd.value + ' ' + (MNAR[(parseInt(mm.value, 10) || 1) - 1]) + ' ' + yy.value + ')';
        err.textContent = msg;
        err.style.display = 'block';
        box.style.outline = '';
      } else {
        err.style.display = 'none';
      }
    }
    return iso;
  }

  function val(el) {
    if (!el) return '';
    if (el.classList && el.classList.contains('psm_dmy')) return sync(el);
    var box = el.closest ? el.closest('.psm_dmy') : null;
    if (box) return sync(box);
    return el.value || '';
  }

  function syncAll(root) {
    (root || document).querySelectorAll('.psm_dmy').forEach(sync);
  }

  document.addEventListener('input', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('.psm_dmy') : null;
    if (b) sync(b);
  }, true);
  document.addEventListener('change', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('.psm_dmy') : null;
    if (b) sync(b);
  }, true);

  /* اختيار شهر عربي: <select> بنفس id/class القديم وقيمة ISO (YYYY-MM) */
  function month(o) {
    o = o || {};
    var v = String(o.value || '').slice(0, 7);
    var now = new Date(), cy = now.getFullYear(), cm = now.getMonth();
    var opts = [], seen = {};
    function add(y, m) {
      var k = y + '-' + pad(m + 1);
      if (seen[k]) return; seen[k] = 1;
      opts.push([k, MNAR[m] + ' ' + y]);
    }
    for (var i = -18; i <= 6; i++) { var t = new Date(cy, cm + i, 1); add(t.getFullYear(), t.getMonth()); }
    if (v && !seen[v]) { var p = v.split('-'); add(parseInt(p[0], 10), parseInt(p[1], 10) - 1); }
    opts.sort(function (a, b) { return a[0] < b[0] ? -1 : 1; });
    var at = (o.id ? ' id="' + o.id + '"' : '') + (o.cls ? ' class="' + o.cls + '"' : '') + (o.style ? ' style="' + o.style + '"' : '');
    var blank = v ? '' : '<option value="" selected>كل الشهور</option>';
    return '<select' + at + ' data-psm-month="1">' + blank + opts.map(function (x) {
      return '<option value="' + x[0] + '"' + (x[0] === v ? ' selected' : '') + '>' + x[1] + '</option>';
    }).join('') + '</select>';
  }


  /* ---------- موحّد: تاريخ اليوم والشهر الحالي بالتوقيت المحلي (مصر) ---------- */
  function todayISO(){
    try{var p=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());return p}
    catch(e){var t=new Date();return t.getFullYear()+'-'+pad(t.getMonth()+1)+'-'+pad(t.getDate())}
  }
  function curMonth(){return todayISO().slice(0,7)}
  function dayOf(v){
    if(v==null||v==='')return '';
    var s=String(v);
    if(/^\d{4}-\d{2}-\d{2}/.test(s))return s.slice(0,10);
    try{return new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(s))}
    catch(e){return ''}
  }
  function disp(v){return ar(dayOf(v))}
  function dispFull(v){return ar(dayOf(v),true)}

  window.PSM_DMY = { month: month, cell: cell, iso: isoOf, ar: ar, val: val, sync: sync, syncAll: syncAll, months: MNAR, todayISO: todayISO, curMonth: curMonth, dayOf: dayOf, disp: disp, dispFull: dispFull };
})();
