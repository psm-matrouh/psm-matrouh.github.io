/* ---- تحديث إجباري (٢٨ ديسمبر): لو version.json مختلف عن المضمّن هنا، نمسح الكاش والـSW ونعمل reload مرة ---- */
(function(){
 try{
  var V='22';
  if(sessionStorage.getItem('psm_reload_for')===V)return;
  fetch('version.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.json()}).then(function(j){
   if(!j||String(j.v)===V)return;
   sessionStorage.setItem('psm_reload_for',String(j.v));
   var p=[];
   try{ if(window.caches)p.push(caches.keys().then(function(ks){return Promise.all(ks.map(function(k){return caches.delete(k)}))})); }catch(e){}
   try{ if(navigator.serviceWorker&&navigator.serviceWorker.getRegistrations)p.push(navigator.serviceWorker.getRegistrations().then(function(rs){return Promise.all(rs.map(function(r){return r.unregister()}))})); }catch(e){}
   Promise.all(p).then(function(){location.reload()}).catch(function(){location.reload()});
  }).catch(function(){});
 }catch(e){}
})();

/* ---- stable GAHAR manual list independent of cached book content ---- */
(function(){
  var BOOKS=[
    {id:'c4fe4146-5342-484c-841f-8da3c0050353',name_ar:'دليل الاعتماد المبدئي - المستشفيات',version:'2025-Provisional',facility_type:'hospital'},
    {id:'7e276102-bfe0-4e18-aefa-eecc4e6aa566',name_ar:'دليل الاعتماد المبدئي - الرعاية الأولية',version:'2025-Provisional',facility_type:'phc'},
    {id:'a7f3c1d2-6b4e-4c8a-9d21-3f5b8c0e7a10',name_ar:'دليل معايير الرعاية الأولية',version:'2025',facility_type:'phc'},
    {id:'1840dcea-feab-4acd-b0d9-a3a76b7229a4',name_ar:'دليل معايير المستشفيات 2025',version:'2025-EOC',facility_type:'hospital'}
  ];
  function install(){
    try{
      if(typeof PAGES==='undefined'||!PAGES||typeof PAGES.gahar!=='function'||typeof PSMLIB==='undefined'||!PSMLIB)return false;
      var original=PAGES.gahar;
      if(original.__gaharFixedManuals)return true;
      var wrapped=async function(){
        try{
          var meta=await PSMLIB.meta()||{};
          var current=Array.isArray(meta.manuals)?meta.manuals:[];
          var same=current.length===BOOKS.length&&BOOKS.every(function(book,i){
            var item=current[i];
            return item&&item.id===book.id&&item.name_ar===book.name_ar&&item.version===book.version&&item.facility_type===book.facility_type;
          });
          if(!same){meta.manuals=BOOKS.map(function(book){return Object.assign({},book)});await PSMLIB.setMeta(meta)}
        }catch(e){}
        return original.apply(this,arguments);
      };
      wrapped.__gaharFixedManuals=true;
      PAGES.gahar=wrapped;
      return true;
    }catch(e){return false}
  }
  if(!install()){
    var tries=0,timer=setInterval(function(){if(install()||++tries>=120)clearInterval(timer)},100);
  }
})();





