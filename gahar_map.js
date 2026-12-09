/* GAHAR requirement mapping per book (hospital vs PHC are separate, never merged). Display only. */
(function(){
var D={"hospital":{"GSR":{"GSR.01":"ACT.03","GSR.02":"ICD.18","GSR.03":"ICD.19","GSR.04":"ACT.08","GSR.05":"ICD.10","GSR.06":"ICD.11","GSR.07":"ICD.12","GSR.08":"CSS.02","GSR.09":"CSS.03","GSR.10":"ICD.22","GSR.11":"CSS.05","GSR.12":"DAS.09","GSR.13":"DAS.23","GSR.14":"SAS.05","GSR.15":"SAS.06","GSR.16":"SAS.07","GSR.17":"SAS.09","GSR.18":"MMS.10","GSR.19":"MMS.04","GSR.20":"MMS.06","GSR.21":"MMS.07","GSR.22":"IPC.04","GSR.23":"EFS.03","GSR.24":"EFS.04","GSR.25":"EFS.06","GSR.26":"EFS.07","GSR.27":"EFS.10","GSR.28":"EFS.11","GSR.29":"IMT.04"},"EQR":{"EQR.01":"PCC.02","EQR.02":"PCC.07","EQR.03":"PCC.08","EQR.04":"PCC.16","EQR.05":"ACT.01","EQR.06":"ACT.13","EQR.07":"ICD.03","EQR.08":"ICD.15","EQR.09":"ICD.21","EQR.10":"CSS.01","EQR.11":"CSS.12","EQR.12":"DAS.05","EQR.13":"DAS.18","EQR.14":"DAS.27","EQR.15":"SAS.08","EQR.16":"SAS.17","EQR.17":"MMS.03","EQR.18":"MMS.05","EQR.19":"IPC.03","EQR.20":"IPC.08","EQR.21":"IPC.11","EQR.22":"IPC.12","EQR.23":"IPC.14","EQR.24":"IPC.20","EQR.25":"OGM.01","EQR.26":"OGM.02","EQR.27":"OGM.05","EQR.28":"OGM.12","EQR.29":"OGM.17","EQR.30":"WFM.02","EQR.31":"WFM.06","EQR.32":"WFM.07","EQR.33":"WFM.09","EQR.34":"IMT.06","EQR.35":"IMT.08","EQR.36":"IMT.11","EQR.37":"QPI.01","EQR.38":"QPI.10","EQR.39":"QPI.11","EQR.40":"ATH.04","EQR.41":"ATH.09"}},"phc":{"GSR":{"GSR.01":"ACT.03","GSR.02":"ICD.11","GSR.03":"ICD.22","GSR.04":"ICD.07","GSR.05":"DAS.04","GSR.06":"DAS.09","GSR.07":"SIP.03","GSR.08":"SIP.04","GSR.09":"SIP.05","GSR.10":"MMS.06","GSR.11":"MMS.07","GSR.12":"MMS.09","GSR.13":"MMS.04","GSR.14":"EFS.03","GSR.15":"EFS.04","GSR.16":"EFS.06","GSR.17":"EFS.07","GSR.18":"EFS.10","GSR.19":"EFS.11","GSR.20":"IPC.04","GSR.21":"IMT.03"},"EQR":{"EQR.01":"PCC.04","EQR.02":"PCC.06","EQR.03":"PCC.10","EQR.04":"ACT.01","EQR.05":"ACT.09","EQR.06":"ICD.13","EQR.07":"ICD.14","EQR.08":"ICD.15","EQR.09":"ICD.16","EQR.10":"ICD.17","EQR.11":"ICD.18","EQR.12":"ICD.19","EQR.13":"DAS.02","EQR.14":"DAS.07","EQR.15":"MMS.05","EQR.16":"IPC.05","EQR.17":"IPC.07","EQR.18":"OGM.01","EQR.19":"WFM.01","EQR.20":"WFM.04","EQR.21":"WFM.05","EQR.22":"IMT.05","EQR.23":"IMT.07","EQR.24":"IMT.11","EQR.25":"QPI.06","EQR.26":"QPI.07"}}};
var R={};
['hospital','phc'].forEach(function(a){R[a]={};['GSR','EQR'].forEach(function(k){var m=D[a][k];Object.keys(m).forEach(function(r){(R[a][m[r]]=R[a][m[r]]||[]).push(r)})})});
var BOOK={hospital:'دليل معايير المستشفيات 2025',phc:'دليل معايير الرعاية الأولية 2025'};
window.GMAP={
 D:D,R:R,BOOK:BOOK,
 aud:function(a){return a==='phc'?'phc':'hospital'},
 handbook:function(a,req){var k=String(req).slice(0,3);var d=D[this.aud(a)][k];return d?d[req]||null:null},
 reqs:function(a,code){return R[this.aud(a)][code]||[]},
 codeHtml:function(a,s){var c=String(s.code),e=function(x){return String(x).replace(/[&<>]/g,function(ch){return ch==='&'?'&amp;':(ch==='<'?'&lt;':'&gt;')})},hd=c,bk='';if(/^(EQR|GSR)\./.test(c)){var h=this.handbook(a,c);if(h){hd=h+' ('+c+')';bk=BOOK[this.aud(a)]}}else{var r=this.reqs(a,c);if(r.length){hd=c+' ('+r.join('، ')+')';bk=BOOK[this.aud(a)]}}return '<b>'+e(hd)+'</b>'+(bk?' <span class="badge" style="background:#eef3ff;color:#1c3a6e">'+e(bk)+'</span>':'')},
 label:function(a,req){var h=this.handbook(a,req);return h?h+' ('+req+')':req}
};
})();

