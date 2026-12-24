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
   إصدار هذا الملف الآن: 20261223a  (نفس رقم ?v= في quality.html)
   ========================================================= */
/* --- تبويب محاضر الاجتماعات داخل صفحة تقييم أداء اللجان (ملف منفصل) --- */
(function(){
  var MIN_V='20261223c';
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
  var CH={"APP":"الملاحق","S2A":"إزاي تعدّي المعيار","S2B":"مؤشرات الأداء","APC":"شروط الاعتماد ومتطلباته","PCC":"الثقافة المحورية حول المريض","ACT":"الوصول واستمرارية الرعاية","ICD":"تقديم الرعاية المتكاملة","CSS":"خدمات الرعاية الحرجة والخاصة","DAS":"الخدمات التشخيصية والمساندة","SAS":"الجراحة والتخدير والتهدئة","MMS":"إدارة الأدوية وسلامتها","EFS":"سلامة المنشأة والبيئة والطوارئ","IPC":"مكافحة العدوى","OGM":"التنظيم والإدارة","CAI":"التقييم والمشاركة المجتمعية","WFM":"القوى العاملة","IMT":"إدارة المعلومات والتقنية","QPI":"الجودة وتحسين الأداء","RSK":"إدارة المخاطر","REF":"وثائق مرجعية","ATH":"المستشفيات الأكاديمية والتعليمية","GSR":"جسر — متطلبات السلامة العامة","IRS":"الإبلاغ عن الأحداث العارضة","SIP":"معايير السلامة والصحة المهنية","FRM":"النماذج"};
  var ORD=["APC","PCC","ACT","ICD","CSS","DAS","SAS","MMS","EFS","IPC","OGM","CAI","WFM","IMT","QPI","RSK","REF","ATH","GSR","SIP","APP","S2A","S2B"];
  var CRED='<div style="margin-top:14px;font-size:13px;line-height:1.9;color:#0f3270"><div style="font-weight:700">إعداد القسم و تقديمه: دينا عادل — إدارة سلامة المرضى</div><div style="color:#6b7280">صدقة جارية عن والدى ووالدتى رحمهما الله</div></div>';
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
  var LEAD={v:'إعداد القسم و تقديمه: دينا عادل — إدارة سلامة المرضى',u:'إعداد القسم و تقديمه: دينا عادل — إدارة سلامة المرضى'};
  var SADAQA='صدقة جارية عن والدى ووالدتى رحمهما الله';
  function credHtml(k){
   var lead=LEAD[k]||'';
   return (lead?'<div style="font-weight:700">'+lead+'</div>':'')+'<div style="color:#6b7280">'+SADAQA+'</div>';
  }
  function cred(k){
   var d=document.createElement("div");d.className="gx_credit";d.setAttribute("data-k",k);
   d.style.cssText="margin:18px 0 4px;text-align:center;font-size:13px;line-height:1.9;color:#0f3270";
   d.innerHTML=credHtml(k);
   return d;
  }
  var RM_OLD="إعداد القسم و تقديمه: دينا عادل — إدارة سلامة المرضى",RM_NEW="دينا عادل، مسؤول التدريب بإدارة سلامة المرضى";
  function fixRm(){
   try{
    var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,null),n;
    while((n=w.nextNode())){var v=n.nodeValue;if(v&&v.indexOf(RM_OLD)>-1)n.nodeValue=v.split(RM_OLD).join(RM_NEW);}
   }catch(e){}
  }
  try{var mo=new MutationObserver(function(){clearTimeout(mo._t);mo._t=setTimeout(function(){fixRm();fix();},250)});mo.observe(document.body,{childList:true,subtree:true});}catch(e){}
  setTimeout(fixRm,1200);setTimeout(fix,1600);
  function fix(){
   var p=document.getElementById("gx_panel"); if(!p) return;
   try{if(!p.getAttribute("data-pad")){p.setAttribute("data-pad","1");p.style.paddingBottom="170px"}}catch(e){}
   p.style.paddingBottom="170px";
   var k=cur(); if(!k||!LAB[k]) return;
   var e=p.querySelector(".gx_credit");
   if(e&&e.getAttribute("data-k")===k&&e===p.lastElementChild&&e.innerHTML===credHtml(k)) return;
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
     var keep=c.querySelector("img");
     c.innerHTML='<div style="font-size:14px;font-weight:700;color:#16294d;line-height:1.5">'+esc(nm)
      +' <span style="color:#1b4fa3;font-size:13px;font-weight:700">· '+esc(cd)+'</span></div>'
      +'<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-top:6px">'
      +(i>=0?'<span style="background:#eef3fb;color:#0f3270;border-radius:8px;padding:1px 8px;font-size:11px;font-weight:700">فصل '+(i+1)+'</span>':'<span></span>')
      +(cnt?'<span style="color:#6b7a99;font-size:12px">'+esc(cnt)+' فيديو</span>':'')+'</div>';
     if(keep)c.insertBefore(keep,c.firstChild);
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
   fetch("gahar-videos.json?v=20261210h",{cache:"force-cache"}).then(function(r){return r.json()}).then(function(v){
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
      var _pf=String(code||'').split('.');
      if(_pf.length===2)links+='<a class="btn sm ghost" style="text-decoration:none;margin-top:6px;display:inline-block" target="_blank" rel="noopener noreferrer" href="'+encodeURI('forms/preview/'+_pf[0]+'-'+_pf[1]+'-01.html')+'">النموذج</a>';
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


  var COV={SIP:1,APC:1,PCC:1,ACT:1,ICD:1,CSS:1,DAS:1,SAS:1,MMS:1,EFS:1,IPC:1,OGM:1,CAI:1,WFM:1,IMT:1,QPI:1,RSK:1,REF:1,ATH:1,GSR:1,FRM:1};
  var SRC={};
  function coverFix(){
   var g=document.getElementById("gu_grid"); if(!g) return;
   Array.prototype.forEach.call(g.children,function(card){
    if(card.getAttribute("data-cov")) return;
    if(card.querySelector("img")){card.setAttribute("data-cov","1");return}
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

  /* --- زرار «اسأل مع جهار» يختفي وهو بيسكرول --- */
  function fabFix(){
   try{
    var f=document.getElementById("askFab"); if(!f||f.__fx) return;
    f.__fx=1;
    f.style.transition="opacity .25s ease, transform .25s ease";
    var t=null;
    function hide(){
     f.style.opacity="0"; f.style.transform="translateY(14px)"; f.style.pointerEvents="none";
     clearTimeout(t);
     t=setTimeout(function(){f.style.opacity="1"; f.style.transform="none"; f.style.pointerEvents="auto";},700);
    }
    try{document.addEventListener("scroll",hide,true);}catch(e){}
    window.addEventListener("scroll",hide,{passive:true});
   }catch(e){}
  }

  /* --- أغلفة حلقات إدارة المخاطر على كروت السلسلة --- */
  function rmFix(){
   try{
    var bs=[].slice.call(document.querySelectorAll("button")).filter(function(b){
     var t=(b.textContent||"").replace(/\s+/g," ");
     return /^RM-\d\d/.test(t) && !b.getAttribute("data-covr");
    });
    bs.forEach(function(b){
     var m=(b.textContent||"").match(/RM-(\d\d)/); if(!m) return;
     b.setAttribute("data-covr","1");
     if(b.querySelector("img")) return;
     var img=document.createElement("img");
     img.src="gahar-risk-RM"+m[1]+".webp"; img.alt=""; img.loading="lazy"; img.decoding="async";
     img.style.cssText="width:100%;aspect-ratio:3.5/1;height:auto;object-fit:cover;border-radius:10px;display:block;margin:0 0 8px";
     img.onerror=function(){this.remove()};
     b.insertBefore(img,b.firstChild);
    });
   }catch(e){}
  }

  /* --- المشاريع: صفحة بتصميمنا بدل الإطار الخارجي --- */
  function projFix(){
   try{
    var PG=(0,eval)("PAGES"); if(!PG||!PG.ip||PG.ip.__pj) return;
    var ep=function(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")};
    var lp=function(t){var e=ep(t);return /[\u0600-\u06FF]/.test(e)?e:'<bdi dir="ltr">'+e+'</bdi>'};
    var cardP=function(v){
     var src=v.url?(v.url+(v.v?((v.url.indexOf("?")>-1?"&":"?")+"v="+v.v):"")):"";
     var media="";
     var meta=[v.place?ep(v.place):"",v.dur?"فيديو "+ep(v.dur):"",v.date?ep(v.date):""].filter(Boolean).join(" · ");
     var cov=(v.n?'<img src="gahar-ip-'+String(v.n).replace(/^(\d)$/,"0$1")+'.jpg" alt="" loading="lazy" style="width:100%;aspect-ratio:3.5/1;height:auto;object-fit:cover;border-radius:12px;display:block;margin:0 0 8px" onerror="this.remove()">':'');
     return '<div style="background:#fff;border:1px solid #e3ebf8;border-radius:14px;padding:10px;margin:0 0 12px">'
      +cov
      +'<div style="margin-top:8px;font-weight:800;color:#0f3270;font-size:14px">'+(v.code?'<span style="display:inline-block;background:#eef4ff;color:#1b4fa3;border-radius:8px;padding:1px 6px;font-size:12px;margin-left:4px">'+ep(v.code)+'</span> ':'')+lp(v.t||"")+'</div>'
      +(v.d?'<div style="color:#42506b;font-size:13px;line-height:1.9;margin-top:6px">'+lp(v.d)+'</div>':'')
      +(meta?'<div style="color:#6b7a99;font-size:12px;margin-top:6px">'+meta+'</div>':'')
      +(src?'<button type="button" class="pj_play" data-src="'+ep(src)+'" data-cov="'+(v.n?'gahar-ip-'+String(v.n).replace(/^(\d)$/,"0$1")+'.jpg':'')+'" style="display:inline-block;margin-top:8px;background:#eef4ff;color:#1b4fa3;border:0;border-radius:10px;padding:8px 14px;font-size:13px;font-weight:700;cursor:pointer;font-family:inherit">▶ شاهد الفيديو</button>':'')
      +'</div>';
    };
    var emptyP=function(){
     return '<div style="text-align:center;padding:10px 4px 14px"><div style="font-weight:800;color:#0f3270;font-size:15px">جاهز للمشاريع</div>'
      +'<div style="color:#556;font-size:13px;line-height:1.9;margin-top:6px">المشاريع اللي بتتنفذ في المستشفى هتنزل هنا أول ما توصل — كل مشروع بفيديوه، وعنوانه، والمكان اللي اتعمل فيه.</div></div>';
    };
    var pjCloseAll=function(){
     [].slice.call(document.querySelectorAll("video.pj_vid")).forEach(function(x){
      try{x.pause()}catch(e){}
      try{x.removeAttribute("src"); x.load()}catch(e){}
      if(x.parentNode) x.parentNode.removeChild(x);
     });
     [].slice.call(document.querySelectorAll(".pj_close")).forEach(function(b){if(b.parentNode) b.parentNode.removeChild(b)});
     [].slice.call(document.querySelectorAll(".pj_vfallback")).forEach(function(w){if(w.parentNode) w.parentNode.removeChild(w)});
     [].slice.call(document.querySelectorAll(".pj_play")).forEach(function(b){b.style.display=""});
    };
    var pjWire=function(host){
     [].slice.call(host.querySelectorAll(".pj_play")).forEach(function(btn){
      btn.onclick=function(){
       try{
        var card=btn.parentNode; if(!card) return;
        var url=btn.getAttribute("data-src")||"", cov=btn.getAttribute("data-cov")||"";
        if(!url) return;
        pjCloseAll();
        var v=document.createElement("video");
        v.className="pj_vid"; v.controls=true; v.playsInline=true; v.setAttribute("playsinline","");
        v.preload="none"; v.setAttribute("preload","none");
        if(cov) v.poster=cov;
        v.src=url;
        v.style.cssText="width:100%;aspect-ratio:16/9;height:auto;border-radius:12px;background:#000;display:block;margin-top:8px";
        var close=document.createElement("button");
        close.type="button"; close.className="pj_close"; close.textContent="\u2715 \u0627\u0642\u0641\u0644 \u0627\u0644\u0641\u064a\u062f\u064a\u0648";
        close.style.cssText="display:block;margin-top:6px;background:#f4f6fb;color:#0f3270;border:1px solid #dde6f5;border-radius:10px;padding:6px 12px;font-size:12.5px;font-weight:700;cursor:pointer;font-family:inherit";
        close.onclick=function(){pjCloseAll()};
        v.onerror=function(){
         try{
          if(card.querySelector(".pj_vfallback")) return;
          var w=document.createElement("div");
          w.className="pj_vfallback";
          w.style.cssText="margin-top:8px;font-size:13px;color:#7a2b2b;background:#fdf2f2;border:1px solid #f3d6d6;border-radius:10px;padding:8px 10px";
          w.innerHTML='\u0645\u0634 \u0642\u0627\u062f\u0631 \u064a\u0634\u063a\u0651\u0644 \u0627\u0644\u0641\u064a\u062f\u064a\u0648 \u0647\u0646\u0627. <a href="'+ep(url)+'" target="_blank" rel="noopener" style="color:#1b4fa3;font-weight:700">\u0627\u0641\u062a\u062d \u0627\u0644\u0641\u064a\u062f\u064a\u0648</a>';
          card.appendChild(w);
         }catch(e){}
        };
        card.appendChild(v); card.appendChild(close);
        btn.style.display="none";
        try{var pr=v.play(); if(pr&&pr.catch) pr.catch(function(){})}catch(e){}
       }catch(e){}
      };
     });
    };
    PG.ip=function(){
     var m=document.getElementById("main"); if(!m) return;
     var head=""; try{head=title("المشاريع")}catch(e){head='<div style="font-weight:800;color:#0f3270;font-size:18px;margin:8px 0">المشاريع</div>'}
     m.innerHTML=head
      +'<div style="display:flex;gap:8px;flex-wrap:wrap;margin:0 0 10px"><button type="button" id="pj_back" class="btn sm ghost" style="cursor:pointer">→ خطط التحسين</button></div>'
      +'<div id="pj_list" style="background:#fff;border:1px solid #e3ebf8;border-radius:16px;padding:12px"><div style="padding:10px;color:#556">بجيب المشاريع…</div></div>'
      +'<div style="margin-top:14px;text-align:center;font-size:13px;line-height:1.9;color:#0f3270"><div style="font-weight:700">إعداد القسم و تقديمه: دينا عادل — إدارة سلامة المرضى</div><div style="color:#6b7280">صدقة جارية عن والدى ووالدتى رحمهما الله</div></div>';
     var b=document.getElementById("pj_back"); if(b) b.onclick=function(){try{PG.capa()}catch(e){}};
     var host=document.getElementById("pj_list"); if(!host) return;
     fetch("https://math6-lessons-eg.github.io/gahar/ip.json?v=2&t="+Date.now()).then(function(r){return r.json()}).then(function(j){
      var list=((j&&j.videos)||[]).slice().sort(function(x,y){return String(y.date||"").localeCompare(String(x.date||""))||((x.n||999)-(y.n||999))});
      host.innerHTML=list.length?list.map(cardP).join(""):emptyP();
      try{pjWire(host)}catch(e){}
     }).catch(function(){host.innerHTML=emptyP()});
    };
    PG.ip.__pj=1;
   }catch(e){}
  }
  var pjN=0,pjT=setInterval(function(){pjN++;try{projFix();rmFix();fabFix()}catch(e){};if(pjN>80)clearInterval(pjT)},400);

  var tt=null;
  var mo=new MutationObserver(function(){clearTimeout(tt);tt=setTimeout(function(){cleanTabs();fix();orderUnits();videosFix();bannerGuard();polFix();dropStdTab();coverFix();projFix();rmFix();fabFix()},400)});
  mo.observe(document.body,{childList:true,subtree:true});
 }catch(e){try{console.error("GAHAR_QUIZ",e)}catch(_){}}
})();
}}} ,300);})();