/* ---- library selector: whole-library option + neutral start (v1) ---- */
(function(){
  var ALL='__ALL__';
  var LABEL='كل كتب جهار ٢٠٢٥';
  var PH='اختر كتاباً من القائمة';
  var done=false;
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return c==='&'?'&amp;':c==='<'?'&lt;':c==='>'?'&gt;':c==='"'?'&quot;':'&#39;'});}
  function mname(sel,mid){ if(!sel)return ''; for(var i=0;i<sel.options.length;i++){ if(sel.options[i].value===mid) return sel.options[i].textContent; } return ''; }
  function renderAll(){
    var gt=document.getElementById('gt'); if(!gt) return;
    var C=window._gcache||{};
    var sel=document.getElementById('gms');
    var order=[];
    if(sel){ for(var i=0;i<sel.options.length;i++){ var v=sel.options[i].value; if(v&&v!==ALL&&C[v]) order.push(v); } }
    if(!order.length) order=Object.keys(C);
    if(!order.length){ gt.innerHTML='<div class="empty" style="padding:16px;color:#556">جاري تحميل الكتب…</div>'; if(window.__libLoad) window.__libLoad(renderAll); return; }
    var total=0; order.forEach(function(k){ total+=((C[k]||{}).st||[]).length; });
    var html='<div style="padding:8px 4px 10px;color:#556;font-size:13px">كل الكتب — '+total+' معيار</div>';
    order.forEach(function(mid){
      var m=C[mid]; if(!m) return;
      html+='<details style="margin:6px 0"><summary style="font-weight:800;cursor:pointer">'+esc(mname(sel,mid)||'كتاب')+' <span class="badge">'+((m.st||[]).length)+'</span></summary><div class="cb">';
      (m.ch||[]).forEach(function(c){
        var ss=(m.st||[]).filter(function(s){return s.chapter_id===c.id});
        html+='<details data-c="'+esc(c.id)+'" style="margin:4px 0"><summary style="cursor:pointer">'+esc(c.code)+' – '+esc(c.name_ar||'')+' <span class="badge">'+ss.length+'</span></summary><div class="cb">';
        ss.forEach(function(s){ html+='<div class="std">'+(window.GMAP?GMAP.codeHtml(/الأولية/.test(mname(sel,mid))?'phc':'hospital',s):'<b>'+esc(s.code)+'</b>')+' '+(s.is_mandatory?'<span class="badge r">إلزامي</span>':'')+'<div>'+esc(s.text_ar||'')+'</div></div>'; });
        html+='</div></details>';
      });
      html+='</div></details>';
    });
    gt.innerHTML=html;
  }
  function tick(){
    var sel=document.getElementById('gms'); var gt=document.getElementById('gt');
    if(!sel||!gt){ done=false; return; }
    if(!sel.getAttribute('data-lib')){
      sel.setAttribute('data-lib','1');
      var ph=document.createElement('option'); ph.value=''; ph.textContent=PH; ph.disabled=true;
      var all=document.createElement('option'); all.value=ALL; all.textContent=LABEL;
      var hadValue=!!sel.value;
      sel.insertBefore(all, sel.firstChild);
      sel.insertBefore(ph, sel.firstChild);
      if(!hadValue) ph.selected=true;
      sel.addEventListener('change', function(){ if(sel.value===ALL){ renderAll(); } });
    }
    if(!done){
      done=true;
      sel.value='';
      gt.innerHTML='<div class="empty" style="padding:16px;color:#556;line-height:1.9">اختر كتاباً من القائمة بالأعلى، أو «'+LABEL+'» لعرض كل المعايير.</div>';
    }
  }
  setInterval(function(){ try{ tick(); }catch(e){} }, 200);
})();
(function(){
const V='20261201c';
const SECS=[
 {id:'s1',sh:'السياسات',ic:'🗂️',t:'تنظيم العمل وتطوير السياسات',p:'مراجعة دورية للسياسات حتى تواكب أحدث معايير الجودة، مع توضيح الأدوار والمسؤوليات وتدريب الكوادر الطبية ومتابعة النتائج.',tags:['تحديث مستمر','هيكل تنظيمي واضح','تهيئة الكوادر'],img:'policies'},
 {id:'s1b',sh:'الجاهزية والاعتماد',ic:'🏅',t:'الجاهزية والاعتماد لمعايير جهار',p:'تقدمت منشآتنا الصحية في الاستعداد لمعايير الهيئة العامة للاعتماد والرقابة الصحية (جهار)، ووصل عدد أكبر منها إلى مرحلة الاعتماد والتجهيز، بينما تستعد منشآت أخرى لزيارة التقييم.',tags:['جاهزية المنشآت','اعتماد وتجهيز','زيارات التقييم'],img:'accred'},
 {id:'s2',sh:'التحسين المستمر',ic:'🔄',t:'محرك التحسين المستمر FOCUS-PDCA',p:'فرق سلامة نشطة في المستشفيات والإدارات الصحية تجتمع شهرياً لمتابعة الإجراءات، وتنفذ مشروعات التحسين بمنهجية FOCUS-PDCA.',tags:['فرق السلامة','اجتماعات شهرية','تدريب مكثف'],img:'focus'},
 {id:'s3',sh:'الابتكار والتلعيب',ic:'🎮',t:'الابتكار في نشر ثقافة السلامة',p:'نحوّل التعلم إلى لعبة. مسابقة «نجم السلامة الرمضاني» وتحدي الفيديو الأسبوعي «اكتشف الخطأ» يشجعان الكوادر على التقاط الخطأ وربطه بالمعيار الصحيح.',tags:['التلعيب Gamification','مسابقة رمضانية','فيديو أسبوعي'],img:'gamification',img2:'challenge',cap2:'تحدي جهار 2025: أربع محطات تغطي تعريف المريض، مخاطر السقوط، النتائج الحرجة، والإنعاش القلبي الرئوي.'},
 {id:'s4',sh:'حملة 365',ic:'♾️',t:'حملة 365 يوم سلامة',p:'حملة مستمرة طوال العام: أنشطة توعوية يومية ورسائل مبسطة داخل المنشآت وفيديوهات قصيرة، لرفع الوعي وبناء الثقة بين المريض والمنظومة.',tags:['توعية يومية','رسائل مبسطة','فيديوهات قصيرة'],img:'campaign365'},
 {id:'s5',sh:'الإبلاغ OVR',ic:'📲',t:'السرعة والشفافية في الإبلاغ عن الأحداث OVR',p:'خدمة إبلاغ إلكترونية عن الأحداث العارضة تعمل بمسح رمز سريع من الهاتف. فُعّلت في مستشفيات مطروح العام والنجيلة والحمام ومارينا، والتعميم جارٍ.',tags:['إبلاغ لحظي','أدوية ومعدات ودم','تعميم جارٍ'],img:'ovr',phone:true},
 {id:'s6',sh:'مؤشرات الأداء',ic:'📈',t:'مؤشرات الأداء KPIs',p:'قياس دقيق يدعم القرار: سقوط المرضى، الإبلاغ عن النتائج الحرجة، فريق الاستجابة السريعة، والأوامر الشفوية. وتُجمع البيانات من الأقسام عبر استمارات إلكترونية.',tags:['سقوط المرضى','النتائج الحرجة','RRT','الأوامر الشفوية'],img:'kpi'},
 {id:'s7',sh:'ثقافة السلامة',ic:'🌐',t:'النظام البيئي لثقافة السلامة',p:'الإنجاز الحقيقي أن تعمل المبادرات معاً كمنظومة واحدة: تمكين المريض، وتمكين تقني، وتمكين معرفي، وتفاعل ثقافي، يشارك فيها الجميع.',tags:['تمكين المريض','تمكين تقني','تمكين معرفي','تفاعل ثقافي'],img:'ecosystem'}
];
const css=`
.ach-hero{background:linear-gradient(120deg,var(--navy),var(--blue2));color:#fff;border-radius:22px;padding:22px 24px;margin-bottom:18px;box-shadow:0 10px 28px #1b4fa340;position:relative;overflow:hidden}
.ach-hero:after{content:"";position:absolute;inset-inline-start:-40px;top:-40px;width:180px;height:180px;border-radius:50%;background:radial-gradient(#f3cf6a55,transparent 70%)}
.ach-hero h3{font-size:22px;font-weight:800;position:relative}.ach-hero p{opacity:.92;margin-top:6px;font-size:14px;line-height:1.9;position:relative;max-width:760px}
.ach-chips{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:18px}
.ach-chips a{background:#fff;border:1px solid #e3ebf8;border-radius:20px;padding:6px 14px;font-size:13px;font-weight:700;color:var(--blue);cursor:pointer;box-shadow:0 3px 10px #1b4fa310;transition:.12s}
.ach-chips a:active{transform:scale(.96)}
.ach-card{background:#fff;border-radius:var(--r);border:1px solid #e3ebf8;box-shadow:0 6px 20px #1b4fa31a;margin-bottom:18px;overflow:hidden;display:grid;grid-template-columns:1.05fr 1fr;scroll-margin-top:12px}
.ach-card.alt .ach-tx{order:2}
.ach-tx{padding:22px 24px;display:flex;flex-direction:column;justify-content:center}
.ach-n{display:flex;align-items:center;gap:10px;margin-bottom:10px}
.ach-n b{width:38px;height:38px;border-radius:12px;background:linear-gradient(180deg,var(--blue2),var(--blue));color:#fff;display:flex;align-items:center;justify-content:center;font-size:19px;flex:none}
.ach-tx h3{color:var(--navy);font-size:18px;font-weight:800;line-height:1.5}
.ach-tx p{color:var(--ink);line-height:2;font-size:14.5px}
.ach-tags{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}
.ach-im{background:#eef3fc;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:12px}
.ach-im img,.ach-comm img{cursor:zoom-in}.ach-im img{width:100%;height:auto;display:block;border-radius:14px;box-shadow:0 6px 18px #0f327033}
.ach-im.ph img{max-width:230px}
.ach-im small{color:var(--mut);font-size:12.5px;line-height:1.8;text-align:center}
.ach-comm{background:#fff;border-radius:var(--r);border:1px solid #e3ebf8;box-shadow:0 6px 20px #1b4fa31a;overflow:hidden;margin-bottom:18px}
.ach-comm img{width:100%;max-height:430px;object-fit:cover;object-position:center 30%;display:block}
.ach-comm .cb{padding:18px 22px}
.ach-comm h3{color:var(--navy);font-size:18px;font-weight:800;margin-bottom:6px}
.ach-comm p{line-height:2;font-size:14.5px}
.ach-ppl{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
.ach-ppl div{flex:1 1 220px;background:var(--bg);border:1px solid #e3ebf8;border-radius:14px;padding:10px 14px;font-size:13px;color:var(--mut)}
.ach-ppl b{display:block;color:var(--navy);font-size:14.5px;margin-top:2px}
@media(max-width:820px){.ach-card{grid-template-columns:1fr}.ach-card.alt .ach-tx{order:0}.ach-tx{padding:16px 16px 14px}.ach-hero{padding:16px}.ach-hero h3{font-size:18px}.ach-im.ph img{max-width:200px}.ach-chips{flex-wrap:nowrap;overflow-x:auto;padding-bottom:4px}.ach-chips a{white-space:nowrap}}
`;
if(!document.getElementById('achCss')){const s=document.createElement('style');s.id='achCss';s.textContent=css;document.head.appendChild(s)}
const im=n=>`achv/${n}.jpg?v=${V}`;
window.achZoom=src=>openModal(`<img src="${src}" style="width:100%;max-height:78vh;object-fit:contain;border-radius:14px;display:block" loading="lazy" decoding="async"><button class="btn ghost" style="margin-top:10px;width:100%" onclick="closeModal()">إغلاق</button>`);
PAGES.ach=function(){
  const secs=SECS.map((s,i)=>`<section class="ach-card${i%2?' alt':''}" id="ach_${s.id}">
   <div class="ach-tx"><div class="ach-n"><b>${esc(s.ic)}</b><h3>${esc(s.t)}</h3></div><p>${esc(s.p)}</p><div class="ach-tags">${s.tags.map(t=>`<span class="badge">${esc(t)}</span>`).join('')}</div></div>
   <div class="ach-im${s.phone?' ph':''}"><img src="${im(s.img)}" alt="${esc(s.t)}" loading="lazy" onclick="achZoom(this.src)">${s.img2?`<img src="${im(s.img2)}" alt="" loading="lazy" onclick="achZoom(this.src)"><small>${esc(s.cap2)}</small>`:''}</div></section>`).join('');
  $('#main').innerHTML=title('إنجازات إدارة سلامة المرضى بمطروح')+
  `<div class="ach-hero"><h3>سلامة المرضى أولوية، وهذه خطواتنا</h3><p>سبع محطات تلخص عمل إدارة سلامة المرضى بمطروح: من تنظيم العمل وتطوير السياسات إلى بناء ثقافة سلامة يشارك فيها المجتمع كله.</p></div>
   <div class="ach-chips">${SECS.map((s,i)=>`<a onclick="document.getElementById('ach_${esc(s.id)}').scrollIntoView({behavior:'smooth',block:'start'})">${esc(s.ic)} ${esc(s.sh)}</a>`).join('')}<a onclick="document.getElementById('ach_comm').scrollIntoView({behavior:'smooth',block:'start'})">🤝 المشاركة المجتمعية</a></div>
   ${secs}
   <section class="ach-comm" id="ach_comm"><img src="${im('community')}" alt="المشاركة المجتمعية" loading="lazy" onclick="achZoom(this.src)"><div class="cb"><h3>المشاركة المجتمعية</h3><p>المنظومة الصحية جزء من نسيج مطروح. نمد الرعاية إلى ما وراء أسوار المستشفيات، ونكرّم الشركاء الذين يصنعون معنا هذا النجاح.</p>
   <div class="ach-ppl"><div>وكيل وزارة الصحة بمطروح<b>د/ محمد يحيى بدران</b></div><div>مدير إدارة سلامة المرضى<b>د/ ليلي صلاح عباس</b></div></div></div></section>`;
};
try{const GM=window.MODS;if(Array.isArray(GM)&&!GM.some(m=>m[0]==='ach'))GM.splice(1,0,['ach','🏆','إنجازات سلامة المرضى بمطروح'])}catch(e){}
try{const _ma=modAllowed;modAllowed=k=>k==='ach'?!!(me&&isHQ()):_ma(k)}catch(e){}
if(!NAV.some(n=>n[0]==='ach')){const at=NAV.findIndex(n=>n[0]==='dir');NAV.splice(at<0?1:at+1,0,['ach','🏆','إنجازات إدارة سلامة المرضى بمطروح',isHQ])}
if(typeof me!=='undefined'&&me)buildNav();
})();

