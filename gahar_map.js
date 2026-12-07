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

/* --- تسجيل محاضر الاجتماع: رابط التبويب (مدير النظام / مدير عام فقط) --- */
(function(){
  var ROLE=null,CHECKED=false;
  function getRole(){
    if(CHECKED)return Promise.resolve(ROLE);
    CHECKED=true;
    return sb.auth.getSession().then(function(s){
      var session=s&&s.data&&s.data.session;
      if(!session){ROLE=null;return null}
      return sb.from('profiles').select('role').eq('id',session.user.id).maybeSingle().then(function(r){
        ROLE=(r&&r.data)?r.data.role:null;return ROLE;
      });
    }).catch(function(){ROLE=null;return null});
  }
  function inject(){
    var nav=document.getElementById('nav');
    if(!nav||!nav.children.length)return;
    if(nav.querySelector('a[data-mins]'))return;
    getRole().then(function(role){
      if(role!=='master_admin'&&role!=='super_admin')return;
      var nav2=document.getElementById('nav');
      if(!nav2||nav2.querySelector('a[data-mins]'))return;
      var a=document.createElement('a');
      a.setAttribute('data-mins','1');a.href='minutes.html';
      a.innerHTML='<i>📝</i>تسجيل محاضر الاجتماع';
      nav2.appendChild(a);
    });
  }
  function start(){
    var nav=document.getElementById('nav');
    if(nav){try{new MutationObserver(inject).observe(nav,{childList:true})}catch(e){}}
    inject();setTimeout(inject,1200);setTimeout(inject,3500);
  }
  if(document.readyState!=='loading')start();else document.addEventListener('DOMContentLoaded',start);
})();