/*__GAHAR_LANG_FIX v3 : تصحيحات إملائية ونحوية + مصطلحات معتمدة من فادي (9 ديسمبر) على نصوص مكتبة جهار.
   النصوص دي بتيجي من ملفات بيانات مشتركة، فالتصحيح بيتطبق على البيانات لحظة تحميلها.
   المصطلحات اللي اتغيرت هي البنود اللي فادي وافق عليها بس (13 بند). أي بند تاني مسيبه زي الأصل. */
(function(){
try{
 var R={"تبليغ نتايج المعمل في الوقت المقبول": "تبليغ نتائج المعمل في الوقت المقبول", "تبليغ نتايج التحاليل العاجلة": "تبليغ نتائج التحاليل العاجلة", "سحب الدم والتعامل معاه وفحصه": "سحب الدم والتعامل معه وفحصه", "الأدوية اللي محتاجة معاملة خاصة": "أدوية تحتاج معاملة خاصة", "بيئة من غير تدخين": "بيئة خالية من التدخين", "أدوية الخطورة العالية والإلكتروليتات المركزة": "أدوية عالية الخطورة والإلكتروليتات المركزة", "تجميع وتقييم والتحقق من مؤهلات العاملين": "تجميع مؤهلات العاملين وتقييمها والتحقق منها", "رأي تاني": "رأي ثانٍ", "تجميع وتحليل والتحقق من البيانات": "تجميع البيانات وتحليلها والتحقق منها", "قايمة التحقق قبل العملية": "قائمة التحقق قبل العملية", "أنشطة الزيارة والجاهزية: المقدمة ونصايح الجاهزية": "أنشطة الزيارة والجاهزية: المقدمة ونصائح الجاهزية", "أجندة الزيارة: العشرين نشاط وتوقيتاتهم": "أجندة الزيارة: العشرين نشاطًا وتوقيتاتها", "خطة الـ٣٠ يوم": "خطة الثلاثين يومًا", "الحلقة ٣ من ١٢ — من قائمة المشاكل لمشروع واحد: حجم الفوة، مين هيعمل الشغل، أوزان ودرجات، وإن المصفوفة مش هي الحكم.": "الحلقة ٣ من ١٢ — من قائمة المشاكل لمشروع واحد: حجم الفجوة، مين هيعمل الشغل، أوزان ودرجات، وإن المصفوفة مش هي الحكم.", "الحلقة ٥ من ١٢ — الغَرَض مش السبب: الطابور عرض مش سبب، ولو عالجت العرض هيرجع، والحل بيمسح ولا بيحل. وتطلع بتلات أسباب مؤكدة بأرقام، مش بانطباع.": "الحلقة ٥ من ١٢ — العَرَض مش السبب: الطابور عرض مش سبب، ولو عالجت العرض هيرجع، والحل بيمسح ولا بيحل. وتطلع بثلاثة أسباب مؤكدة بأرقام، مش بانطباع.", "إمداد المياه الآمن": "الإمداد الآمن بالمياه", "مسح وتقييم والتعامل مع الألم": "مسح الألم وتقييمه والتعامل معه", "بمسؤلية": "بمسؤولية", "نتايجها": "نتائجها", "قايمة": "قائمة", "والدى": "والدي", "والدتى": "والدتي", "لو الحادث يخص مريضًا": "إذا كان الحادث يخص مريضًا", "قوة العمل": "القوى العاملة", "مقدمة الفصل — قوة العمل": "مقدمة الفصل — القوى العاملة", "جسر — أهداف السلامة العامة (GSR)": "جسر — متطلبات السلامة العامة (GSR)", "ثقافة محورية المريض": "الثقافة المحورية حول المريض", "نموذج الأوامر الشفهية والتليفونية": "نموذج الأوامر الشفهية والهاتفية", "تحاليل النقطة الواحدة": "الفحص بجانب المريض", "اختيار وتفتيش الدم المورد": "اختيار وتفتيش بنوك الدم الموردة", "خدمات أكل آمنة": "خدمات غذائية آمنة", "التحقق قبل نداء المريض": "التحقق قبل العملية", "التقييم الفسيولوجي بواسطة التخدير": "مراقبة الحالة الفسيولوجية أثناء التخدير", "التعليم على السرير": "التعلم بجانب السرير", "الرفض على علم": "الرفض الواعي", "الخدمات التشخيصية والمساعدة": "الخدمات التشخيصية والمساندة"};
 var FILL={"APC.01": "تقديم معلومات دقيقة وكاملة لهيئة الاعتماد", "ICD.16": "تبني الأدلة الإكلينيكية وتكييفها", "SAS.19": "تجهيز وحدة ما بعد التخدير", "ICD.13": "تقييم الاحتياجات الغذائية وإدارتها", "ICD.14": "رعاية فئات المرضى ذوي الاحتياجات الخاصة", "ICD.15": "إعداد خطة الرعاية الفردية وتحديثها", "ICD.17": "الطلبات الطبية ومتطلباتها", "ICD.20": "طلب الدم ومكوناته", "ICD.21": "نقل الدم ومكوناته", "CSS.04": "الرعاية التلطيفية ورعاية المرحلة النهائية", "CSS.09": "خدمة الولادة ورعاية الأم والوليد", "CSS.10": "خدمات التأهيل", "CSS.12": "استخدام القيود والعزل", "CSS.13": "رعاية مرضى اضطراب تعاطي المواد"};
 var K=Object.keys(R).sort(function(a,b){return b.length-a.length});
 function fix(s){
  if(!s)return s;
  for(var i=0;i<K.length;i++){var k=K[i];if(s.indexOf(k)>=0)s=s.split(k).join(R[k])}
  return s;
 }
 function walk(o,depth){
  if(!o||typeof o!=='object'||depth>6)return;
  if(Object.prototype.toString.call(o)==='[object Array]'){for(var i=0;i<o.length;i++){var v=o[i];if(typeof v==='string')o[i]=fix(v);else walk(v,depth+1)}return}
  for(var key in o){if(!Object.prototype.hasOwnProperty.call(o,key))continue;var x=o[key];
   if(typeof x==='string')o[key]=fix(x);else walk(x,depth+1)}
 }
 function fillVideos(o){
  if(!o||typeof o!=='object')return;
  for(var c in FILL){if(Object.prototype.hasOwnProperty.call(FILL,c)){var e=o[c];
   if(e&&typeof e==='object'&&!String(e.title||'').trim())e.title=FILL[c]}}
 }
 var of=window.fetch;
 if(!of||of.__gaharLangFix)return;
 window.fetch=function(u,opt){
  var url='';
  try{url=(typeof u==='string')?u:(u&&u.url)||''}catch(e){}
  var p=of.apply(this,arguments);
  if(!/gahar-(data|videos|units|rm|ip)\.json(?:\?|$)/.test(url))return p;
  return p.then(function(res){
   try{
    if(!res||!res.ok||typeof res.clone!=='function')return res;
    return res.clone().text().then(function(t){
     try{
      var j=JSON.parse(t);
      walk(j,0);
      if(/gahar-videos\.json/.test(url))fillVideos(j);
      return new Response(JSON.stringify(j),{status:res.status,statusText:res.statusText,headers:res.headers});
     }catch(e){return res}
    },function(){return res});
   }catch(e){return res}
  });
 };
 window.fetch.__gaharLangFix=1;
}catch(e){try{console.error('GAHAR_LANG_FIX',e)}catch(_){}}
})();