/* ---- ask-gahar side button: signed-in session only, library route only ---- */
(function(){
 var LOADED=false;
 function css(){
  try{
   if(document.getElementById('askFabCss'))return;
   var st=document.createElement('style'); st.id='askFabCss';
   st.textContent='#askFab{position:fixed;top:auto;bottom:14px;left:14px;right:auto;z-index:210;background:linear-gradient(180deg,#1b4fa3,#0f3270);color:#fff;border:0;border-radius:999px;padding:12px 18px;font:700 14px Tahoma;box-shadow:0 6px 18px #0f327055;cursor:pointer}#askFab:active{transform:scale(.97)}@media (max-width:820px){#askFab{bottom:64px}}body:has(#pwahelp) #askFab{bottom:170px}';
   document.head.appendChild(st);
  }catch(e){}
 }
 function signedIn(){ try{ if(typeof me==='undefined'||!me||!me.id)return false; return true; }catch(e){ return false; } }
 function ensure(){
  try{
   if(document.getElementById('askFab'))return;
   css();
   var b=document.createElement('button');
   b.id='askFab'; b.type='button'; b.textContent='\u{1F4DA} اسأل مع جهار';
   b.onclick=function(){
    try{
     if(window.__askOpen){window.__askOpen();return;}
     if(LOADED)return;
     LOADED=true;
     var s=document.createElement('script'); s.src='ask.js?v=34';
     s.onload=function(){try{if(window.__askOpen){window.__askOpen();}else{LOADED=false;}}catch(e){LOADED=false;}};
     s.onerror=function(){LOADED=false;};
     document.body.appendChild(s);
    }catch(e){}
   };
   document.body.appendChild(b);
  }catch(e){}
 }
 function drop(){try{var b=document.getElementById('askFab');if(b)b.remove();}catch(e){}}
 function tick(){
  try{
   var ok=((location.hash||'').indexOf('gahar')>=0) && signedIn() && !!document.getElementById('main');
   if(ok)ensure();else drop();
  }catch(e){}
 }
 window.addEventListener('hashchange',tick);
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',tick);
 setInterval(tick,1200);
})();
/* ---- gahar library prefetch + session cache (speed v1) ---- */
(function(){
  var KEY='gahar_lib_v1';
  var hydrated=0;
  try{
    var raw=sessionStorage.getItem(KEY);
    if(raw){
      var o=JSON.parse(raw);
      window._gcache=window._gcache||{};
      for(var k in o){ if(!window._gcache[k]){window._gcache[k]=o[k];hydrated++} }
    }
  }catch(e){}
  if(hydrated>0){window.__libPrefetch={cached:hydrated,from:'session'};return}
  var tries=0;
  (function waitSb(){
    if(!(window.sb&&window.sb.from)){ if(tries++<240) return setTimeout(waitSb,250); return }
    /* stay off the critical path: wait until the first screen has drawn its own
       numbers, then warm the library in the background */
    /* التحميل المسبق يبدأ عند فتح تاب المكتبة فقط، مش مع بداية التشغيل */
    if(location.hash.indexOf('gahar')<0){ if(tries++<7200) return setTimeout(waitSb,600); return }
    if(!window.__libReady){ if(tries++<120 && !document.querySelector('#main .card')) return setTimeout(waitSb,500); window.__libReady=1; return setTimeout(waitSb,1500) }
    var t0=Date.now();
    /* page every read: a single request stops at 1,000 rows and would silently
       drop standards from the library */
    var pAll=function(mk){var out=[];var step=1000;
      function next(f){return mk().range(f,f+step-1).then(function(r){
        var d=(r&&r.data)||[];out=out.concat(d);
        if(d.length<step)return out;
        if(out.length>=30000){try{console.warn('PSM library prefetch: stopped at the 30,000-row cap')}catch(e){}return out}
        return next(f+step);
      });}
      return next(0);};
    Promise.all([
      pAll(function(){return window.sb.from('gahar_manuals').select('*')}),
      pAll(function(){return window.sb.from('gahar_chapters').select('*')}),
      pAll(function(){return window.sb.from('gahar_standards').select('*')})
    ]).then(function(rs){
      var ms=rs[0]||[], ch=rs[1]||[], st=rs[2]||[];
      if(!ms.length||!ch.length) return;
      var byCh={}, out={}, n=0;
      ch.forEach(function(c){ (byCh[c.manual_id]=byCh[c.manual_id]||[]).push(c) });
      var stByCh={};
      st.forEach(function(s){ (stByCh[s.chapter_id]=stByCh[s.chapter_id]||[]).push(s) });
      ms.forEach(function(m){
        var cs=byCh[m.id]; if(!cs||!cs.length) return;
        cs.sort(function(a,b){ return (a.sort_order||0)-(b.sort_order||0) || String(a.code||'').localeCompare(String(b.code||'')) });
        var ss=[]; cs.forEach(function(c){ var a=stByCh[c.id]; if(a) ss=ss.concat(a) });
        ss.sort(function(a,b){ return String(a.code||'').localeCompare(String(b.code||'')) });
        out[m.id]={ch:cs,st:ss,me:{}}; n++;
      });
      window._gcache=window._gcache||{};
      for(var k2 in out){ if(!window._gcache[k2]) window._gcache[k2]=out[k2] }
      try{ sessionStorage.setItem(KEY,JSON.stringify(out)) }catch(e){}
      window.__libPrefetch={manuals:ms.length,chapters:ch.length,standards:st.length,cached:n,ms:Date.now()-t0};
    }).catch(function(e){ window.__libPrefetch={err:String((e&&e.message)||e).slice(0,90)} });
  })();
})();
/* ---- gahar library prefetch v2: REST + session token ---- */
(function(){
  var KEY='gahar_lib_v1';
  try{ if(sessionStorage.getItem(KEY)&&window.__libPrefetch&&window.__libPrefetch.cached>0) return; }catch(e){}
  var SUPA='https://xqmkrqonnjvspljbupbs.supabase.co';
  var APK='sb_publishable_Sl-pO2_QLOlRQxvUgmw57Q_MQkUKYM_';
  var TK='sb-xqmkrqonnjvspljbupbs-auth-token';
  function tok(){
    try{
      var raw=sessionStorage.getItem(TK)||localStorage.getItem(TK);
      if(!raw) return null;
      var o=JSON.parse(raw);
      if(typeof o==='string') o=JSON.parse(o);
      if(o&&o.access_token) return o.access_token;
      if(o&&o.currentSession&&o.currentSession.access_token) return o.currentSession.access_token;
      if(Object.prototype.toString.call(o)==='[object Array]'&&o[0]&&o[0].access_token) return o[0].access_token;
    }catch(e){}
    return null;
  }
  function q(t,path){
    return fetch(SUPA+'/rest/v1/'+path,{headers:{apikey:APK,Authorization:'Bearer '+t},cache:'no-store'}).then(function(r){return r.ok?r.json():[]}).catch(function(){return []});
  }
  function build(a,t0){
    var ms=a[0]||[],ch=a[1]||[],st=a[2]||[];
    if(!ms.length||!ch.length){window.__libPrefetch={err:'empty',manuals:ms.length,chapters:ch.length};return 0}
    var byCh={},stByCh={},out={},n=0;
    ch.forEach(function(c){(byCh[c.manual_id]=byCh[c.manual_id]||[]).push(c)});
    st.forEach(function(s){(stByCh[s.chapter_id]=stByCh[s.chapter_id]||[]).push(s)});
    ms.forEach(function(m){
      var cs=byCh[m.id]; if(!cs||!cs.length) return;
      cs.sort(function(x,y){return (x.sort_order||0)-(y.sort_order||0)||String(x.code||'').localeCompare(String(y.code||''))});
      var ss=[];cs.forEach(function(c){var z=stByCh[c.id];if(z)ss=ss.concat(z)});
      ss.sort(function(x,y){return String(x.code||'').localeCompare(String(y.code||''))});
      out[m.id]={ch:cs,st:ss,me:{}};n++;
    });
    window._gcache=window._gcache||{};
    for(var k in out){ if(!window._gcache[k]) window._gcache[k]=out[k] }
    try{sessionStorage.setItem(KEY,JSON.stringify(out))}catch(e){}
    window.__libPrefetch={manuals:ms.length,chapters:ch.length,standards:st.length,cached:n,ms:Date.now()-t0};
    return n;
  }
  /* on-demand load: the library screen calls this when the cache is empty, so a
     cold open (prefetch gave up, signed in late) still fills instead of staying
     on the loading line. Capped so a failure cannot loop. */
  function load(cb){
    if(window.__libLoading){ if(cb) (window.__libWaiters=window.__libWaiters||[]).push(cb); return }
    var t=tok();
    if(!t){ if((window.__libTokTries=(window.__libTokTries||0)+1)>40) return; if(cb) setTimeout(function(){load(cb)},800); return }
    if((window.__libLoadN=(window.__libLoadN||0)+1)>3) return;
    window.__libLoading=1;
    var t0=Date.now();
    Promise.all([q(t,'gahar_manuals?select=*'),q(t,'gahar_chapters?select=*'),q(t,'gahar_standards?select=*')]).then(function(a){
      build(a,t0); window.__libLoading=0;
      var w=window.__libWaiters||[]; window.__libWaiters=[];
      if(cb) w.push(cb);
      w.forEach(function(f){try{f()}catch(e){}});
    }).catch(function(){ window.__libLoading=0; });
  }
  window.__libLoad=load;
  var tries=0;
  (function go(){
    if(!tok()){ if(tries++<40) return setTimeout(go,500); return; }
    if(location.hash.indexOf('gahar')<0){ if(tries++<7200) return setTimeout(go,600); return }
    if(!window.__libReady2){ if(tries++<120 && !document.querySelector('#main .card')) return setTimeout(go,500); window.__libReady2=1; return setTimeout(go,1500) }
    load();
  })();
})();


