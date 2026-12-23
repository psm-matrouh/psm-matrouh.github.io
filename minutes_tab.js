/* تسجيل محاضر الاجتماع — تبويب داخل صفحة تقييم أداء اللجان
   يضيف تبويبين (تقييم اللجان / محاضر الاجتماعات) داخل قسم تقييم أداء اللجان،
   ويشغّل المحاضر على اللجنة المختارة. لا يعدّل ملف sections.js. */
(function(){
  var COMMS=[['patient_safety','لجنة سلامة المرضى'],['drug','لجنة مجلس الدواء'],['mortality','لجنة المراضة والوفيات'],['records','لجنة السجلات الطبية'],['infection','لجنة مكافحة العدوى'],['ohs','لجنة السلامة والصحة المهنية'],['pcc','لجنة الرعاية المتمركزة للمريض']];
  var CNAME={};COMMS.forEach(function(c){CNAME[c[0]]=c[1]});
  var TAB='eval',COM='patient_safety',MFAC=null,MPICK=false,BUSY=false,ALLOW=null,ROLE=null,UID=null,PEND=0,PENDC=null,PENDA=0,ROWC=null,ROWA=0;
  function esc(v){return String(v==null?'':v).replace(/[<>&"]/g,function(c){return {'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]})}

  function isCS(m){return !!(m.querySelector('#cs_prn')||m.querySelector('#cs_exp')||m.querySelector('#cs_m'))}

  function decorate(){
    var m=document.getElementById('main');if(!m)return;
    var bar=m.querySelector('#cs_tabs'),wrap=m.querySelector('#cs_mins');
    if(!isCS(m)){if(bar)bar.remove();if(wrap)wrap.remove();return}
    var titleEl=m.firstElementChild;
    if(!bar){
      bar=document.createElement('div');
      bar.id='cs_tabs';
      bar.className='card';
      bar.style.cssText='display:flex;gap:8px;align-items:center;padding:8px 10px;margin-bottom:10px;flex-wrap:wrap';
      bar.innerHTML='<button class="btn sm" data-mtab="eval">تقييم اللجان</button><button class="btn sm ghost" data-mtab="mins">محاضر الاجتماعات</button>';
      if(titleEl&&titleEl.nextSibling)m.insertBefore(bar,titleEl.nextSibling);else m.appendChild(bar);
    }
    var fsel=m.querySelector('#cs_f');
    var hq=!!fsel;
    if(fsel&&!fsel.getAttribute('data-mfollow')){fsel.setAttribute('data-mfollow','1');fsel.addEventListener('change',function(){MPICK=false;setTimeout(decorate,60)})}
    if(!MPICK&&fsel&&fsel.value&&fsel.value!=='all')MFAC=fsel.value;
    if(!MFAC||MFAC==='all'){
      if(fsel){var o=fsel.querySelector('option[value]:not([value=""]):not([value="all"])');MFAC=o?o.value:null}
    }
    // حسابات المستشفيات: مفيش قائمة منشآت في الصفحة، فالمنشأة هي منشأة المستخدم نفسه
    if(!MFAC){
      try{ if(typeof me!=='undefined' && me && me.facility_id) MFAC=me.facility_id; }catch(e){}
    }
    var btnE=bar.querySelector('[data-mtab="eval"]'),btnM=bar.querySelector('[data-mtab="mins"]');
    var ON='background:linear-gradient(180deg,#2f6fd6,#1b4fa3);color:#fff;box-shadow:0 3px 0 #0f3270,0 6px 14px #0f32703a;border:0';
    var OFF='background:#fff;color:#1b4fa3;box-shadow:inset 0 0 0 2px #d5e0f2;border:0';
    btnE.className='btn sm';btnM.className='btn sm';
    btnE.style.cssText=(TAB==='mins'?OFF:ON);
    btnM.style.cssText=(TAB==='mins'?ON:OFF);
    btnE.onclick=function(){if(TAB!=='eval'){TAB='eval';decorate()}};
    btnM.onclick=function(){if(TAB!=='mins'){TAB='mins';decorate()}};

    // show / hide the evaluation content
    var kids=Array.prototype.slice.call(m.children);
    kids.forEach(function(el){
      if(el===bar||el===wrap||el===titleEl)return;
      el.style.display=(TAB==='mins')?'none':'';
    });

    // ملاحظة مكان الرفع — تظهر في تبويب تقييم اللجان فقط
    var note=m.querySelector('#cs_upnote');
    if(!note){
      note=document.createElement('div');
      note.id='cs_upnote';
      note.style.cssText='background:#fff8e6;border:1px solid #f0d58c;border-radius:12px;padding:10px 14px;margin-bottom:10px;font-weight:700;color:#7a5b00;font-size:13.5px;line-height:1.7';
      note.innerHTML='<span style="background:#0f3270;color:#fff;border-radius:8px;padding:2px 8px;margin-inline-end:8px">رفع المحضر</span>'+
        'المكان الوحيد لرفع المحضر هو هنا: اضغط <b>«إدخال / تعديل»</b> في سطر اللجنة، ثم ارفع <b>«محضر الاجتماع»</b> في النافذة. '+
        'من غير رفع المحضر الموقّع يظل الاجتماع غير معتمد ولا يُحتسب في التقييم. صفحة «محاضر الاجتماعات» للعرض والتنزيل فقط ولا ترفع. '+
        'ولو الاجتماع لسه مش متسجل في «محاضر الاجتماعات»، الملف بيتحفظ عادي وبيتربط بالاجتماع أول ما تسجله في نفس الشهر.';
      bar.parentNode.insertBefore(note,bar.nextSibling);
    }
    note.style.display=(TAB==='mins')?'none':'';
    if(TAB!=='mins'){if(wrap)wrap.remove();return}

    var facOpts=fsel?Array.prototype.slice.call(fsel.querySelectorAll('option')).map(function(o){return {v:o.value,n:o.textContent}}):[];
    var src='minutes.html?v=20261218a&embed=1&fac='+encodeURIComponent(MFAC||'')+'&committee='+encodeURIComponent(COM);
    if(!wrap){
      wrap=document.createElement('div');
      wrap.id='cs_mins';
      wrap.className='card';
      wrap.style.cssText='padding:0;overflow:hidden';
      bar.parentNode.insertBefore(wrap,bar.nextSibling);
    }
    if(wrap.getAttribute('data-src')!==src){
      wrap.setAttribute('data-src',src);
      wrap.innerHTML=
        '<div style="display:flex;gap:12px;flex-wrap:wrap;align-items:end;padding:12px 14px;border-bottom:1px solid #e8eef8">'+
          (hq?'<div class="f" style="margin:0"><label>المنشأة</label><select id="cs_mfac" style="min-width:240px">'+
            facOpts.filter(function(o){return o.v&&o.v!=='all'}).map(function(o){return '<option value="'+esc(o.v)+'"'+(o.v===MFAC?' selected':'')+'>'+esc(o.n)+'</option>'}).join('')+
            '</select></div>':'')+
          '<div class="f" style="margin:0"><label>اللجنة</label><select id="cs_mcom" style="min-width:220px">'+
            COMMS.map(function(c){return '<option value="'+c[0]+'"'+(c[0]===COM?' selected':'')+'>'+esc(c[1])+'</option>'}).join('')+
          '</select></div>'+
          '<button class="btn sm ghost" id="cs_rv" style="margin-inline-start:auto">طلبات الاستبدال</button>'+
        '</div>'+
        (MFAC?'<iframe id="minsf" src="'+esc(src)+'" style="width:100%;height:calc(100vh - 300px);min-height:660px;border:0;display:block" title="محاضر الاجتماعات"></iframe>'
             :'<div style="padding:18px;font-weight:700;color:#a52525">اختر المستشفى أولاً لعرض محاضر لجانه.</div>');
      var rv=wrap.querySelector('#cs_rv');if(rv)rv.onclick=function(){openReview()};
      var mf=wrap.querySelector('#cs_mfac');if(mf)mf.onchange=function(e){MFAC=e.target.value;MPICK=true;decorate()};
      var mc=wrap.querySelector('#cs_mcom');if(mc)mc.onchange=function(e){COM=e.target.value;decorate()};
    }
  }

  // زر "المحاضر" في سطر كل لجنة داخل جدول التقييم
  function addRowButtons(){
    var m=document.getElementById('main');if(!m)return;
    var tables=m.querySelectorAll('table.t');
    for(var i=0;i<tables.length;i++){
      var tb=tables[i].querySelector('tbody');if(!tb)continue;
      var rows=tb.querySelectorAll('tr');
      if(rows.length!==COMMS.length)continue;
      var head=tables[i].querySelector('thead');
      if(!head||head.textContent.indexOf('المحضر')<0)continue;
      if(tb.getAttribute('data-mbtn'))continue;
      tb.setAttribute('data-mbtn','1');
      Array.prototype.forEach.call(rows,function(tr,idx){
        var last=tr.lastElementChild;if(!last)return;
        var b=document.createElement('button');
        b.className='btn sm ghost';b.textContent='المحاضر';b.style.marginInlineStart='6px';
        b.onclick=function(ev){ev.stopPropagation();COM=COMMS[idx][0];TAB='mins';decorate()};
        last.appendChild(b);
      });
    }
  }

  // ملاحظة قصيرة جوه نافذة الإدخال/التعديل عند خانة محضر الاجتماع
  function modalNote(){
    var f=document.getElementById('cs_file');if(!f)return;
    var box=f.closest('.f')||f.parentNode;if(!box||box.querySelector('.cs-upnote'))return;
    var d=document.createElement('div');
    d.className='cs-upnote';
    d.style.cssText='margin-top:6px;font-size:12.5px;font-weight:700;color:#7a5b00;background:#fff8e6;border:1px solid #f0d58c;border-radius:8px;padding:6px 10px';
    d.textContent='هذا هو المكان الوحيد لرفع المحضر. ارفع صورة أو PDF للمحضر بعد التوقيع والختم — الرفع هو ما يعتمد الاجتماع ويحتسبه في التقييم.';
    box.appendChild(d);
  }
  try{new MutationObserver(function(){modalNote()}).observe(document.body,{childList:true,subtree:true})}catch(e){}

  /* ربط رفع المحضر من صفحة التقييم بسجل الاجتماعات: نفس المنشأة واللجنة والشهر */
  async function syncMeeting(r){
    try{
      var d=r.details||{};if(!d.month||!d.committee)return;
      // لو فيه ملف رسمي معتمد بالفعل لنفس المستشفى واللجنة والشهر: الملف الجديد طلب استبدال، ولا يعتمد الاجتماع
      var prev=await sb.from('qfiles').select('id,file_name').eq('facility_id',r.facility_id).eq('category',r.category||'minutes')
        .filter('details->>month','eq',String(d.month)).not('status','in','("pending","rejected","superseded")').limit(1);
      if(prev&&prev.data&&prev.data.length){
        try{toast('الملف اتحفظ كطلب استبدال — الملف القديم يفضل المعتمد لحد ما السوبر أو الماستر يوافقوا')}catch(e){}
        try{loadPending().then(pendingBadge)}catch(e){}
        return;
      }
      var y=+String(d.month).slice(0,4),mo=+String(d.month).slice(5,7);
      var m0=String(d.month).slice(0,7)+'-01';
      var m1=(mo===12?(y+1)+'-01':y+'-'+String(mo+1).padStart(2,'0'))+'-01';
      var q=await sb.from('committee_meetings').select('id').eq('facility_id',r.facility_id).eq('committee',d.committee)
        .gte('meeting_date',m0).lt('meeting_date',m1).order('meeting_date',{ascending:false}).limit(1);
      var hit=q&&q.data&&q.data[0];if(!hit)return;
      await sb.from('committee_meetings').update({status:'approved',signed_file_path:r.storage_path||r.drive_url||null,
        signed_file_name:r.file_name||r.title||null,approved_at:new Date().toISOString()}).eq('id',hit.id);
    }catch(e){}
  }
  function hookUploads(){
    try{
      var c=(typeof sb!=='undefined')?sb:null;if(!c||c.__minsHook)return;
      var of=c.from.bind(c);
      c.from=function(t){
        var q=of(t);
        if(t!=='qfiles')return q;
        var oi=q.insert.bind(q);
        q.insert=function(rows,opts){
          var arr=Array.isArray(rows)?rows:[rows];
          arr.forEach(function(r){try{if(r&&r.link_table==='committee_scores')syncMeeting(r)}catch(e){}});
          return oi(rows,opts);
        };
        return q;
      };
      c.__minsHook=1;
    }catch(e){}
  }


  /* ---------- طلبات استبدال المحضر ---------- */
  function toast(msg,bad){
    try{
      var d=document.getElementById('cs_toast');
      if(!d){d=document.createElement('div');d.id='cs_toast';d.style.cssText='position:fixed;inset-inline-start:50%;transform:translateX(-50%);bottom:24px;z-index:99999;padding:10px 18px;border-radius:12px;font-weight:800;font-size:14px;box-shadow:0 10px 24px #0f327055';document.body.appendChild(d)}
      d.style.background=bad?'#a52525':'#0f3270';d.style.color='#fff';d.textContent=msg;d.style.display='block';
      clearTimeout(d._t);d._t=setTimeout(function(){d.style.display='none'},4200);
    }catch(e){}
  }
  async function loadPending(){
    try{
      if(!MFAC){PEND=0;PENDC=0;PENDA=Date.now();return}
      var q=await sb.from('qfiles').select('id').eq('facility_id',MFAC).eq('status','pending');
      PEND=(q&&q.data)?q.data.length:0;PENDC=PEND;PENDA=Date.now();
    }catch(e){PEND=0}
  }
  /* نفس النتيجة لمدة 10 ثواني: الشاشة بتتغيّر كتير، وكل تغيير كان بيجيب نفس البيانات من السيرفر */
  async function pendCached(){
    if(PENDC!==null&&Date.now()-PENDA<10000){PEND=PENDC;return PEND}
    await loadPending();return PEND;
  }
  function pendingBadge(){
    var m=document.getElementById('main');if(!m)return;
    var bar=m.querySelector('#cs_tabs');if(!bar)return;
    var btn=bar.querySelector('[data-mtab="mins"]');if(!btn)return;
    var base='محاضر الاجتماعات';
    var want=PEND?(base+' ('+PEND+')'):base;
    /* ما نكتبش في الشاشة إلا لو الرقم اتغيّر فعلاً — كل كتابة كانت بتشغّل المراقب تاني */
    if(btn.textContent!==want)btn.textContent=want;
    if(!PEND){var od=btn.querySelector('.pdot');if(od)od.remove();return}
    if(!btn.querySelector('.pdot')){var s=document.createElement('span');s.className='pdot';s.style.cssText='display:inline-block;width:9px;height:9px;border-radius:50%;background:#c62828;margin-inline-start:6px';btn.appendChild(s)}
  }
  function closeRv(){var d=document.getElementById('rvbox');if(d)d.remove()}
  async function openReview(){
    var q=await sb.from('qfiles').select('*').eq('status','pending').order('created_at',{ascending:false});
    var rows=q.data||[];
    var body=rows.length?rows.map(function(r){
      var d=r.details||{};
      var own=(r.created_by===UID);
      return '<div style="border:1px solid #e3ebf7;border-radius:12px;padding:10px 12px;margin-bottom:8px">'+
        '<div style="font-weight:800;color:#0f3270">'+esc(d.committee||'-')+' — '+esc(d.month||'-')+'</div>'+
        '<div style="font-size:12.5px;color:#556;margin:3px 0 8px">الملف الجديد: '+esc(r.file_name||r.title||'-')+' · '+(r.size_bytes?Math.round(r.size_bytes/1024)+' ك.ب':'')+
        (r.replaces_id?' · يستبدل ملفاً معتمداً':'')+'</div>'+
        (own?'<div style="font-size:12.5px;font-weight:800;color:#a52525;margin-bottom:6px">رفعته أنت — لا يمكنك الموافقة عليه</div>':'')+
        '<button class="btn sm" data-rvok="'+r.id+'"'+(own?' disabled style="opacity:.45"':'')+'>موافقة</button> '+
        '<button class="btn sm ghost" data-rvno="'+r.id+'">رفض</button>'+
        '</div>';
    }).join(''):'<div style="color:#667;font-weight:700;padding:8px">لا توجد طلبات استبدال معلقة.</div>';
    var d=document.createElement('div');
    d.id='rvbox';
    d.style.cssText='position:fixed;inset:0;background:rgba(15,25,45,.55);z-index:99998;display:flex;align-items:center;justify-content:center;padding:16px';
    d.innerHTML='<div style="background:#fff;border-radius:16px;max-width:640px;width:100%;padding:18px;box-shadow:0 18px 40px #0f327055;max-height:84vh;overflow:auto">'+
      '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">'+
      '<h3 style="font-size:17px;color:#0f3270;margin:0">طلبات استبدال المحاضر ('+rows.length+')</h3>'+
      '<button class="btn sm ghost" id="rvx">إغلاق</button></div>'+body+'</div>';
    document.body.appendChild(d);
    d.querySelector('#rvx').onclick=closeRv;
    d.querySelectorAll('[data-rvok]').forEach(function(b){b.onclick=function(){approveReq(b.getAttribute('data-rvok'))}});
    d.querySelectorAll('[data-rvno]').forEach(function(b){b.onclick=function(){rejectReq(b.getAttribute('data-rvno'))}});
  }
  async function approveReq(id){
    if(ROLE!=='master_admin'&&ROLE!=='super_admin'){toast('الموافقة للسوبر أو الماستر فقط',1);return}
    var g=await sb.from('qfiles').select('*').eq('id',id).maybeSingle();
    var r=g&&g.data;if(!r){toast('الطلب غير موجود',1);return}
    if(r.created_by===UID){toast('لا يمكنك الموافقة على طلب رفعته أنت',1);return}
    var now=new Date().toISOString();
    var u1=await sb.from('qfiles').update({status:'official',decided_by:UID,decided_at:now}).eq('id',id);
    if(u1&&u1.error){toast('تعذر الاعتماد: '+u1.error.message,1);return}
    if(r.replaces_id){await sb.from('qfiles').update({status:'superseded'}).eq('id',r.replaces_id)}
    var d=r.details||{};
    if(d.month&&d.committee){
      var y=+String(d.month).slice(0,4),mo=+String(d.month).slice(5,7);
      var m0=String(d.month).slice(0,7)+'-01';
      var m1=(mo===12?(y+1)+'-01':y+'-'+String(mo+1).padStart(2,'0'))+'-01';
      var q=await sb.from('committee_meetings').select('id').eq('facility_id',r.facility_id).eq('committee',d.committee)
        .gte('meeting_date',m0).lt('meeting_date',m1).order('meeting_date',{ascending:false}).limit(1);
      var hit=q&&q.data&&q.data[0];
      if(hit)await sb.from('committee_meetings').update({status:'approved',signed_file_path:r.storage_path||r.drive_url||null,
        signed_file_name:r.file_name||r.title||null,approved_at:now,approved_by:UID}).eq('id',hit.id);
    }
    toast('تم اعتماد الملف الجديد — الملف القديم محفوظ في السجل');
    closeRv();ROWC=null;await loadPending();pendingBadge();reloadFrame();
  }
  async function rejectReq(id){
    if(ROLE!=='master_admin'&&ROLE!=='super_admin'){toast('الرفض للسوبر أو الماستر فقط',1);return}
    var why=window.prompt('سبب الرفض (يظهر لمن رفع الطلب):','');
    if(why===null)return;
    var now=new Date().toISOString();
    var u=await sb.from('qfiles').update({status:'rejected',decision_reason:(why||'').slice(0,300),decided_by:UID,decided_at:now}).eq('id',id);
    if(u&&u.error){toast('تعذر الرفض: '+u.error.message,1);return}
    toast('تم رفض الطلب — الملف المعتمد لم يتغير');
    closeRv();ROWC=null;await loadPending();pendingBadge();reloadFrame();
  }
  function reloadFrame(){
    var wrap=document.getElementById('cs_mins');if(!wrap)return;
    var src=wrap.getAttribute('data-src');wrap.setAttribute('data-src','');
    setTimeout(function(){decorate()},30);
  }


  /* علامة على سطر اللجنة في صفحة التقييم: فيه طلب استبدال بانتظار الموافقة */
  async function rowBadges(){
    try{
      if(!onCS())return;
      var m=document.getElementById('main');if(!m)return;
      var mm=m.querySelector('#cs_m');if(!mm)return;
      var month=mm.value||'';if(!month)return;
      if(!MFAC)return;
      var rows;
      if(ROWC&&Date.now()-ROWA<10000){rows=ROWC}
      else{var q=await sb.from('qfiles').select('id,details,status').eq('facility_id',MFAC).eq('status','pending');rows=q&&q.data?q.data:[];ROWC=rows;ROWA=Date.now()}
      var tables=m.querySelectorAll('table.t');
      for(var i=0;i<tables.length;i++){
        var tb=tables[i].querySelector('tbody');if(!tb)continue;
        var trs=tb.querySelectorAll('tr');
        if(trs.length!==COMMS.length)continue;
        var head=tables[i].querySelector('thead');
        if(!head||head.textContent.indexOf('المحضر')<0)continue;
        Array.prototype.forEach.call(trs,function(tr,idx){
          var old=tr.querySelector('.rqbadge');
          var hit=rows.filter(function(r){var d=r.details||{};return d.month===month&&d.committee===COMMS[idx][0]});
          if(!hit.length){if(old)old.remove();return}
          if(old)return; /* العلامة موجودة — منلمسش الشاشة تاني */
          var cell=tr.lastElementChild;if(!cell)return;
          var b=document.createElement('span');
          b.className='rqbadge';
          b.textContent='طلب استبدال بانتظار الموافقة';
          b.style.cssText='display:inline-block;margin-inline-start:6px;background:#fdf3e3;color:#8a6100;border:1px solid #f0d58c;border-radius:8px;padding:2px 8px;font-size:12px;font-weight:800';
          cell.appendChild(b);
        });
      }
    }catch(e){}
  }

  var t=null;
  function onCS(){try{var m=document.getElementById('main');return !!(m&&isCS(m))}catch(e){return false}}
  function schedule(){
    if(ALLOW!==true||BUSY)return;
    /* لا يعمل إلا وهو فعلاً في صفحة تقييم اللجان. قبل كده كان بيشتغل في كل صفحة
       ويطلق نفس الاستعلامين مع كل تغيير في الشاشة (حلقة استعلامات). */
    if(!onCS())return;
    clearTimeout(t);
    t=setTimeout(function(){
      BUSY=true;
      try{decorate();addRowButtons();pendCached().then(pendingBadge);rowBadges()}catch(e){}
      BUSY=false;
    },80);
  }
  var OBS=null,OBSTGT=null;
  function attach(){
    var m=document.getElementById('main');
    if(!m)return false;
    if(m!==OBSTGT){
      try{if(OBS)OBS.disconnect()}catch(e){}
      try{OBS=new MutationObserver(schedule);OBS.observe(m,{childList:true,subtree:true});OBSTGT=m}catch(e){return false}
    }
    return true;
  }
  function start(){
    if(!attach()){setTimeout(start,300);return}
    schedule();
  }
  // إصلاح ذاتي: لو الصفحة أعادت بناء #main أو اختفى التبويب، نرجّعه
  setInterval(function(){
    try{
      if(BUSY)return;
      var m=document.getElementById('main');if(!m)return;
      if(!isCS(m))return;
      attach();
      if(!m.querySelector('#cs_tabs'))schedule();
      else if(TAB==='mins'&&!document.getElementById('cs_mins'))schedule();
    }catch(e){}
  },2500);
  try{window.addEventListener('hashchange',function(){setTimeout(schedule,80)})}catch(e){}
  var tries=0;
  function retry(){ if(tries<600) setTimeout(gate,1500); else ALLOW=false; }
  function gate(){
    tries++;
    try{
      var c=(typeof sb!=='undefined')?sb:null;
      if(!c){retry();return}
      c.auth.getSession().then(function(r){
        var ss=r&&r.data&&r.data.session;
        if(!ss){retry();return null}
        UID=ss.user.id;
        return c.from('profiles').select('role').eq('id',ss.user.id).maybeSingle().then(function(p){
          ROLE=(p&&p.data&&p.data.role)||null;
          var ok=!!(p&&p.data&&(p.data.role==='master_admin'||p.data.role==='super_admin'||p.data.role==='patient_safety_officer'));
          if(ok){ALLOW=true;hookUploads();start();return}
          retry();
        });
      }).catch(function(){retry()});
    }catch(e){retry()}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',gate);else gate();
})();


/* ===== إخفاء «حضور المحاضرات» و«الاستبيانات» عن حسابات المستشفيات (الماستر/السوبر بس) ===== */
(function(){
  function role(){
    try{ if(typeof me!=='undefined' && me && me.role) return me.role; }catch(e){}
    try{ if(window.me && window.me.role) return window.me.role; }catch(e){}
    return null;
  }
  function isSup(){ var r=role(); return r==='master_admin'||r==='super_admin'; }
  function known(){ return role()!==null; }
  try{
    if(typeof window.modAllowed==='function' && !window.modAllowed.__hsGate){
      var orig=window.modAllowed;
      var wrapped=function(t){
        if(t==='svy' && known() && !isSup()) return false;
        return orig.apply(this,arguments);
      };
      wrapped.__hsGate=1;
      window.modAllowed=wrapped;
    }
  }catch(e){}
  function sweep(){
    if(!known()||isSup()) return;
    var a=document.getElementById('trnatt_card'); if(a&&a.parentNode) a.parentNode.removeChild(a);
    var b=document.getElementById('svy_trn_card'); if(b&&b.parentNode) b.parentNode.removeChild(b);
    if(location.hash==='#svy'){ try{ location.hash='#home'; }catch(e){} }
  }
  try{ new MutationObserver(function(){ setTimeout(sweep,0); }).observe(document.body,{childList:true,subtree:true}); }catch(e){}
  setInterval(sweep,700);
  window.addEventListener('hashchange',function(){ setTimeout(sweep,50); });
})();
