/* PSM Matrouh - draft autosave for modal forms (28 Dec 2026)
   أي فورم جوه المودال (#mb) بيتحفظ تلقائي في localStorage مع كل تغيير،
   وبيترجع لوحده بعد أي reload أو بعد الدخول تاني. مفيش أي كتابة في القاعدة.
   المفاتيح: psm_draft:<عنوان الفورم> — بتمسح نفسها بعد ٧ أيام أو لما الفورم يتبعت. */
;(function(){
if(window.__psmDraft)return;window.__psmDraft=1;
var KEY='psm_draft:',TTL=7*24*3600*1000,SAVE_DELAY=400;

function titleOf(mb){var h=mb.querySelector('h3,h2');return ((h&&h.innerText)||'form').trim().replace(/\s+/g,' ').slice(0,80);}
function keyOf(mb){return KEY+titleOf(mb);}
function fieldsOf(mb){
  return [].slice.call(mb.querySelectorAll('input,select,textarea')).filter(function(e){
    if(e.type==='file'||e.type==='hidden')return false;
    return !!(e.id||e.name);
  });
}
function save(mb){
  var f=fieldsOf(mb);if(f.length<2)return;
  var data={t:Date.now(),v:{}},any=false;
  f.forEach(function(e){
    var id=e.id||e.name;
    var val=(e.type==='checkbox')?(e.checked?'1':''):e.value;
    data.v[id]=val;
    if(val&&String(val).trim())any=true;
  });
  try{ if(!any)localStorage.removeItem(keyOf(mb)); else localStorage.setItem(keyOf(mb),JSON.stringify(data)); }catch(e){}
}
function load(mb){
  try{
    var raw=localStorage.getItem(keyOf(mb));if(!raw)return null;
    var d=JSON.parse(raw);
    if(!d||!d.v||!d.t||(Date.now()-d.t)>TTL){localStorage.removeItem(keyOf(mb));return null;}
    return d;
  }catch(e){return null;}
}
function clear(mb){try{localStorage.removeItem(keyOf(mb));}catch(e){}}

function showBar(mb,ts){
  if(mb.querySelector('.psm-draft-bar'))return;
  var d=new Date(ts),hh=('0'+d.getHours()).slice(-2),mm=('0'+d.getMinutes()).slice(-2);
  var bar=document.createElement('div');
  bar.className='psm-draft-bar';bar.dir='rtl';
  bar.style.cssText='margin:8px 0;padding:8px 10px;border-radius:10px;background:#eef4ff;border:1px solid #c7d9f7;color:#12325e;font-size:13px;display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap';
  bar.innerHTML='<span>📝 فيه مسودة محفوظة من '+hh+':'+mm+' — رجّعنا لك الحقول. تحب تكمّلها؟</span>'+
    '<span><button type="button" class="btn sm ghost psm-draft-clear">امسح المسودة</button></span>';
  var head=mb.querySelector('h3,h2');
  if(head&&head.parentNode)head.parentNode.insertBefore(bar,head.nextSibling);else mb.insertBefore(bar,mb.firstChild);
  bar.querySelector('.psm-draft-clear').onclick=function(){
    clear(mb);
    fieldsOf(mb).forEach(function(e){
      if(e.type==='checkbox')e.checked=false;else e.value='';
      e.dispatchEvent(new Event('input',{bubbles:true}));
    });
    bar.remove();
  };
}
function restore(mb){
  var d=load(mb);if(!d)return;
  var f=fieldsOf(mb);if(f.length<2)return;
  var filled=0;
  f.forEach(function(e){
    var id=e.id||e.name;
    if(!(id in d.v))return;
    var val=d.v[id];
    if(val===''||val==null)return;
    if(e.type==='checkbox')e.checked=(val==='1');else e.value=val;
    e.dispatchEvent(new Event('input',{bubbles:true}));
    e.dispatchEvent(new Event('change',{bubbles:true}));
    filled++;
  });
  if(filled)showBar(mb,d.t);
}
var timer=null;
function watch(mb){
  if(!mb||mb.__draftWired)return;
  mb.__draftWired=1;
  mb.addEventListener('input',function(){clearTimeout(timer);timer=setTimeout(function(){save(mb);},SAVE_DELAY);},true);
  mb.addEventListener('change',function(){clearTimeout(timer);save(mb);},true);
  setTimeout(function(){restore(mb);},300);
  var iv=setInterval(function(){
    var still=document.getElementById('mb');
    if(!still){clearInterval(iv);return;}
    if(!still.offsetParent||still.style.display==='none'){
      var f=fieldsOf(still),any=false;
      f.forEach(function(e){if(String(e.value||'').trim())any=true;});
      if(!any)clear(mb);
      clearInterval(iv);
    }
  },1500);
}
function scan(){var mb=document.getElementById('mb');if(mb&&mb.querySelector('input,select,textarea'))watch(mb);}
try{new MutationObserver(scan).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['style','class']});}catch(e){}
if(document.readyState!=='loading')scan();else document.addEventListener('DOMContentLoaded',scan);
window.__psmDraftClear=function(){var mb=document.getElementById('mb');if(mb)clear(mb);};
})();