/* ---- library selector: whole-library option + neutral start (v1) ---- */
(function(){
  var ALL='__ALL__';
  var LABEL='كل كتب جهار ٢٠٢٥';
  var PH='اختر كتاباً من القائمة';
  var done=false;
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return c==='&'?'&amp;':c==='<'?'&lt;':c==='>'?'&gt;':c==='"'?'&quot;':'&#39;'});}
  function mname(sel,mid){ if(!sel)return ''; for(var i=0;i<sel.options.length;i++){ if(sel.options[i].value===mid) return sel.options[i].textContent; } return ''; }
  function renderAll(){
    var gt=document.getElementById('gt'); if(!gt) return;
    var C=window._gcache||{};
    var sel=document.getElementById('gms');
    var order=[];
    if(sel){ for(var i=0;i<sel.options.length;i++){ var v=sel.options[i].value; if(v&&v!==ALL&&C[v]) order.push(v); } }
    if(!order.length) order=Object.keys(C);
    if(!order.length){ gt.innerHTML='<div class="empty" style="padding:16px;color:#556">جاري تحميل الكتب…</div>'; if(window.__libLoad) window.__libLoad(renderAll); return; }
    var total=0; order.forEach(function(k){ total+=((C[k]||{}).st||[]).length; });
    var html='<div style="padding:8px 4px 10px;color:#556;font-size:13px">كل الكتب — '+total+' معيار</div>';
    order.forEach(function(mid){
      var m=C[mid]; if(!m) return;
      html+='<details style="margin:6px 0"><summary style="font-weight:800;cursor:pointer">'+esc(mname(sel,mid)||'كتاب')+' <span class="badge">'+((m.st||[]).length)+'</span></summary><div class="cb">';
      (m.ch||[]).forEach(function(c){
        var ss=(m.st||[]).filter(function(s){return s.chapter_id===c.id});
        html+='<details data-c="'+esc(c.id)+'" style="margin:4px 0"><summary style="cursor:pointer">'+esc(c.code)+' – '+esc(c.name_ar||'')+' <span class="badge">'+ss.length+'</span></summary><div class="cb">';
        ss.forEach(function(s){ html+='<div class="std">'+(window.GMAP?GMAP.codeHtml(/الأولية/.test(mname(sel,mid))?'phc':'hospital',s):'<b>'+esc(s.code)+'</b>')+' '+(s.is_mandatory?'<span class="badge r">إلزامي</span>':'')+'<div>'+esc(s.text_ar||'')+'</div></div>'; });
        html+='</div></details>';
      });
      html+='</div></details>';
    });
    gt.innerHTML=html;
  }
  function tick(){
    var sel=document.getElementById('gms'); var gt=document.getElementById('gt');
    if(!sel||!gt){ done=false; return; }
    if(!sel.getAttribute('data-lib')){
      sel.setAttribute('data-lib','1');
      var ph=document.createElement('option'); ph.value=''; ph.textContent=PH; ph.disabled=true;
      var all=document.createElement('option'); all.value=ALL; all.textContent=LABEL;
      var hadValue=!!sel.value;
      sel.insertBefore(all, sel.firstChild);
      sel.insertBefore(ph, sel.firstChild);
      if(!hadValue) ph.selected=true;
      sel.addEventListener('change', function(){ if(sel.value===ALL){ renderAll(); } });
    }
    if(!done){
      done=true;
      sel.value='';
      gt.innerHTML='<div class="empty" style="padding:16px;color:#556;line-height:1.9">اختر كتاباً من القائمة بالأعلى، أو «'+LABEL+'» لعرض كل المعايير.</div>';
    }
  }
  setInterval(function(){ try{ tick(); }catch(e){} }, 200);
})();