/* ================= إدارة إصدارات الملفات =================
   لكل ملف بيتحمّل من هنا رقم إصدار خاص بيه، بيتغيّر لما الملف نفسه يتغيّر فقط:
     minutes_tab.js  ->  MIN_V  (تحت)
   ولو اتعدّل gahar_map.js نفسه لازم يتغيّر رقمه في quality.html:
     <script src="gahar_map.js?v=...">
   لأن المتصفح بيخزّن gahar_map.js، ولو رقمه ما اتغيّرش هيفضل القديم شغال
   ويحمّل نسخة قديمة من minutes_tab.js من غير ما حد ياخد باله.
   إصدار هذا الملف الآن: 20261209h  (نفس رقم ?v= في quality.html)
   ========================================================= */
/* --- تبويب محاضر الاجتماعات داخل صفحة تقييم أداء اللجان (ملف منفصل) --- */
(function(){
  var MIN_V='20261207s';
  if(document.getElementById('mins-tab-js'))return;
  var s=document.createElement('script');
  s.id='mins-tab-js';s.async=true;s.src='minutes_tab.js?v='+MIN_V;
  document.head.appendChild(s);
})();

/* بديل تخزين النظام: لو رفض جوجل درايف رفع محضر الاجتماع، الملف يتخزن في تخزين النظام
   ولا يتوقف الموظف. يُسجَّل في الملف أي تخزين هو (system أو drive) ليبان بعدين. */