/* إخفاء كروت «حضور المحاضرات» و«الاستبيانات» عن حسابات المستشفيات — CSS ثابت بدون وميض */
(function(){
  function role(){ try{ if(typeof me!=='undefined'&&me&&me.role) return me.role; }catch(e){} return null; }
  var tries=0;
  function go(){
    var r=role();
    if(!r){ if(++tries<600) setTimeout(go,400); return; }
    if(r==='master_admin'||r==='super_admin') return;
    if(document.getElementById('psm-hide-trn-cards')) return;
    var st=document.createElement('style');
    st.id='psm-hide-trn-cards';
    st.textContent='#trnatt_card,#svy_trn_card{display:none!important}';
    (document.head||document.documentElement).appendChild(st);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',go); else go();
})();

/* ===== صلاحيات الألعاب: تكات لكل لعبة في مصفوفة الصلاحيات + إخفاء الألعاب المقفولة ===== */
(function(){
  var GAMES=[['g_spot','اكتشف الخطأ'],['g_surv','سلم النجاة'],['g_quiz','تحدي سلامة المرضى'],['g_mahk','محكمة التدريب']];
  var KEY={'اكتشف الخطأ':'g_spot','سلم النجاة':'g_surv','تحدي سلامة المرضى':'g_quiz','محكمة التدريب':'g_mahk'};
  function meObj(){ try{ if(typeof me!=='undefined'&&me) return me; }catch(e){} return null; }
  function isSup(){ var m=meObj(); return !!(m&&(m.role==='master_admin'||m.role==='super_admin')); }
  function allowed(k){
    var m=meObj(); if(!m) return true;
    if(m.role==='master_admin'||m.role==='super_admin') return true;
    var mods=Array.isArray(m.modules)?m.modules:[];
    return mods.indexOf(k)>=0;
  }
  /* 1) تكات الألعاب في مصفوفة الصلاحيات (للماستر/السوبر) */
  function addCols(){
    if(!isSup()) return;
    var tbl=document.querySelector('#main table.mx');
    if(!tbl||tbl.getAttribute('data-gx')) return;
    var head=tbl.querySelector('thead tr'), rows=tbl.querySelectorAll('tbody tr');
    if(!head||!rows.length) return;
    var hasCb=rows[0].querySelector('input[type=checkbox][onchange*="permToggle"]');
    if(!hasCb) return;
    tbl.setAttribute('data-gx','1');
    GAMES.forEach(function(g){
      var th=document.createElement('th');
      th.innerHTML=g[1]+'<br><span style="font-size:11px;font-weight:400">لعبة</span>';
      head.appendChild(th);
    });
    var ids=[];
    Array.prototype.forEach.call(rows,function(tr){
      var cb=tr.querySelector('input[type=checkbox][onchange*="permToggle"]');
      var uid=null;
      if(cb){ var m=/permToggle\('([^']+)'/.exec(cb.getAttribute('onchange')||''); if(m) uid=m[1]; }
      ids.push(uid);
      GAMES.forEach(function(g){
        var td=document.createElement('td'), i=document.createElement('input');
        i.type='checkbox';
        if(uid){ i.setAttribute('onchange',"permToggle('"+uid+"','"+g[0]+"',this)"); }
        else { i.disabled=true; }
        td.appendChild(i); tr.appendChild(td);
      });
    });
    try{
      sb.from('profiles').select('id,role,modules').then(function(r){
        var map={}; (r&&r.data||[]).forEach(function(p){ map[p.id]=p });
        Array.prototype.forEach.call(rows,function(tr,idx){
          var p=map[ids[idx]]; if(!p) return;
          var sup=(p.role==='master_admin'||p.role==='super_admin');
          var mods=Array.isArray(p.modules)?p.modules:[];
          var all=tr.querySelectorAll('input[type=checkbox]');
          var extra=Array.prototype.slice.call(all,all.length-GAMES.length);
          extra.forEach(function(cb,k){ cb.checked = sup ? true : mods.indexOf(GAMES[k][0])>=0; });
        });
      });
    }catch(e){}
  }
  /* 2) إخفاء الألعاب المقفولة في صفحة الألعاب */
  function sweep(){
    var cards=document.querySelectorAll('#main .card');
    for(var i=0;i<cards.length;i++){
      var h=cards[i].querySelector('h3'); if(!h) continue;
      var k=KEY[(h.textContent||'').trim()]; if(!k) continue;
      cards[i].style.display = allowed(k)?'':'none';
    }
  }
  function tick(){ try{ addCols(); sweep(); }catch(e){} }
  try{ new MutationObserver(function(){ setTimeout(tick,120); }).observe(document.body,{childList:true,subtree:true}); }catch(e){}
  setInterval(tick,1200);
  window.addEventListener('hashchange',function(){ setTimeout(tick,80); });
})();

/* ===== صلاحية «الملف الشخصي»: تكة في مصفوفة الصلاحيات (٢٤ ديسمبر ٢٠٢٦) ===== */
(function(){
  var KEY='me', LABEL='الملف الشخصي';
  function meObj(){ try{ if(typeof me!=='undefined'&&me) return me; }catch(e){} return null; }
  function isSup(){ var m=meObj(); return !!(m&&(m.role==='master_admin'||m.role==='super_admin')); }
  function addCol(){
    if(!isSup()) return;
    var tbl=document.querySelector('#main table.mx');
    if(!tbl||tbl.getAttribute('data-mxme')) return;
    var head=tbl.querySelector('thead tr'), rows=tbl.querySelectorAll('tbody tr');
    if(!head||!rows.length) return;
    if(!rows[0].querySelector('input[type=checkbox][onchange*="permToggle"]')) return;
    tbl.setAttribute('data-mxme','1');
    var th=document.createElement('th');
    th.innerHTML=LABEL+'<br><span style="font-size:11px;font-weight:400">صفحة</span>';
    head.appendChild(th);
    var ids=[];
    Array.prototype.forEach.call(rows,function(tr){
      var cb=tr.querySelector('input[type=checkbox][onchange*="permToggle"]'), uid=null;
      if(cb){ var m=/permToggle\('([^']+)'/.exec(cb.getAttribute('onchange')||''); if(m) uid=m[1]; }
      ids.push(uid);
      var td=document.createElement('td'), i=document.createElement('input'); i.type='checkbox';
      if(uid){ i.setAttribute('onchange',"permToggle('"+uid+"','"+KEY+"',this)"); } else { i.disabled=true; }
      td.appendChild(i); tr.appendChild(td);
    });
    try{
      sb.from('profiles').select('id,role,modules').then(function(r){
        var map={}; (r&&r.data||[]).forEach(function(p){ map[p.id]=p });
        Array.prototype.forEach.call(rows,function(tr,idx){
          var p=map[ids[idx]]; if(!p) return;
          var sup=(p.role==='master_admin'||p.role==='super_admin');
          var mods=Array.isArray(p.modules)?p.modules:[];
          var cbs=tr.querySelectorAll('input[type=checkbox]');
          var last=cbs[cbs.length-1];
          if(last) last.checked = sup ? true : mods.indexOf(KEY)>=0;
        });
      });
    }catch(e){}
  }
  function tick(){ try{ addCol(); }catch(e){} }
  try{ new MutationObserver(function(){ setTimeout(tick,140); }).observe(document.body,{childList:true,subtree:true}); }catch(e){}
  setInterval(tick,1500);
  window.addEventListener('hashchange',function(){ setTimeout(tick,90); });
})();