/* ---- library selector enforcement (v2) ---- */
(function(){
  var ALL='__ALL__';
  var LABEL='كل كتب جهار ٢٠٢٥';
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return c==='&'?'&amp;':c==='<'?'&lt;':c==='>'?'&gt;':c==='"'?'&quot;':'&#39;'});}
  function mname(sel,mid){ if(!sel)return ''; for(var i=0;i<sel.options.length;i++){ if(sel.options[i].value===mid) return sel.options[i].textContent; } return ''; }
  function renderAll(){
    var gt=document.getElementById('gt'); if(!gt) return;
    var C=window._gcache||{};
    var sel=document.getElementById('gms');
    var order=[];
    if(sel){ for(var i=0;i<sel.options.length;i++){ var v=sel.options[i].value; if(v&&v!==ALL&&C[v]) order.push(v); } }
    if(!order.length) order=Object.keys(C);
    if(!order.length) return;
    var total=0; order.forEach(function(k){ total+=((C[k]||{}).st||[]).length; });
    var html='<div style="padding:8px 4px 10px;color:#556;font-size:13px">كل الكتب — '+total+' معيار</div>';
    order.forEach(function(mid){
      var m=C[mid]; if(!m) return;
      html+='<details style="margin:6px 0"><summary style="font-weight:800;cursor:pointer">'+esc(mname(sel,mid)||'كتاب')+' <span class="badge">'+((m.st||[]).length)+'</span></summary><div class="cb">';
      (m.ch||[]).forEach(function(c){
        var ss=(m.st||[]).filter(function(s){return s.chapter_id===c.id});
        html+='<details data-c="'+esc(c.id)+'" style="margin:4px 0"><summary style="cursor:pointer">'+esc(c.code)+' – '+esc(c.name_ar||'')+' <span class="badge">'+ss.length+'</span></summary><div class="cb">';
        ss.forEach(function(s){ html+='<div class="std">'+(window.GMAP?GMAP.codeHtml(/الأولية/.test(mname(sel,mid))?'phc':'hospital',s):'<b>'+esc(s.code)+'</b>')+' '+(s.is_mandatory?'<span class="badge r">إلزامي</span>':'')+'<div>'+esc(s.text_ar||'')+'</div></div>'; });
        html+='</div></details>';
      });
      html+='</div></details>';
    });
    gt.innerHTML=html;
    gt.setAttribute('data-all','1');
  }
  document.addEventListener('change', function(e){
    var t=e.target;
    if(t && t.id==='gms'){ window.__libAll = (t.value===ALL); if(window.__libAll) setTimeout(renderAll, 50); }
  }, true);
  setInterval(function(){
    try{
      var sel=document.getElementById('gms'); var gt=document.getElementById('gt');
      if(!sel||!gt) return;
      if(sel.value===ALL) window.__libAll=true;
      if(window.__libAll){
        if(sel.value!==ALL) sel.value=ALL;
        if(gt.getAttribute('data-all')!=='1') renderAll();
      }
    }catch(e){}
  }, 250);
})();


