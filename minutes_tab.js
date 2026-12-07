/* تسجيل محاضر الاجتماع — تبويب داخل صفحة تقييم أداء اللجان
   يضيف تبويبين (تقييم اللجان / محاضر الاجتماعات) داخل قسم تقييم أداء اللجان،
   ويشغّل المحاضر على اللجنة المختارة. لا يعدّل ملف sections.js. */
(function(){
  var COMMS=[['patient_safety','لجنة سلامة المرضى'],['drug','لجنة مجلس الدواء'],['mortality','لجنة المراضة والوفيات'],['records','لجنة السجلات الطبية'],['infection','لجنة مكافحة العدوى'],['ohs','لجنة السلامة والصحة المهنية'],['pcc','لجنة الرعاية المتمركزة للمريض']];
  var CNAME={};COMMS.forEach(function(c){CNAME[c[0]]=c[1]});
  var TAB='eval',COM='patient_safety',MFAC=null,MPICK=false,BUSY=false,ALLOW=null;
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
    var src='minutes.html?embed=1&fac='+encodeURIComponent(MFAC||'')+'&committee='+encodeURIComponent(COM);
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
          '<div style="font-size:12px;color:#667;font-weight:600;margin-inline-start:auto;padding-bottom:6px">المحاضر تُسجّل على اللجنة المختارة، وهي نفس سجل تقييم اللجان.</div>'+
        '</div>'+
        (MFAC?'<iframe id="minsf" src="'+esc(src)+'" style="width:100%;height:calc(100vh - 300px);min-height:660px;border:0;display:block" title="محاضر الاجتماعات"></iframe>'
             :'<div style="padding:18px;font-weight:700;color:#a52525">اختر المستشفى أولاً لعرض محاضر لجانه.</div>');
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

  var t=null;
  function schedule(){
    if(ALLOW!==true||BUSY)return;
    clearTimeout(t);
    t=setTimeout(function(){
      BUSY=true;
      try{decorate();addRowButtons()}catch(e){}
      BUSY=false;
    },80);
  }
  function start(){
    var m=document.getElementById('main');
    if(!m){setTimeout(start,300);return}
    try{new MutationObserver(schedule).observe(m,{childList:true,subtree:true})}catch(e){}
    schedule();
  }
  var tries=0;
  function retry(){ if(tries<40) setTimeout(gate,1500); else ALLOW=false; }
  function gate(){
    tries++;
    try{
      var c=(typeof sb!=='undefined')?sb:null;
      if(!c){retry();return}
      c.auth.getSession().then(function(r){
        var ss=r&&r.data&&r.data.session;
        if(!ss){retry();return null}
        return c.from('profiles').select('role').eq('id',ss.user.id).maybeSingle().then(function(p){
          var ok=!!(p&&p.data&&(p.data.role==='master_admin'||p.data.role==='super_admin'));
          if(ok){ALLOW=true;hookUploads();start();return}
          retry();
        });
      }).catch(function(){retry()});
    }catch(e){retry()}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',gate);else gate();
})();