(function(){
  if(window.__psmStoreFallback)return; window.__psmStoreFallback=1;
  var BUCKET='qfiles';
  var pend={};
  function k(n,s){return String(n||'')+'|'+(s==null?'':s)}
  function u8of(b64){var bin=atob(b64),u8=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);return u8}
  function safe(n){return String(n||'file').replace(/[^\w.\-\u0600-\u06FF]+/g,'_').slice(-80)}
  function json(o){return new Response(JSON.stringify(o),{status:200,headers:{'Content-Type':'application/json'}})}

  var of=window.fetch;
  window.fetch=async function(u,o){
    var url=String(u&&u.url?u.url:u||'');
    if(url.indexOf('https://script.google.com/')!==0||!o||!o.body)return of.apply(this,arguments);
    var b=null;try{b=JSON.parse(o.body)}catch(e){return of.apply(this,arguments)}
    if(!b||!b.data||!b.name)return of.apply(this,arguments);
    if(String(b.section||'')!=='اللجان الطبية')return of.apply(this,arguments);
    var force=!!window.__psmForceSys,res=null,j=null;
    if(!force){
      try{res=await of.apply(this,arguments);try{j=await res.clone().json()}catch(e){j=null}}catch(e){res=null;j=null}
      if(j&&j.ok)return res;
    }
    try{
      var u8=u8of(b.data);
      var uid=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():Date.now()+'-'+Math.random().toString(36).slice(2);
      var path=(b.facility_id||'files')+'/'+uid+'_'+safe(b.name);
      var up=await sb.storage.from('minutes-files').upload(path,u8,{contentType:b.mime||'application/octet-stream',upsert:false});
      if(up.error)return json({ok:false,e:'storage'});
      pend[k(b.name,u8.length)]=path;pend[k(b.name)]=path;
      return json({ok:true,id:null,url:null,storage:'system'});
    }catch(e){return json({ok:false,e:'storage'})}
  };

  function hookQ(){
    try{
      if(typeof sb==='undefined'||!sb||sb.__qHook)return;
      var of2=sb.from.bind(sb);
      sb.from=function(t){
        var q=of2(t);
        if(t!=='qfiles')return q;
        var oi=q.insert.bind(q);
        q.insert=function(rows,opts){
          var arr=Array.isArray(rows)?rows:[rows];
          arr.forEach(function(r){
            if(!r)return;
            r.details=r.details||{};
            var p=pend[k(r.file_name,r.size_bytes)]||pend[k(r.file_name)];
            if(p){r.storage_path=p;r.drive_url=null;r.drive_file_id=null;r.details.storage='system';r.details.bucket='minutes-files';delete pend[k(r.file_name,r.size_bytes)];delete pend[k(r.file_name)]}
            else if(r.drive_url){r.details.storage='drive'}
          });
          return oi(rows,opts);
        };
        return q;
      };
      sb.__qHook=1;
    }catch(e){}
  }
  function hookDl(){
    try{
      if(typeof window.dl!=='function'||window.dl.__mf)return;
      var od=window.dl;
      var w=async function(f){
        try{
          if(f&&f.storage_path&&f.details&&f.details.bucket==='minutes-files'){
            var s2=await sb.storage.from('minutes-files').createSignedUrl(f.storage_path,300);
            if(!s2.error&&s2.data){var a=document.createElement('a');a.href=s2.data.signedUrl;a.download=f.file_name||'file';a.target='_blank';a.rel='noopener';a.click();return}
          }
        }catch(e){}
        return od.apply(this,arguments);
      };
      w.__mf=1;window.dl=w;
    }catch(e){}
  }
  hookQ();hookDl();
  var n=0,iv=setInterval(function(){hookQ();hookDl();if(++n>240)clearInterval(iv)},500);
})();