/* ---- library selector enforcement v3 ---- */
(function(){
  var ALL='__ALL__';
  var wantAll=false;
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return c==='&'?'&amp;':c==='<'?'&lt;':c==='>'?'&gt;':c==='"'?'&quot;':'&#39;'});}
  function mname(sel,mid){ if(!sel)return ''; for(var i=0;i<sel.options.length;i++){ if(sel.options[i].value===mid) return sel.options[i].textContent; } return ''; }
  function renderAll(){
    var gt=document.getElementById('gt'); if(!gt) return false;
    var C=window._gcache||{}; var sel=document.getElementById('gms');
    var order=[]; if(sel){ for(var i=0;i<sel.options.length;i++){ var v=sel.options[i].value; if(v&&v!==ALL&&C[v]) order.push(v); } }
    if(!order.length) order=Object.keys(C);
    if(!order.length) return false;
    var total=0; order.forEach(function(k){ total+=((C[k]||{}).st||[]).length; });
    var html='<div style="padding:8px 4px 10px;color:#556;font-size:13px">كل الكتب — '+total+' معيار</div>';
    order.forEach(function(mid){
      var m=C[mid]; if(!m) return;
      html+='<details style="margin:6px 0"><summary style="font-weight:800;cursor:pointer">'+esc(mname(sel,mid)||'كتاب')+' <span class="badge">'+((m.st||[]).length)+'</span></summary><div class="cb">';
      (m.ch||[]).forEach(function(c){
        var ss=(m.st||[]).filter(function(s){return s.chapter_id===c.id});
        html+='<details data-c="'+esc(c.id)+'" style="margin:4px 0"><summary style="cursor:pointer">'+esc(c.code)+' – '+esc(c.name_ar||'')+' <span class="badge">'+ss.length+'</span></summary><div class="cb">';
        ss.forEach(function(s){ html+='<div class="std">'+(window.GMAP?GMAP.codeHtml(/الأولية/.test(mname(sel,mid))?'phc':'hospital',s):'<b>'+esc(s.code)+'</b>')+' '+(s.is_mandatory?'<span class="badge r">إلزامي</span>':'')+'<div>'+esc(s.text_ar||'')+'</div></div>'; });
        html+='</div></details>';
      });
      html+='</div></details>';
    });
    gt.innerHTML=html; gt.setAttribute('data-all','1'); return true;
  }
  window.__libRenderAll=renderAll;
  document.addEventListener('change', function(e){
    var t=e.target; if(t&&t.id==='gms'){ wantAll=(t.value===ALL); if(wantAll) setTimeout(renderAll, 30); }
  }, true);
  document.addEventListener('click', function(e){
    var t=e.target; if(t&&t.id==='gms'){ setTimeout(function(){ var s=document.getElementById('gms'); if(s&&s.value===ALL){ wantAll=true; renderAll(); } }, 400); }
  }, true);
  setInterval(function(){ try{ if(wantAll){ var gt=document.getElementById('gt'); if(gt && gt.getAttribute('data-all')!=='1') renderAll(); } }catch(e){} }, 300);
})();
















