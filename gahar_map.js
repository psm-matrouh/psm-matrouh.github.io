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
   إصدار هذا الملف الآن: 20261207r  (نفس رقم ?v= في quality.html)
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