/*__GAHAR_QUIZ v36 bootstrap*/
;(function(){var n=0,iv=setInterval(function(){var ok=false;try{ok=!!(0,eval)("PAGES")}catch(e){}
if(ok||++n>900){clearInterval(iv);if(ok){
/*__GAHAR_QUIZ v36 : game card + credits + units order + videos grouped by chapter*/
(function(){
 try{
  var EMBED="https://wayground.com/embed/quiz/6b1855b5ae335954dc348411";
  var CH={"APP":"الملاحق","S2A":"إزاي تعدّي المعيار","S2B":"مؤشرات الأداء","APC":"شروط الاعتماد ومتطلباته","PCC":"ثقافة محورية المريض","ACT":"الوصول واستمرارية الرعاية","ICD":"تقديم الرعاية المتكاملة","CSS":"خدمات الرعاية الحرجة والخاصة","DAS":"الخدمات التشخيصية والمساندة","SAS":"الجراحة والتخدير والتهدئة","MMS":"إدارة الأدوية وسلامتها","EFS":"سلامة المنشأة والبيئة والطوارئ","IPC":"مكافحة العدوى","OGM":"التنظيم والإدارة","CAI":"التقييم والمشاركة المجتمعية","WFM":"قوة العمل","IMT":"إدارة المعلومات والتقنية","QPI":"الجودة وتحسين الأداء","RSK":"إدارة المخاطر","REF":"وثائق مرجعية","ATH":"المستشفيات الأكاديمية والتعليمية","GSR":"جسر — أهداف السلامة العامة","IRS":"الإبلاغ عن الأحداث العارضة","SIP":"معايير السلامة والصحة المهنية","FRM":"النماذج"};
  var ORD=["APC","PCC","ACT","ICD","CSS","DAS","SAS","MMS","EFS","IPC","OGM","CAI","WFM","IMT","QPI","RSK","REF","ATH","GSR","SIP","APP","S2A","S2B"];
  var CRED='<div style="margin-top:14px;font-size:13px;line-height:1.9;color:#0f3270"><div style="font-weight:700">إعداد: دينا عبد الخالق محمد على</div><div style="color:#6b7280">صدقة جارية عن والدى ووالدتى رحمهما الله</div></div>';
  function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
  function num(c){var m=String(c).match(/(\d+)$/);return m?+m[1]:0}
  var P=(0,eval)("PAGES");
  if(P&&typeof P.games==="function"&&!P.games.__wg){
   var og=P.games;
   P.games=async function(){
    await og.apply(this,arguments);
    try{
     var w=document.getElementById("gm_wrap"); if(!w) return;
     if(document.getElementById("wg_card")) return;
     var grid=w.querySelector("div[style*='grid-template-columns']")||w;
     var card=document.createElement("div"); card.id="wg_card"; card.className="card";
     card.style.cssText="text-align:center;padding:24px 14px";
     card.innerHTML='<div style="font-size:50px">⚡</div><h3 style="margin:10px 0 6px;color:var(--navy);font-size:17px">لعبة سريعة</h3><p style="color:var(--mut);font-size:13px;line-height:1.9;margin:0 0 14px">لعبة سريعة في الإبلاغ عن الأحداث العارضة (OVR) — ٢٥ سؤال على Wayground. اضغط «العب» وهتفتح في تاب جديد.</p><button class="btn gold" id="wg_play" style="padding:10px 30px;font-size:16px">▶ العب</button>'+CRED;
     grid.insertBefore(card,grid.firstChild);
     card.querySelector("#wg_play").onclick=function(){
      try{sessionStorage.setItem("psmGameNav","1")}catch(e){}
      window.open(EMBED,"_blank","noopener");
     };
    }catch(e){}
   };
   P.games.__wg=1;
  }
  var LAB={h:"المعايير",v:"الفيديوهات",u:"الوحدات"};
  var NAME="دينا عادل";
  var lastK="";
  document.addEventListener("click",function(e){
   var b=e.target&&e.target.closest?e.target.closest("#gx_tabs button[data-gx]"):null;
   if(b){lastK=b.getAttribute("data-gx")||"";setTimeout(fix,500);setTimeout(fix,1600);setTimeout(function(){cleanTabs();fix()},3000)}
  },true);
  function cur(){
   var on=document.querySelector("#gx_tabs button.on");
   if(on&&on.getAttribute("data-gx"))return on.getAttribute("data-gx");
   return lastK;
  }
  function cred(k){
   var d=document.createElement("div");d.className="gx_credit";d.setAttribute("data-k",k);
   d.style.cssText="margin:18px 0 4px;text-align:center;font-size:13px;line-height:1.9;color:#0f3270";
   var lead=(k==="v")?'إعداد وتقديم: '+NAME:('إعداد قسم '+LAB[k]+': '+NAME);
   d.innerHTML='<div style="font-weight:700">'+lead+'</div><div style="color:#6b7280">صدقة جارية عن والدى ووالدتى رحمهما الله</div>';
   return d;
  }
  function fix(){
   var p=document.getElementById("gx_panel"); if(!p) return;
   try{if(!p.getAttribute("data-pad")){p.setAttribute("data-pad","1");p.style.paddingBottom="170px"}}catch(e){}
   p.style.paddingBottom="170px";
   var k=cur(); if(!k||!LAB[k]) return;
   var e=p.querySelector(".gx_credit");
   if(e&&e.getAttribute("data-k")===k&&e===p.lastElementChild) return;
   if(e)e.remove();
   p.appendChild(cred(k));
  }
  function orderUnits(){
   var g=document.getElementById("gu_grid"); if(!g) return;
   g.style.alignItems="start"; g.style.alignContent="start";
   var cards=Array.prototype.slice.call(g.children);
   if(!cards.length) return;
   function code(c){var d=c.getAttribute("data-code"); if(d) return d; return (c.innerText||"").trim().split(/\s+/)[0]}
   function pos(c){var i=ORD.indexOf(code(c));return i<0?99:i}
   var sorted=cards.slice().sort(function(a,b){return pos(a)-pos(b)});
   if(cards.map(pos).join(",")!==sorted.map(pos).join(",")){sorted.forEach(function(c){g.appendChild(c)});cards=sorted}
   cards.forEach(function(c){
    c.style.alignSelf="start"; c.style.height="auto";
    if(c.getAttribute("data-num")) return;
    c.setAttribute("data-num","1");
    var cd=code(c), i=ORD.indexOf(cd), nm=CH[cd]||"";
    var m=(c.innerText||"").match(/(\d+)\s*فيديو/), cnt=m?m[1]:"";
    c.setAttribute("data-code",cd);
    if(nm){
     c.innerHTML='<div style="font-size:14px;font-weight:700;color:#16294d;line-height:1.5">'+esc(nm)
      +' <span style="color:#1b4fa3;font-size:13px;font-weight:700">· '+esc(cd)+'</span></div>'
      +'<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-top:6px">'
      +(i>=0?'<span style="background:#eef3fb;color:#0f3270;border-radius:8px;padding:1px 8px;font-size:11px;font-weight:700">فصل '+(i+1)+'</span>':'<span></span>')
      +(cnt?'<span style="color:#6b7a99;font-size:12px">'+esc(cnt)+' فيديو</span>':'')+'</div>';
    }
   });
  }
  function videosFix(){
   var p=document.getElementById("gx_panel"); if(!p) return;
   try{if(!p.getAttribute("data-pad")){p.setAttribute("data-pad","1");p.style.paddingBottom="170px"}}catch(e){}
   if(cur()!=="v") return;
   var host=p.querySelector("#gv_list"); if(!host) return;
   var head=host.previousElementSibling;
   if(head&&!head.getAttribute("data-fx")){
    head.setAttribute("data-fx","1");
    head.style.cssText="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:0 0 6px";
    var q=head.querySelector("#gv_q"), n=head.querySelector("#gv_n");
    if(q){q.style.flex="1 1 100%";q.style.minWidth="0"}
    if(n){n.style.marginTop="6px"}
   }
   if(host.getAttribute("data-grp")) return;
   host.setAttribute("data-grp","1");
   fetch("gahar-videos.json",{cache:"force-cache"}).then(function(r){return r.json()}).then(function(v){
    v=v||{};
    var byCh={};
    Object.keys(v).forEach(function(c){var ch=(/^S2-EP/.test(c)?"S2A":/^S2-K/.test(c)?"S2B":String(c).slice(0,3));(byCh[ch]=byCh[ch]||[]).push(c)});
    Object.keys(byCh).forEach(function(ch){byCh[ch].sort(function(a,b){return num(a)-num(b)})});
    var order=ORD.filter(function(c){return byCh[c]}).concat(Object.keys(byCh).filter(function(c){return ORD.indexOf(c)<0}));
    var h="";
    order.forEach(function(ch){
     var cov=SRC[ch]||("gahar-cover-"+ch+".jpg");
     h+='<details class="gv_ch" style="background:#fff;border:1px solid #e3ebf8;border-radius:14px;padding:10px;margin:0 0 12px">';
     h+='<summary style="cursor:pointer;list-style:none;display:block">';
     h+='<img src="'+cov+'" alt="" loading="lazy" style="width:100%;aspect-ratio:3.5/1;height:auto;object-fit:cover;border-radius:10px;display:block;margin:0 0 8px" onerror="this.remove()">';
     h+='<div class="gv_head" style="margin:0 0 2px;padding:0 2px 6px;display:flex;justify-content:space-between;align-items:baseline"><b style="color:#0f3270;font-size:14px">'+esc(CH[ch]||ch)+' <span style="color:#1b4fa3;font-size:13px;font-weight:700">· '+esc(ch)+'</span></b><span style="color:#6b7a99;font-size:12px">'+byCh[ch].length+' فيديو ▾</span></div>';
     h+='</summary><div class="gv_body" style="padding-top:8px;border-top:2px solid #e3ebf8">';
     byCh[ch].forEach(function(c){
      var o=v[c]||{};
      h+='<button type="button" class="gv_row" data-u="'+esc(o.url||"")+'" data-t="'+esc(o.title||c)+'" style="text-align:right;cursor:pointer;background:#f9fbff;border:1px solid #e3ebf8;border-radius:12px;padding:10px 12px;font:inherit;display:block;width:100%;margin:0 0 8px;color:#16294d"><div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline"><b style="color:#1b4fa3;font-size:13px">'+esc(c)+'</b><span style="color:#6b7a99;font-size:12px">'+esc(o.title||"")+'</span></div></button>';
     });
     h+='</div></details>';
    });
    host.innerHTML=h;
    var n=document.getElementById("gv_n"); if(n)n.textContent=Object.keys(v).length+" فيديو على "+order.length+" فصلًا";
    var q=document.getElementById("gv_q");
    if(q){q.oninput=function(){
     var term=(q.value||"").trim().toLowerCase();
     Array.prototype.forEach.call(host.querySelectorAll(".gv_row"),function(b){b.style.display=(!term||b.textContent.toLowerCase().indexOf(term)>=0)?"":"none"});
     Array.prototype.forEach.call(host.querySelectorAll(".gv_ch"),function(cd){
      var any=Array.prototype.some.call(cd.querySelectorAll(".gv_row"),function(b){return b.style.display!=="none"});
      cd.style.display=(!term||any)?"":"none";
      if(term&&any){try{cd.open=true}catch(e){}}
     });
    }}
    Array.prototype.forEach.call(host.querySelectorAll(".gv_row"),function(b){
     b.onclick=function(){
      var u=b.getAttribute("data-u"),t=b.getAttribute("data-t");
      var old=document.getElementById("gv_play"); if(old)old.remove();
      var wrap=document.createElement("div"); wrap.id="gv_play";
      wrap.style.cssText="background:#0b1a33;border-radius:16px;padding:8px;margin:0 0 12px";
      wrap.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:2px 4px 8px"><div style="color:#fff;font-size:13px;font-weight:700">'+esc(t)+'</div><button type="button" class="btn sm ghost" id="gv_close" style="cursor:pointer">إغلاق</button></div><video controls autoplay playsinline src="'+esc(u)+'" style="width:100%;max-height:62vh;border-radius:12px;background:#000;display:block"></video>';
      host.parentNode.insertBefore(wrap,host);
      wrap.querySelector("#gv_close").onclick=function(){wrap.remove()};
      try{wrap.scrollIntoView({block:"start"})}catch(e){}
     };
    });
   }).catch(function(){});
  }

  function cleanTabs(){
   var p=document.getElementById("gx_panel"), lib=document.getElementById("gx_lib");
   var k=cur();
   if(p&&lib){
    if(k==="h"||k==="v"||k==="u"){lib.style.display="none";p.style.display=""}
    else {p.style.display="none";lib.style.display=""}
   }
  }


  try{
   if(!document.getElementById("gx_css")){
    var st=document.createElement("style"); st.id="gx_css";
    st.textContent="#md .box{padding-bottom:110px!important}#md .mfoot{bottom:0!important}";
    document.head.appendChild(st);
   }
  }catch(e){}
  var BAN=null;
  function bannerGuard(){
   try{
    var md=document.getElementById("md");
    var open=md&&getComputedStyle(md).display!=="none";
    if(!BAN){
     var cands=document.querySelectorAll("div,a,section,aside");
     for(var i=0;i<cands.length;i++){
      var el=cands[i], t=(el.textContent||"").trim();
      if(t.length>0&&t.length<140&&/ثبت التطبيق|تثبيت التطبيق|الشاشة الرئيسية/.test(t)){
       var p=getComputedStyle(el).position;
       if(p==="fixed"||p==="sticky"){BAN=el;break;}
      }
     }
    }
    if(BAN){BAN.style.display=open?"none":"";}
   }catch(e){}
  }


  var POL=null, polBusy=false;
  function loadPol(cb){
   if(POL){cb();return}
   if(polBusy)return;
   polBusy=true;
   var fail=function(){polBusy=false;};
   try{
    var cl=(0,eval)("sb");
    if(!cl||!cl.from){fail();return}
    cl.from("gahar_policy").select("code,policy,pdf,form").then(function(res){
     if(res.error||!res.data){fail();return}
     var m={};res.data.forEach(function(r){m[r.code]={s:r.policy,p:r.pdf,n:r.form}});
     POL=m;polBusy=false;cb();
    }).catch(fail);
   }catch(e){fail()}
  }
  function polFix(){
   var gt=document.getElementById("gt"); if(!gt) return;
   var stds=gt.querySelectorAll(".std"); if(!stds.length) return;
   loadPol(function(){
    Array.prototype.forEach.call(stds,function(el){
     if(el.getAttribute("data-pol"))return;
     el.setAttribute("data-pol","1");
     var t=((el.querySelector("b")||{}).textContent)||"";
     var m=String(t).match(/^[A-Z]{3}\.\d+/); if(!m)return;
     var code=m[0], p=POL[code];
     var box=document.createElement("div");
     box.style.cssText="margin-top:8px;padding:8px 10px;border:1px solid #e3ebf8;border-radius:10px;background:#f7faff";
     if(p&&(p.s||p.p)){
      var h='<div style="font-size:12px;font-weight:700;color:#0f3270;margin-bottom:4px">السياسة الداخلية</div>';
      if(p.s)h+='<div style="font-size:12px;line-height:1.9;color:#42506b;white-space:pre-line;max-height:110px;overflow:auto">'+esc(p.s)+'</div>';
      var links="";
      if(p.p)links+='<a class="btn sm ghost" style="text-decoration:none;margin-top:6px;display:inline-block" target="_blank" rel="noopener noreferrer" href="https://drive.google.com/file/d/'+esc(p.p)+'/view">السياسة PDF</a> ';
      if(p.n)links+='<a class="btn sm ghost" style="text-decoration:none;margin-top:6px;display:inline-block" target="_blank" rel="noopener noreferrer" href="https://math6-lessons-eg.github.io/gahar/forms/'+encodeURIComponent(p.n)+'">النموذج</a>';
      box.innerHTML=h+links;
     } else {
      box.innerHTML='<div style="font-size:12px;color:#6b7a99">لا توجد سياسة داخلية مسجّلة لهذا المعيار.</div>';
     }
     el.appendChild(box);
    });
   });
  }
  function dropStdTab(){
   var b=document.querySelector("#gx_tabs button[data-gx=h]");
   if(!b) return;
   b.remove();
   if(document.getElementById("gx_list")){
    var lib=document.querySelector("#gx_tabs button[data-gx=lib]");
    if(lib) lib.click();
   }
  }


  var COV={SIP:1,APC:1,PCC:1,ACT:1,ICD:1,CSS:1,DAS:1,SAS:1,MMS:1,EFS:1,IPC:1,OGM:1,CAI:1,WFM:1,IMT:1,QPI:1,RSK:1,REF:1,ATH:1,GSR:1};
  var SRC={SIP:"data:image/jpeg;base64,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"};
  function coverFix(){
   var g=document.getElementById("gu_grid"); if(!g) return;
   Array.prototype.forEach.call(g.children,function(card){
    if(card.getAttribute("data-cov")) return;
    var first=card.firstElementChild;
    var code=card.getAttribute("data-code")||(first?String(first.textContent||"").trim().toUpperCase():"");
    if(!COV[code]) return;
    card.setAttribute("data-cov","1");
    var img=document.createElement("img");
    img.src=SRC[code]||("gahar-cover-"+code+".jpg");
    img.alt="";
    img.loading="lazy";
    img.style.cssText="width:100%;aspect-ratio:3.5/1;height:auto;object-fit:cover;border-radius:10px;display:block;margin-bottom:8px";
    img.onerror=function(){this.remove()};
    card.insertBefore(img,card.firstChild);
   });
  }

  /* --- المشاريع: صفحة بتصميمنا بدل الإطار الخارجي --- */
  function projFix(){
   try{
    var PG=(0,eval)("PAGES"); if(!PG||!PG.ip||PG.ip.__pj) return;
    var ep=function(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")};
    var lp=function(t){var e=ep(t);return /[\u0600-\u06FF]/.test(e)?e:'<bdi dir="ltr">'+e+'</bdi>'};
    var cardP=function(v){
     var src=v.url?(v.url+(v.v?((v.url.indexOf("?")>-1?"&":"?")+"v="+v.v):"")):"";
     var media=v.yt?('<iframe src="https://www.youtube.com/embed/'+ep(v.yt)+'" title="'+ep(v.t)+'" allowfullscreen loading="lazy" style="width:100%;aspect-ratio:16/9;border:0;border-radius:12px;display:block;background:#000"></iframe>')
      :(src?('<video controls playsinline preload="metadata" src="'+ep(src)+'" style="width:100%;border-radius:12px;display:block;background:#000"></video>'):'');
     var meta=[v.place?ep(v.place):"",v.dur?"فيديو "+ep(v.dur):"",v.date?ep(v.date):""].filter(Boolean).join(" · ");
     return '<div style="background:#fff;border:1px solid #e3ebf8;border-radius:14px;padding:10px;margin:0 0 12px">'
      +media
      +'<div style="margin-top:8px;font-weight:800;color:#0f3270;font-size:14px">'+(v.code?'<span style="display:inline-block;background:#eef4ff;color:#1b4fa3;border-radius:8px;padding:1px 6px;font-size:12px;margin-left:4px">'+ep(v.code)+'</span> ':'')+lp(v.t||"")+'</div>'
      +(v.d?'<div style="color:#42506b;font-size:13px;line-height:1.9;margin-top:6px">'+lp(v.d)+'</div>':'')
      +(meta?'<div style="color:#6b7a99;font-size:12px;margin-top:6px">'+meta+'</div>':'')
      +'</div>';
    };
    var emptyP=function(){
     return '<div style="text-align:center;padding:10px 4px 14px"><div style="font-weight:800;color:#0f3270;font-size:15px">جاهز للمشاريع</div>'
      +'<div style="color:#556;font-size:13px;line-height:1.9;margin-top:6px">المشاريع اللي بتتنفذ في المستشفى هتنزل هنا أول ما توصل — كل مشروع بفيديوه، وعنوانه، والمكان اللي اتعمل فيه.</div></div>';
    };
    PG.ip=function(){
     var m=document.getElementById("main"); if(!m) return;
     var head=""; try{head=title("المشاريع")}catch(e){head='<div style="font-weight:800;color:#0f3270;font-size:18px;margin:8px 0">المشاريع</div>'}
     m.innerHTML=head
      +'<div style="display:flex;gap:8px;flex-wrap:wrap;margin:0 0 10px"><button type="button" id="pj_back" class="btn sm ghost" style="cursor:pointer">→ خطط التحسين</button></div>'
      +'<div id="pj_list" style="background:#fff;border:1px solid #e3ebf8;border-radius:16px;padding:12px"><div style="padding:10px;color:#556">بجيب المشاريع…</div></div>'
      +'<div style="margin-top:14px;text-align:center;font-size:13px;line-height:1.9;color:#0f3270"><div style="font-weight:700">إعداد: دينا عبد الخالق محمد على</div><div style="color:#6b7280">صدقة جارية عن والدى ووالدتى رحمهما الله</div></div>';
     var b=document.getElementById("pj_back"); if(b) b.onclick=function(){try{PG.capa()}catch(e){}};
     var host=document.getElementById("pj_list"); if(!host) return;
     fetch("https://math6-lessons-eg.github.io/gahar/ip.json?v=2&t="+Date.now()).then(function(r){return r.json()}).then(function(j){
      var list=((j&&j.videos)||[]).slice().sort(function(x,y){return String(y.date||"").localeCompare(String(x.date||""))||((x.n||999)-(y.n||999))});
      host.innerHTML=list.length?list.map(cardP).join(""):emptyP();
     }).catch(function(){host.innerHTML=emptyP()});
    };
    PG.ip.__pj=1;
   }catch(e){}
  }
  var pjN=0,pjT=setInterval(function(){pjN++;try{projFix()}catch(e){};if(pjN>80)clearInterval(pjT)},400);

  var tt=null;
  var mo=new MutationObserver(function(){clearTimeout(tt);tt=setTimeout(function(){cleanTabs();fix();orderUnits();videosFix();bannerGuard();polFix();dropStdTab();coverFix();projFix()},400)});
  mo.observe(document.body,{childList:true,subtree:true});
 }catch(e){try{console.error("GAHAR_QUIZ",e)}catch(_){}}
})();
}}} ,300);})();