/* ---- phone tables v10: tests/SAT tables scroll sideways instead of squashing ---- */
(function(){
  if(document.getElementById('psmTableCss')) return;
  var st=document.createElement('style'); st.id='psmTableCss';
  st.textContent=[
    '.card.tc table.t{min-width:860px;table-layout:auto}',
    '.card.tc table.t th,.card.tc table.t td{white-space:nowrap;text-overflow:ellipsis}',
    '.card.tc table.t th:nth-child(2),.card.tc table.t td:nth-child(2){white-space:normal;min-width:230px;max-width:340px;line-height:1.6}',
    '.card.tc table.t th:first-child,.card.tc table.t td:first-child{min-width:120px}',
    '.card.tc{overflow-x:auto;-webkit-overflow-scrolling:touch}'
  ].join(String.fromCharCode(10));
  document.head.appendChild(st);
})();


/* ---- library search inside «كل كتب جهار ٢٠٢٥» mode (v1) ----
   في وضع «كل الكتب» القائمة بترسم من _gcache، وبحث البرنامج الأصلي (draw) بيرجع
   يمسحها لأن بياناته الخاصة فاضية. هنا بناخد مربع البحث في الوضع ده بس ونفلتر
   من نفس الكاش، ولما ترجع لكتاب معيّن بنرجّع الهاندلر الأصلي زي ما كان. */
(function(){
 var ALL='__ALL__';
 function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return c==='&'?'&amp;':c==='<'?'&lt;':c==='>'?'&gt;':c==='"'?'&quot;':'&#39;'});}
 function mname(sel,mid){ if(!sel)return ''; for(var i=0;i<sel.options.length;i++){ if(sel.options[i].value===mid) return sel.options[i].textContent; } return ''; }
 function orderList(){
  var C=window._gcache||{}; var sel=document.getElementById('gms'); var order=[];
  if(sel){ for(var i=0;i<sel.options.length;i++){ var v=sel.options[i].value; if(v&&v!==ALL&&C[v]) order.push(v); } }
  if(!order.length) order=Object.keys(C);
  return {C:C,sel:sel,order:order};
 }
 var SEARCH=null, SP=null;
 /* نفس قاعدة بحث تاب «المعايير»: الكود والعنوان والشرح من gahar-search.json.
    الملف بيتحمّل مرة واحدة، أول بحث في وضع «كل الكتب» بس. */
 function corpus(cb){
  if(SEARCH) return cb();
  if(!SP){
   SP=fetch('gahar-search.json',{cache:'force-cache'}).then(function(r){return r.ok?r.json():{}})
    .then(function(j){SEARCH=j||{}})
    .catch(function(){SEARCH={};SP=null;});
  }
  SP.then(cb,cb);
 }
 function renderList(q){
  var gt=document.getElementById('gt'); if(!gt) return;
  var o=orderList(), C=o.C, sel=o.sel;
  q=String(q||'').trim();
  if(!q){ if(sel){ sel.value=ALL; sel.dispatchEvent(new Event('change',{bubbles:true})); } return; }
  if(SEARCH===null){
   gt.innerHTML='<div style="padding:8px 4px 10px;color:#556;font-size:13px">جارٍ البحث…</div>';
   corpus(function(){ renderList(q); });
   return;
  }
  var needle=q.toLowerCase(), rows=[], total=0;
  o.order.forEach(function(mid){
   var m=C[mid]; if(!m) return;
   var nm=mname(sel,mid);
   (m.st||[]).forEach(function(s){
    total++;
    var hay=(s.code+' '+(s.text_ar||'')+' '+(SEARCH[s.code]||'')).toLowerCase();
    if(hay.indexOf(needle)>=0) rows.push({s:s,nm:nm});
   });
  });
  if(!rows.length){ gt.innerHTML='<div class="empty panel" style="padding:16px">لا نتائج لـ«'+esc(q)+'»</div>'; return; }
  var html='<div style="padding:8px 4px 10px;color:#556;font-size:13px">'+rows.length+' من '+total+' معيار</div>';
  rows.slice(0,150).forEach(function(r){
   var aud=/الأولية/.test(r.nm)?'phc':'hospital';
   html+='<div class="std">'+(window.GMAP?GMAP.codeHtml(aud,r.s):'<b>'+esc(r.s.code)+'</b>')+' '+(r.s.is_mandatory?'<span class="badge r">إلزامي</span>':'')+'<div>'+esc(r.s.text_ar||'')+'</div><div style="font-size:11px;color:#8494b3;margin-top:4px">'+esc(r.nm)+'</div></div>';
  });
  gt.innerHTML=html;
 }
 function tick(){
  var sel=document.getElementById('gms'), gq=document.getElementById('gq');
  if(!sel||!gq) return;
  if(sel.value===ALL){
   if(gq.getAttribute('data-allsearch')!=='1'){
    if(!gq._appOnInput) gq._appOnInput=gq.oninput;
    gq.setAttribute('data-allsearch','1');
    gq.oninput=function(){ renderList(this.value); };
    if(gq.value) renderList(gq.value);
   }
  } else if(gq.getAttribute('data-allsearch')==='1'){
   gq.removeAttribute('data-allsearch');
   if(gq._appOnInput) gq.oninput=gq._appOnInput;
  }
 }
 setInterval(function(){ try{ tick(); }catch(e){} }, 250);
})();
