
const SUPABASE_URL='https://xqmkrqonnjvspljbupbs.supabase.co';
const SUPABASE_KEY='sb_publishable_Sl-pO2_QLOlRQxvUgmw57Q_MQkUKYM_';
const sb=supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{storage:window.localStorage,persistSession:true,autoRefreshToken:true}});
/* الجلسة بقت محفوظة في localStorage (مش sessionStorage) عشان المستخدم يفضل مسجّل بعد ما يقفل التاب أو التطبيق. ممنوع نمسح توكن الجلسة من localStorage. */
try{localStorage.removeItem('psmSessStart')}catch(_){}
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ROLES={master_admin:'الماستر أدمن',super_admin:'سوبر أدمن (المديرية)',patient_safety_officer:'مسؤول سلامة المرضى'};
const MODS=[['fac','🏥','المنشآت'],['usr','👥','المستخدمون'],['perm','🔐','مصفوفة الصلاحيات'],['gahar','📚','مكتبة معايير GAHAR'],['inc','⚠️','الإبلاغ عن الأحداث العارضة (OVR)'],['capa','🔄','خطط التحسين'],['risk','🛡️','إدارة المخاطر'],['aud','✅','التقييم الذاتي (SAT)'],['pol','📄','السياسات'],['trn','🎓','التدريب'],['cs','📋','تقييم أداء اللجان'],['psikpi','📊','مؤشرات سلامة المرضى'],['games','🎮','الألعاب'],['tests','📝','الاختبارات'],['sys','🩺','حالة النظام'],['kfu','📊','متابعة الأقسام']];
const ALWAYS=['home']; /* ٢٤ ديسمبر: «الملف الشخصي» بقى صلاحية في المصفوفة (مخفي عن مسئولي المستشفيات) */
const ROLE_ORDER=Object.keys(ROLES);
let me=null, facs=[], route='home';
const isMaster=()=>me&&me.role==='master_admin';
const isSuper=()=>me&&['master_admin','super_admin'].includes(me.role);
const isHQ=()=>me&&['master_admin','super_admin'].includes(me.role);
const canAdminFac=()=>me&&['master_admin','super_admin','patient_safety_officer'].includes(me.role);
const canAudit=()=>me&&['master_admin','super_admin','patient_safety_officer'].includes(me.role);
const FT={hospital:'مستشفى',phc:'وحدة رعاية أولية'};
const OFFICER_DEFAULT=['gahar','inc','capa','risk','aud','pol','trn','cs','psikpi','rep','games','frm','ip'];
const allKeys=()=>MODS.filter(m=>m[0]!=='perm').map(m=>m[0]).concat(['frm','ip','me']);
const modListOf=u=>Array.isArray(u.modules)?u.modules:((u.role==='master_admin'||u.role==='super_admin')?allKeys():OFFICER_DEFAULT);
function modAllowed(k){
  if(!me)return false;
  if(ALWAYS.includes(k))return true;
  if(k==='perm')return isMaster();
  if(k==='svy')return isMaster()||modListOf(me).includes('trn');
  if(k==='ramadan')return isMaster();
  return modListOf(me).includes(k);
}
function roleChoices(){
  if(isMaster())return ROLE_ORDER;
  if(me.role==='super_admin')return ['patient_safety_officer'];
  return ['patient_safety_officer'];
}
function modBox(pre,sel,label){
  return `<hr style="margin:12px 0;border:0;border-top:1px solid #edf2fb"><div class="f"><label>${label}</label>
  <div style="display:flex;gap:6px;margin-bottom:8px"><button type="button" class="btn sm ghost" onclick="document.querySelectorAll('[data-mb=${pre}]').forEach(c=>c.checked=true)">تحديد الكل</button><button type="button" class="btn sm ghost" onclick="document.querySelectorAll('[data-mb=${pre}]').forEach(c=>c.checked=false)">إلغاء الكل</button></div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px 10px">${MODS.filter(m=>m[0]!=='perm').map(m=>`<label style="display:flex;align-items:center;gap:6px;font-size:13px"><input type="checkbox" data-mb="${pre}" value="${m[0]}" ${sel.includes(m[0])?'checked':''}>${m[1]} ${m[2]}</label>`).join('')}</div></div>`;
}
const readMods=pre=>Array.from(document.querySelectorAll('[data-mb='+pre+']')).filter(c=>c.checked).map(c=>c.value);
const modSummary=u=>u.role!=='patient_safety_officer'?'كل الوحدات':(Array.isArray(u.modules)?(u.modules.length?u.modules.length+' وحدة':'لا شيء'):'افتراضي');

function show(id){['login','app'].forEach(x=>$('#'+x).style.display='none');$('#'+id).style.display=id==='login'?'flex':'block';
  /* شاشة الدخول لازم ترجع لحالتها الطبيعية: الزرار شغال والرسالة فاضية.
     شاشة «تعذر تحميل النظام» في quality.html بتعطّل الزرار وبتكتب رسالة،
     وكان الزرار بيفضل ميت لحد ما الصفحة تتعملها reload. */
  if(id==='login'){const lb=$('#lb'),le=$('#le');
    /* الزرار بيتعطّل بس في شاشة «تعذر تحميل النظام»: نرجّعه شغال، ونفضّي رسالتها هي
       بس. رسالة الخروج (psm_out_msg) بتتكتب قبل show فممنوع تتمسح. */
    const off=!!(lb&&lb.disabled);
    if(lb){lb.disabled=false;lb.style.opacity='';lb.textContent='دخول'}
    const ofl=$('#ofl'),offfail=$('#offfail');
    if(ofl){ofl.textContent='تشغيل أوفلاين — مكتبة المعايير';ofl.style.background='';ofl.style.color=''}
    if(offfail)offfail.remove();
    if(off&&le)le.textContent=''}}
function openModal(html){$('#mb').innerHTML='<button class="mclose" type="button" onclick="closeModal()" aria-label="إغلاق">✕</button>'+html;$('#md').style.display='flex'}
function openSheet(html){openModal(html);$('#md').classList.add('sheet')}
function closeModal(){$('#md').style.display='none';$('#md').classList.remove('sheet')}
let _fselN=0;window._fselMap={};
function _fselClose(){const ov=document.getElementById('fselov');if(ov)ov.remove();document.body.classList.remove('fsel-open')}
function _fselOpen(id){const e=window._fselMap[id];if(!e)return;const sel=e.sel;
 if(!sel.isConnected){delete window._fselMap[id];return}
 const o0=sel.options[sel.selectedIndex];if(o0)e.btn.querySelector('.fsel-t').textContent=o0.textContent;
 _fselClose();
 const ov=document.createElement('div');ov.className='fsel-ov';ov.id='fselov';
 ov.innerHTML=`<div class="fsel-panel"><button class="mclose" type="button" onclick="_fselClose()" aria-label="إغلاق">✕</button>`+(e.label?`<h3>${esc(e.label)}</h3>`:'')+[...sel.options].map((o,i)=>`<div class="fsel-item${i===sel.selectedIndex?' cur':''}${o.disabled?' dis':''}" onclick="_fselPick('${id}',${i})">${esc(o.textContent)}</div>`).join('')+`</div>`;
 ov.addEventListener('click',ev=>{if(ev.target===ov)_fselClose()});
 document.body.appendChild(ov);document.body.classList.add('fsel-open')}


function _fselPick(id,i){const e=window._fselMap[id];if(!e)return;const o=e.sel.options[i];if(!o||o.disabled)return;
 e.sel.selectedIndex=i;
 e.btn.querySelector('.fsel-t').textContent=o.textContent;
 _fselClose();e.sel.dispatchEvent(new Event('change',{bubbles:true}))}
function enhanceFacSelects(){
 if(window.innerWidth>820)return;
 document.querySelectorAll('select:not([data-fsel]):not([data-nopick])').forEach(sel=>{
  if(sel.disabled||sel.multiple||sel.size>1||!sel.options.length)return;
  try{
   sel.dataset.fsel='1';const id='fs'+(++_fselN);
   const wrap=sel.closest('.f');const lab=wrap?((wrap.querySelector('label')||{}).textContent||''):'';
   const btn=document.createElement('button');btn.type='button';btn.className='fsel-btn';
   const cur=sel.options[sel.selectedIndex];
   btn.innerHTML=`<span class="fsel-t">${esc(cur?cur.textContent:'')}</span><span class="chev">▼</span>`;
   sel.style.display='none';sel.parentNode.insertBefore(btn,sel.nextSibling);
   window._fselMap[id]={sel:sel,btn:btn,label:lab};
   btn.onclick=()=>_fselOpen(id);
   sel.addEventListener('change',()=>{const o=sel.options[sel.selectedIndex];if(o)btn.querySelector('.fsel-t').textContent=o.textContent});
  }catch(err){try{delete sel.dataset.fsel;sel.style.display='';const b=sel.parentNode&&sel.parentNode.querySelector('.fsel-btn');if(b)b.remove()}catch(_e){}}
 });
 for(const id in window._fselMap){const e=window._fselMap[id];
  if(!e.sel.isConnected){if(e.btn.isConnected)e.btn.remove();delete window._fselMap[id];continue}
  const o=e.sel.options[e.sel.selectedIndex];const t=o?o.textContent:'';
  const span=e.btn.querySelector('.fsel-t');if(span&&span.textContent!==t)span.textContent=t}
}
new MutationObserver(()=>enhanceFacSelects()).observe(document.body,{childList:true,subtree:true});
document.addEventListener('DOMContentLoaded',enhanceFacSelects);
function pwPrompt(){openModal(`<div class="panel" style="padding:18px;max-width:420px"><h3 style="margin-bottom:8px">كلمة المرور مؤقتة</h3><p style="color:var(--mut);font-size:14px;margin-bottom:12px">كلمة المرور اللي بتستخدمها مؤقتة. لو محتاج تغيّرها اطلب من الماستر أو السوبر.</p><button class="btn gold" onclick="closeModal();sb.from('profiles').update({must_change_password:false}).eq('id',me.id).then(()=>{})">تمام</button></div>`)}
$('#md').addEventListener('click',e=>{if(e.target.id==='md')closeModal()});

/* ---------- auth ---------- */
$('#lf').addEventListener('submit',async e=>{
  e.preventDefault();$('#le').textContent='';$('#lb').disabled=true;
  const uv=$('#em').value.trim().toLowerCase();const em=uv.includes('@')?uv:uv+'@psm.local';
  /* مفيش نت أو السيرفر مش رادّ: رسالة اتصال + طريق للمكتبة، مش «بيانات الدخول غير صحيحة» */
  const showOff=()=>{
    const le=$('#le');le.textContent='لا يوجد اتصال بالإنترنت';
    const s2=document.createElement('div');
    s2.style.cssText='font-size:12.5px;font-weight:600;color:#6b7a99;margin-top:5px;line-height:1.7';
    s2.textContent='الدخول محتاج إنترنت — للمكتبة استخدم تشغيل أوفلاين';le.appendChild(s2);
    const a=document.createElement('a');a.href='lib.html';a.textContent='افتح المكتبة أوفلاين';
    a.style.cssText='display:inline-block;margin-top:6px;color:#1b4fa3;font-weight:800;text-decoration:underline';
    le.appendChild(document.createElement('br'));le.appendChild(a);
  };
  if(!navigator.onLine){$('#lb').disabled=false;showOff();return}
  let lgErr=null;
  try{({error:lgErr}=await sb.auth.signInWithPassword({email:em,password:$('#pw').value}))}catch(_e){lgErr=_e}
  $('#lb').disabled=false;
  if(lgErr){
    const m=(lgErr&&(lgErr.message||lgErr.name||''))+'';
    const off=!navigator.onLine||(lgErr&&(lgErr.status===0||lgErr.name==='AuthRetryableFetchError'||/fetch|network|load failed|timeout|offline|ERR_/i.test(m)));
    if(off){showOff();return}
    $('#le').textContent='بيانات الدخول غير صحيحة';return
  }
  try{sessionStorage.setItem('psmSessStart',String(Date.now()));sessionStorage.setItem('psmLoginOk','1');sessionStorage.setItem('psmTabAuth','1')}catch(_){}
  try{localStorage.setItem('psm_last_user',uv)}catch(_){}
  /* بعد نجاح الدخول بنعمل تنقّل حقيقي (إعادة تحميل) بدل ما نكمل في نفس الصفحة:
     المتصفح بيسجّل اسم المستخدم وكلمة المرور لما يشوف submit + تنقّل، مش مع submit
     بالجافاسكريبت بس. الجلسة محفوظة في localStorage فهيرجع مسجّل على الرئيسية. */
  try{location.replace(location.pathname+location.search);return}catch(_e){}
  boot();
});

$('#fpw').addEventListener('click',e=>{e.preventDefault();forgotPw()});
function forgotPw(){
  openModal('<h3>نسيت كلمة المرور</h3><p style="color:var(--mut);font-size:14px;margin-bottom:14px">اكتب اسم المستخدم اللي بتدخل بيه. لو الإيميل مسجل عند مسؤول النظام، هيوصلك رابط عليه.</p><div class="f"><label>اسم المستخدم</label><input id="fu" dir="ltr" autocomplete="off" placeholder="اسم المستخدم"></div><p style="color:var(--mut);font-size:12.5px;margin:-6px 0 12px">تغيير كلمة المرور بيتم عن طريق الماستر أو السوبر.</p><div class="err" id="fe"></div><div style="display:flex;gap:8px"><button class="btn gold" id="fs" type="button">ابعت رابط الاستعادة</button><button class="btn ghost" type="button" onclick="closeModal()">رجوع للدخول</button></div><p style="color:var(--mut);font-size:12.5px;margin-top:12px">الرابط صالح 30 دقيقة وبيشتغل مرة واحدة.</p>');
  $('#fs').onclick=async()=>{
    const un=$('#fu').value.trim().toLowerCase();
    if(!un){$('#fe').textContent='اكتب اسم المستخدم';return}
    $('#fs').disabled=true;
    const r=await sb.functions.invoke('create-user',{body:{action:'request',username:un}});
    $('#fs').disabled=false;
    if(r.error||(r.data&&r.data.error)){$('#fe').textContent=(r.data&&r.data.error)||'تعذر الإرسال دلوقتي. حاول تاني.';return}
    $('#fe').innerHTML='<span class="ok">لو الاسم ده موجود وعليه إيميل، الرسالة في الطريق. بص في مجلد السبام كمان.</span>';
  };
}
function resetPw(tok){
  openModal('<h3>كلمة مرور جديدة</h3><p style="color:var(--mut);font-size:14px;margin-bottom:14px">اختار كلمة مرور جديدة لحسابك.</p><div class="f"><label>كلمة المرور الجديدة</label><input id="np1" type="password" dir="ltr" autocomplete="new-password"></div><div class="f"><label>تأكيد كلمة المرور</label><input id="np2" type="password" dir="ltr" autocomplete="new-password"></div><div class="err" id="ne"></div><div style="display:flex;gap:8px"><button class="btn gold" id="nsv" type="button">حفظ كلمة المرور</button><button class="btn ghost" type="button" onclick="closeModal()">إلغاء</button></div><p style="color:var(--mut);font-size:12.5px;margin-top:12px">لو الرابط انتهى، اطلب واحد جديد من شاشة الدخول.</p>');
  $('#nsv').onclick=async()=>{
    const a=$('#np1').value,b=$('#np2').value;
    if(a.length<8){$('#ne').textContent='كلمة المرور 8 أحرف على الأقل';return}
    if(a!==b){$('#ne').textContent='كلمتين المرور مش زي بعض';return}
    $('#nsv').disabled=true;
    const r=await sb.functions.invoke('create-user',{body:{action:'redeem',token:tok,password:a}});
    $('#nsv').disabled=false;
    if(r.error||(r.data&&r.data.error)){$('#ne').textContent=(r.data&&r.data.error)||'تعذر تغيير كلمة المرور';return}
    try{history.replaceState(null,'',location.pathname+location.search)}catch(_e){}
    $('#mb').innerHTML='<div style="text-align:center;padding:8px 4px"><h3>تم تغيير كلمة المرور</h3><p style="color:var(--mut);font-size:14px;margin:8px 0 16px">تقدر تدخل دلوقتي باسم المستخدم وكلمة المرور الجديدة.</p><button class="btn gold" type="button" onclick="closeModal()">تم</button></div>';
  };
}

async function compressImg(fl,maxPx,q){
 try{
  const bmp=await createImageBitmap(fl);
  let w=bmp.width,h=bmp.height;const r=Math.min(1,maxPx/Math.max(w,h));
  w=Math.round(w*r);h=Math.round(h*r);
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;
  cv.getContext('2d').drawImage(bmp,0,0,w,h);
  const bl=await new Promise(res=>cv.toBlob(res,'image/webp',q||0.85));
  if(bl&&bl.size>0&&bl.size<fl.size)return bl;
 }catch(e){}
 return fl;
}
function facLogo(id){const i=document.createElement('input');i.type='file';i.accept='image/png,image/jpeg,image/webp';
 i.onchange=async()=>{const fl=i.files[0];if(!fl)return;
  if(fl.size>4194304||!/^image\/(png|jpeg|webp)$/.test(fl.type)){alert('اللوجو لازم يكون PNG أو JPG أو WEBP وأقل من 4 ميجا');return}
  const bl=await compressImg(fl,512,0.85);
  const ext=(bl.type==='image/webp')?'webp':(fl.type==='image/png'?'png':'jpg'),path=id+'/logo-'+Date.now()+'.'+ext;
  const up=await sb.storage.from('facility-logos').upload(path,bl,{contentType:bl.type,upsert:true});
  if(up.error){alert('تعذر رفع اللوجو');return}
  const url=sb.storage.from('facility-logos').getPublicUrl(path).data.publicUrl;
  const r=await sb.from('facilities').update({logo_url:url}).eq('id',id);
  if(r.error){alert('تعذر الحفظ');return}
  await loadFacs(true);applyBrand();PAGES.fac()};
 i.click()}

const RM_AR={qfiles:'ملف',profiles:'مستخدم',committee_scores:'تقييم لجان',incidents:'حادث',nonconformities:'عدم مطابقة',capa:'خطة تحسين',kpis:'مؤشر',kpi_values:'قيمة مؤشر',psikpi_values:'قيمة مؤشر',risks:'خطر',audits:'تقييم داخلي',policies:'سياسة',trainings:'تدريب',committees:'لجنة',departments:'قسم',departments_head:'قسم يرأسه',user_facilities:'ربط منشأة'};
function rmKindWord(kind,id){if(kind==='user')return 'المستخدم';if(kind==='department')return 'القسم';const f=facs.find(x=>x.id===id);return f&&f.type==='phc'?'الوحدة':'المستشفى'}
async function masterRemove(kind,id){
 if(!isMaster())return;
 const w=rmKindWord(kind,id);
 const r=await sb.rpc('master_removal_preview',{kind:kind,target:id});
 if(r.error||!r.data){alert('تعذر قراءة البيانات المرتبطة');return}
 const p=r.data;
 if(p.is_self){alert('لا يمكنك إزالة حسابك أنت');return}
 const bd=Object.entries(p.breakdown||{}).map(([k,v])=>v+' '+(RM_AR[k]||k)).join('، ');
 const nm=esc(p.name);
 const body=p.mode==='delete'
  ? `<p style="font-weight:700;margin-bottom:8px">سيتم حذف ${w} «${nm}» نهائيًا.</p><p style="color:var(--mut);margin-bottom:8px">لا توجد أي سجلات مرتبطة به، ولا يمكن التراجع عن الحذف.</p>`
  : `<p style="font-weight:700;margin-bottom:8px">${w} «${nm}» مرتبط بـ ${p.total} سجل${bd?' ('+bd+')':''}.</p><p style="color:var(--mut);margin-bottom:8px">${kind==='user'?'لن يُحذف أي شيء: سيتم تعطيل الحساب ومنعه من الدخول، وكل سجلاته تبقى كما هي، ويمكنك إعادة تفعيله لاحقًا.':'لن يُحذف أي شيء: سيتم أرشفة '+w+' وإخفاؤه عن باقي المستخدمين، وكل بياناته تبقى كما هي، ويمكنك إعادته لاحقًا.'}</p>`;
 openModal(`<h3>تأكيد الإزالة</h3>${body}<div class="err" id="rme"></div><div style="display:flex;gap:8px"><button class="btn" id="rmok" style="background:#b3261e;color:#fff">${p.mode==='delete'?'حذف نهائي':(kind==='user'?'تعطيل المستخدم':'أرشفة')}</button><button class="btn ghost" onclick="closeModal()">إلغاء</button></div>`);
 $('#rmok').onclick=async()=>{const b=$('#rmok');b.disabled=true;
  const x=await sb.rpc('master_remove',{kind:kind,target:id});
  if(x.error){b.disabled=false;$('#rme').textContent=/own account/.test(x.error.message)?'لا يمكنك إزالة حسابك أنت':/forbidden/.test(x.error.message)?'غير مسموح':'تعذر التنفيذ';return}
  closeModal();await loadFacs(true);go(kind==='user'?'usr':'fac')}
}
async function masterRestore(kind,id){
 if(!isMaster())return;
 const x=await sb.rpc('master_restore',{kind:kind,target:id});
 if(x.error){alert('تعذر التنفيذ');return}
 closeModal();await loadFacs(true);go(kind==='user'?'usr':'fac')}
async function logout(){psmBootGen++;psmForget('fac:');clearSess();await sb.auth.signOut({scope:'local'});me=null;show('login')}

let botLoaded=false;
function sizeFab(){
  const h=document.getElementById('fab-root');
  if(!h||!h.shadowRoot)return false;
  if(h.shadowRoot.getElementById('psmFabSize'))return true;
  const st=document.createElement('style');
  st.id='psmFabSize';
  st.textContent='@media (max-width:820px){.bpFabWrapper{bottom:88px!important;right:12px!important}.bpFab{width:38px!important;height:38px!important}.bpMessagePreview.bpFABMessagePreview{bottom:140px!important}}'
   +'.bpFabWrapper{opacity:.45!important;transition:opacity .2s}.bpFabWrapper:hover,.bpFabWrapper.psm-drag{opacity:1!important}';
  h.shadowRoot.appendChild(st);
  psmFabDrag(h);
  return true;
}
function psmFabDrag(h){
  const w=h.shadowRoot.querySelector('.bpFabWrapper');if(!w)return;
  const setP=(k,v)=>w.style.setProperty(k,v,'important');
  try{const saved=JSON.parse(localStorage.getItem('psmFabPos')||'null');
    if(saved){const x=Math.min(Math.max(saved.x,4),innerWidth-56),y=Math.min(Math.max(saved.y,40),innerHeight-70);
      setP('left',x+'px');setP('top',y+'px');setP('right','auto');setP('bottom','auto')}}catch(e){}
  let sx,sy,ox,oy,moved=false;
  w.addEventListener('pointerdown',e=>{moved=false;sx=e.clientX;sy=e.clientY;
    const r=w.getBoundingClientRect();ox=r.left;oy=r.top;w.classList.add('psm-drag');
    try{w.setPointerCapture(e.pointerId)}catch(_){}});
  w.addEventListener('pointermove',e=>{if(sx===undefined)return;
    const dx=e.clientX-sx,dy=e.clientY-sy;
    if(!moved&&Math.hypot(dx,dy)<8)return;moved=true;
    const nx=Math.min(Math.max(ox+dx,4),innerWidth-56),ny=Math.min(Math.max(oy+dy,40),innerHeight-70);
    setP('left',nx+'px');setP('top',ny+'px');setP('right','auto');setP('bottom','auto')});
  w.addEventListener('pointerup',()=>{w.classList.remove('psm-drag');
    if(moved){const r=w.getBoundingClientRect();
      const snapX=(r.left+r.width/2)<innerWidth/2?8:innerWidth-r.width-8;
      setP('left',snapX+'px');
      try{localStorage.setItem('psmFabPos',JSON.stringify({x:snapX,y:Math.round(r.top)}))}catch(_){}
      const swallow=ev=>{ev.stopPropagation();ev.preventDefault()};
      w.addEventListener('click',swallow,true);
      setTimeout(()=>w.removeEventListener('click',swallow,true),450)}
    sx=undefined});
  w.addEventListener('pointercancel',()=>{w.classList.remove('psm-drag');sx=undefined});
}
function loadBot(){
  if(botLoaded)return;botLoaded=true;
  const sc=document.createElement('script');sc.src='https://cdn.botpress.cloud/webchat/v5.0/inject.js';
  sc.onload=()=>{let n=0;const t=setInterval(()=>{if(sizeFab()||++n>60)clearInterval(t)},250);try{window.botpress.init({"clientId": "66b1bc05-8581-4fc2-940e-7c3e60ad8398", "configuration": {"version": "v2", "composerPlaceholder": "اسألني أو ارفع ملف PDF للمقارنة...", "botName": "دليل سلامة المرضى", "botAvatar": "https://files.bpcontent.cloud/2026/11/30/09/20261130095414-YCCLFPHN.jpg", "botDescription": "صاحبك في معايير GAHAR وسلامة المرضى 👋", "website": {}, "email": {}, "phone": {}, "termsOfService": {}, "privacyPolicy": {}, "feedbackEnabled": true, "allowFileUpload": true, "soundEnabled": true, "conversationHistory": true, "homePageEnabled": true, "welcomeHeading": "أهلاً بيك! سلامة المرضى تبدأ بسؤال 👋", "welcomeSubtitle": "اسألني عن الكتب والمعايير. ممنوع كتابة أي بيانات مرضى حقيقية.", "conversationStartersEnabled": true, "conversationStarters": [{"id": "5cce1ff1-d93c-4526-b0d2-c5ba17885faf", "text": "اشرح لي أهم معايير GAHAR لسلامة المرضى من الكتب المرفوعة.", "title": "نبدأ بمعايير GAHAR؟", "enabled": true}, {"id": "starter", "text": "إزاي أقدر أساعد في تحسين سلامة المرضى؟", "title": "سلامة المرضى", "enabled": true}, {"id": "starter_2", "text": "إزاي المستشفى تستعد لزيارة أو مسح الاعتماد؟", "title": "الاستعداد للمسح", "enabled": true}], "citationsEnabled": true}})}catch(e){console.warn(e)}};
  document.head.appendChild(sc);
}
let psmBootGen=0; /* رقم جيل: أي boot() جديد بيلغي أي إعادة محاولة قديمة */
async function boot(){
  psmBootGen++;const myGen=psmBootGen;
  try{const om=sessionStorage.getItem('psm_out_msg');if(om){sessionStorage.removeItem('psm_out_msg');const le=$('#le');if(le)le.textContent=om}}catch(_){}
  /* فادي (١٨ ديسمبر): البرنامج يفتح على شاشة الدخول كل مرة، وهو اللي بيدوس «دخول» —
     ميدخلش لوحده. الاستثناء: إعادة التحميل جوه نفس التاب بعد الدخول (تحديث الصفحة
     أو تحديث البرنامج) — الجلسة بتفضل شغالة. أي فتح جديد للتطبيق بيطلب الدخول.
     علامة psmTabAuth بتتكتب وقت الدخول وبتتشال مع أي خروج. */
  try{
    let tab=false;try{tab=sessionStorage.getItem('psmTabAuth')==='1'}catch(_){}
    /* ٢٢ ديسمبر: الرجوع من صفحة داخل الموقع (الألعاب وغيرها اللي بتتفتح في تاب جديد)
       مكانش معاه علامة psmTabAuth، فكان البرنامج بيعمل خروج ويمسح الجلسة من الجهاز كلها.
       التاب ده مش فتح جديد للبرنامج، هو امتداد للتاب اللي فتحه: بنعتبره مسموح. */
    if(!tab){try{
      const rf=document.referrer||'';
      const sub=/(^|\/)(gsr|spot|spot2|survival|quiz|quiz-play|mahkama|mahkama-play|minutes|policy|ramadan|ramadan-admin|survey|attendance|pe-survey|test)\.html/i;
      if(rf.indexOf(location.origin+'/')===0&&sub.test(rf)){tab=true;sessionStorage.setItem('psmTabAuth','1');sessionStorage.setItem('psmSessStart',String(Date.now()))}
    }catch(_){}}
    try{sessionStorage.removeItem('psmLoginOk')}catch(_){}
    /* ٢٤ ديسمبر (فادي): الجلسة المحفوظة تفتح على طول في أي تاب جديد من غير شاشة دخول.
       البوابة القديمة (psmTabAuth) كانت بتطلب الباسورد في كل تاب جديد رغم إن الجلسة
       صالحة ٣٠ يوم. الخروج من زرار «خروج» لسه بينهي الجلسة ويمسحها. */
  }catch(_){}
  const {data:{session}}=await sb.auth.getSession();
  const rh=location.hash.match(/^#reset=([a-f0-9]{64})$/);
  if(window.__psmNeedLogin||!session){show('login');
    /* اسم المستخدم اللي دخل بيه آخر مرة بيتعبّى لوحده؛ كلمة المرور بيسيبها للمتصفح */
    try{const lu=localStorage.getItem('psm_last_user')||'';const eu=$('#em');if(lu&&eu&&!eu.value){eu.value=lu;const pwx=$('#pw');if(pwx)pwx.focus()}}catch(_){}
    if(rh)setTimeout(()=>resetPw(rh[1]),150);return}
  /* only the profile gates the menu: role, modules and facility decide the nav.
     the facilities list fills in behind it and patches the header when it lands */
  const am=(session.user.app_metadata||{});
  /* أي خطأ هنا مش معناه إن الجلسة بايظة: الشبكة ممكن تكون وقعت أو السيرفر رد ٥xx.
     بنفرّق بين خطأ مصادقة صريح (٤٠١ / توكن بايظ) وبين خطأ مؤقت. */
  const isAuthErr=e=>{if(!e)return false;
    const st=e.status||(e.context&&e.context.status)||0,code=String(e.code||''),msg=String(e.message||e.error_description||'');
    return st===401||code==='PGRST301'||/jwt|token|unauthori[sz]ed|session (expired|missing)/i.test(msg)};
  const readProfile=async()=>{
    try{
      const pr=await sb.from('profiles').select('id,full_name,username,role,facility_id,modules,status,must_change_password,last_login').eq('id',session.user.id).maybeSingle();
      return {p:pr.data,error:pr.error||null};
    }catch(e){return {p:null,error:e||new Error('network')}}
  };
  /* إعادة محاولة هادية: المستخدم مش بيتطرد ولا التوكن بيتشال، وأول ما القراءة
     تنجح بيكمّل لوحده من غير ما يكتب الباسورد تاني.
     gen: رقم الجيل وقت بدء المحاولة — أي boot() جديد بيلغيها، فمحاولة قديمة
     مايقدرش تنفّذ signOut ولا boot() بعد ما المستخدم عمل حاجة. */
  const psmRetryBoot=async(rp,opt)=>{
    opt=opt||{};
    const gen=myGen; /* جيل الـboot اللي بدأ المحاولة، مش الجيل الحالي */
    for(const d of [3000,5000,8000,12000,20000]){
      await new Promise(s=>setTimeout(s,d));
      if(gen!==psmBootGen)return; /* المحاولة اتلغت */
      const ap=document.querySelector('#app');
      if(!opt.keepApp&&ap&&getComputedStyle(ap).display==='block')return; /* دخل خلاص */
      /* في فرع التوكن: لو المستخدم رجع لشاشة الدخول (خروج/انتهاء جلسة) نبطّل المحاولة */
      if(opt.keepApp){const lg=document.querySelector('#login');if(lg&&getComputedStyle(lg).display!=='none')return}
      const q=await rp();
      if(gen!==psmBootGen)return;
      if(q.error&&isAuthErr(q.error)){clearSess();try{await sb.auth.signOut({scope:'local'})}catch(_){}show('login');$('#le').textContent='انتهت الجلسة. سجّل الدخول من جديد';return}
      if(!q.error&&q.p&&q.p.status==='active'){if(opt.onOk)opt.onOk(q.p);else boot();return}
      if(!q.error&&q.p&&q.p.status!=='active'){clearSess();await sb.auth.signOut({scope:'local'});show('login');$('#le').textContent='الحساب غير مفعّل. تواصل مع مسؤول النظام';return}
    }
    /* المحاولات خلصت: لازم نقولها، بدل ما الرسالة تفضل «جاري إعادة المحاولة…» */
    if(gen!==psmBootGen)return;
    if(opt.keepApp){alert('تعذر تأكيد بيانات الحساب — راجع الاتصال');return}
    const le=$('#le');if(le)le.textContent='تعذر تأكيد بيانات الحساب — راجع الاتصال';
  };
  const sameAs=u=>u&&me&&u.role===me.role&&u.facility_id===me.facility_id&&JSON.stringify(u.modules||null)===JSON.stringify(me.modules||null);
  if(am.role){
    /* التوكن نفسه بيقول الدور والوحدات: نرسم المنيو فورًا ونأكد من البروفايل في الخلفية */
    me={id:session.user.id,full_name:'',username:'',role:am.role,modules:(am.modules===undefined?null:am.modules),facility_id:(am.facility_id||null),status:'active',email:session.user.email};
    NAV_UNCONFIRMED=true;
    applyBrand();show('app');buildNav();
    const pending=location.hash.slice(1)||'home';
    window.__pendingRoute=pending;
    /* البروفايل اتأكد: نثبّت اللي جاي من قاعدة البيانات ونفكّ حماية المسارات */
    const confirmed=p=>{
      const changed=!sameAs(p);
      me=p;me.email=session.user.email;try{window.__psmLoadSections&&window.__psmLoadSections()}catch(e){}
      sb.from('profiles').update({last_login:new Date().toISOString()}).eq('id',p.id).then(()=>{});
      NAV_UNCONFIRMED=false;
      const target=window.__pendingRoute||route||'home';window.__pendingRoute=null;
      if(changed){buildNav();applyBrand();
        /* لو الصفحة الحالية اتقفلت: الرئيسية */
        go((PAGES[target]&&modAllowed(target))?target:'home');
      } else { go(target); }
      if(p.must_change_password)setTimeout(pwPrompt,500);
    };
    (async()=>{
      const {p,error}=await readProfile();
      if(error&&isAuthErr(error)){ /* التوكن بايظ أو منتهي: ده الخروج الحقيقي الوحيد */
        clearSess();try{await sb.auth.signOut({scope:'local'})}catch(_){}
        show('login');$('#le').textContent='انتهت الجلسة. سجّل الدخول من جديد';return;
      }
      if(error){ /* خطأ مؤقت (شبكة/٥xx/تايم آوت): نعيد المحاولة زي الفرع التاني،
        وحماية المسارات تفضل شغالة لحد ما البروفايل يتأكد فعلًا */
        psmRetryBoot(readProfile,{onOk:confirmed,keepApp:true});return;
      }
      if(!p||p.status!=='active'){clearSess();await sb.auth.signOut({scope:'local'});show('login');$('#le').textContent='الحساب غير مفعّل. تواصل مع مسؤول النظام';return}
      confirmed(p);
    })();
  } else {
    let rp=await readProfile();
    /* محاولتين كمان: الخطأ المؤقت ميطردش المستخدم وميمسحش التوكن */
    for(let i=0;i<2&&rp.error&&!isAuthErr(rp.error);i++){await new Promise(s=>setTimeout(s,900));rp=await readProfile()}
    const {p,error}=rp;
    if(error&&isAuthErr(error)){clearSess();await sb.auth.signOut({scope:'local'});show('login');$('#le').textContent='انتهت الجلسة. سجّل الدخول من جديد';return}
    if(error){ /* مؤقت (شبكة/٥xx/تايم آوت): التوكن بيفضل مكانه وبنعيد المحاولة لوحدنا */
      show('login');$('#le').textContent='تعذر تأكيد بيانات الحساب — جاري إعادة المحاولة…';
      psmRetryBoot(readProfile);return}
    if(!p||p.status!=='active'){clearSess();await sb.auth.signOut({scope:'local'});show('login');$('#le').textContent='الحساب غير مفعّل. تواصل مع مسؤول النظام';return}
    me=p;me.email=session.user.email;try{window.__psmLoadSections&&window.__psmLoadSections()}catch(e){}
    sb.from('profiles').update({last_login:new Date().toISOString()}).eq('id',p.id).then(()=>{});
    applyBrand();show('app');buildNav();go(location.hash.slice(1)||'home');if(p.must_change_password)setTimeout(pwPrompt,500);
  }
  loadFacs().then(()=>{applyBrand();try{const hf=me&&me.facility_id?facs.find(x=>x.id===me.facility_id):null;const av=localStorage.getItem('avatar_'+(me&&me.id))||'';const url=hf&&hf.logo_url?hf.logo_url:(av==='male'?'nurse.webp':av==='female'?'doc.webp':'logo.webp');
   /* ٢٤ ديسمبر: شعار الهيدر بيتثبت بدالة، وبتتنادى تاني بعد أي إعادة رسم — وإلا الصفحة تفضل بدواير فاضية */
   const patchHero=()=>{try{document.querySelectorAll('#main .hero img').forEach(i=>{i.src=url})}catch(e){}};
   patchHero();if(typeof buildNav==='function'&&me&&me.full_name)buildNav();
   /* الرئيسية/الملف الشخصي كانوا بيرسموا «—» بدل اسم المنشأة لأن القائمة بتوصل بعد الرسم */
   if(typeof go==='function'&&me&&me.facility_id&&(route==='home'||route==='me')&&facs.some(x=>x.id===me.facility_id)){try{go(route)}catch(e){}patchHero()}}catch(e){}}).catch(()=>{});
  startSessWatch();
}
function applyBrand(){
  const f=me&&me.facility_id?facs.find(x=>x.id===me.facility_id):null;
  const im=$('#brandLogo'),tx=$('#brandTx');if(!im||!tx)return;
  if(f&&f.logo_url){im.src=f.logo_url;im.classList.add('fl')}else{im.src='logo.webp';im.classList.remove('fl')}
  tx.innerHTML=f?'إدارة سلامة المرضى<br>'+esc(f.name_ar):'إدارة سلامة المرضى<br>بمطروح';
}
/* قراءة واحدة مشتركة: نفس الاستعلام لا يتكرر لو أكتر من شاشة طلبته في نفس اللحظة */
const _PSMQ=new Map();
function psmGet(key,ttl,fn){
 const now=Date.now(),hit=_PSMQ.get(key);
 if(hit&&now-hit.at<ttl)return hit.p;
 const p=Promise.resolve(fn());_PSMQ.set(key,{at:now,p:p}); /* باني استعلامات supabase عنده then بس من غير catch */
 p.catch(()=>{const h=_PSMQ.get(key);if(h&&h.p===p)_PSMQ.delete(key)});
 return p;
}
function psmForget(prefix){try{[..._PSMQ.keys()].forEach(k=>{if(k.indexOf(prefix)===0)_PSMQ.delete(k)})}catch(e){}}
/* قائمة المنشآت: استعلام واحد مشترك ومحفوظ للجلسة — قبل كده كل تنقّل بينزّلها من جديد */
async function loadFacs(force){
 if(force)psmForget('fac:');
 return psmGet('fac:list',600000,async()=>{const {data}=await sb.from('facilities').select('*').order('name_ar');facs=(data||[]).filter(f=>f.status!=='archived');return facs});
}
const facName=id=>{const f=facs.find(x=>x.id===id);return f?f.name_ar:'—'};

/* ---------- navigation ---------- */
const NAV=[
 ['home','🏠','الرئيسية',()=>true],
 ['fac','🏥','المنشآت',()=>true],
 ['usr','👥','المستخدمون',()=>true],
 ['perm','🔐','مصفوفة الصلاحيات',()=>isMaster()],
 ['gahar','📚','مكتبة معايير GAHAR',()=>true],
 ['ramadan','🌙','حكاية أمان',()=>isMaster()],
 ['me','👤','الملف الشخصي',()=>true]
];
const MOBILE=['home','gahar','games'];
const SC_ART={
fac:`<div class="sbadge"><svg viewBox="0 0 100 100"><defs><linearGradient id="scA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#bcd6f8"/></linearGradient></defs><rect x="16" y="36" width="68" height="52" rx="10" fill="url(#scA)"/><rect x="16" y="36" width="68" height="11" rx="5" fill="#eaf3ff"/><rect x="40" y="16" width="20" height="22" rx="6" fill="#f3cf6a"/><rect x="47" y="20" width="6" height="14" rx="2" fill="#fff"/><rect x="43" y="24" width="14" height="6" rx="2" fill="#fff"/><circle cx="35" cy="60" r="6" fill="#12356f"/><circle cx="63" cy="60" r="6" fill="#12356f"/><path d="M40 74 Q49 81 59 74" stroke="#12356f" stroke-width="4.5" fill="none" stroke-linecap="round"/></svg></div>`,
usr:`<div class="sbadge"><svg viewBox="0 0 100 100"><defs><linearGradient id="scB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset="1" stop-color="#d9a521"/></linearGradient><linearGradient id="scC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dff0ff"/><stop offset="1" stop-color="#7fb2ec"/></linearGradient></defs><circle cx="36" cy="42" r="13" fill="#ffd9c2"/><path d="M24 82 Q24 60 36 60 Q48 60 48 82 Z" fill="url(#scB)"/><circle cx="34" cy="40" r="2.3" fill="#7a4a2a"/><circle cx="40" cy="40" r="2.3" fill="#7a4a2a"/><path d="M32 47 Q36 50 40 47" stroke="#7a4a2a" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="66" cy="50" r="11" fill="#ffd9c2"/><path d="M56 84 Q56 66 66 66 Q76 66 76 84 Z" fill="url(#scC)"/><circle cx="63" cy="48" r="2" fill="#7a4a2a"/><circle cx="68.5" cy="48" r="2" fill="#7a4a2a"/><path d="M62 54 Q65 56.5 68 54" stroke="#7a4a2a" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg></div>`,
std:`<div class="sbadge"><svg viewBox="0 0 100 100"><defs><linearGradient id="scD" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8ec5ff"/><stop offset="1" stop-color="#3f7fd4"/></linearGradient><linearGradient id="scE" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd9a8"/><stop offset="1" stop-color="#e79c33"/></linearGradient></defs><rect x="20" y="62" width="60" height="16" rx="5" fill="url(#scD)"/><rect x="26" y="44" width="54" height="16" rx="5" fill="url(#scE)"/><rect x="22" y="26" width="58" height="16" rx="5" fill="#eaf3ff"/><path d="M50 6 l4 8.2 9 1.3 -6.5 6.3 1.5 9 -8-4.2 -8 4.2 1.5-9 -6.5-6.3 9-1.3z" fill="#f3cf6a"/></svg></div>`};
async function backupNow(){
  const b=$('#bkbtn'),s=$('#bks');if(!b||b.disabled)return;
  b.disabled=true;s.textContent='جاري إنشاء النسخة… قد تستغرق دقيقة';
  try{
    const {data:{session}}=await sb.auth.getSession();
    const res=await fetch(window.PSM_DRIVE_URL||'https://script.google.com/macros/s/AKfycbyszAWquKRgFtwdHOP_619TK90cS5T9h2uFgPp6_FHcQGmiElSu5cg56o4ppN4xomZQlA/exec',{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({op:'bk_now',token:session.access_token})});
    const j=await res.json();
    if(j&&j.ok){var tn=(j.tables&&typeof j.tables==='object')?Object.keys(j.tables).length:(j.tables||0);s.innerHTML='<span class="ok">تم إنشاء النسخة في Drive: '+esc(j.folder||'')+' ('+tn+' جدول)</span>';}
    else s.textContent='تعذر إنشاء النسخة: '+esc((j&&j.e)||'خطأ');
  }catch(e){s.textContent='تعذر الاتصال بخدمة النسخ'}
  b.disabled=false;
}
async function permToggle(uid,key,el){
  el.disabled=true;
  const u=(PAGES._pm||[]).find(x=>x.id===uid);if(!u){el.disabled=false;return}
  const cur=new Set(modListOf(u));
  if(el.checked)cur.add(key);else cur.delete(key);
  const arr=[...cur];
  const r=await sb.from('profiles').update({modules:arr}).eq('id',uid);
  el.disabled=false;
  if(r.error){el.checked=!el.checked;$('#pms').textContent='تعذر الحفظ';return}
  u.modules=arr;$('#pms').textContent='تم الحفظ ✓';
  clearTimeout(window._pmsT);window._pmsT=setTimeout(()=>{const s=$('#pms');if(s)s.textContent=''},2000);
}
function buildNav(){
  const items=NAV.filter(n=>n[3]()&&modAllowed(n[0]));
  $('#nav').innerHTML=items.map(n=>`<a data-r="${esc(n[0])}"><i>${esc(n[1])}</i>${esc(n[2])}</a>`).join('');
  const mob=items.filter(n=>MOBILE.includes(n[0])).slice(0,4);
  $('#bot').innerHTML=mob.map(n=>`<a data-r="${esc(n[0])}"><i>${esc(n[1])}</i>${esc(n[2].replace('مكتبة معايير ',''))}</a>`).join('')+`<a data-r="more"><i>☰</i>المزيد</a>`;
  $('#who').innerHTML=`<b>${esc(me.full_name)}</b><br>${ROLES[me.role]}${me.facility_id?'<br>'+esc(facName(me.facility_id)):''}<br><button class="btn sm ghost" style="margin-top:8px" onclick="logout()">خروج</button>`;
  document.querySelectorAll('[data-r]').forEach(a=>a.onclick=()=>{
    const r=a.dataset.r;
    if(r==='more'){openSheet('<h3>المزيد</h3>'+items.map(n=>`<div style="padding:12px 4px;border-bottom:1px solid #edf2fb;font-weight:700" onclick="closeModal();go('${n[0]}')">${n[1]} ${n[2]}</div>`).join('')+'<div style="padding:12px 4px;color:#b33;font-weight:700" onclick="closeModal();logout()">🚪 خروج</div>');return}
    go(r);
  });
}
function biEsc(t){return esc(t).replace(/\(([A-Z]{2,4}\.[0-9]+[^)]{0,20})\)/g,'<bdi dir="ltr">($1)</bdi>')}
function intentBlock(s){
  if(!s.intent_ar)return '';
  const lines=String(s.intent_ar).split(/\n+/).filter(x=>x.trim());
  const body=lines.map(l=>{const m=l.match(/^([\u0621-\u064Aa-j])\)\s*(.+)$/);return m?`<div class="li"><span class="lt">${m[1]} -</span><span>${biEsc(m[2])}</span></div>`:`<div>${biEsc(l)}</div>`}).join('');
  return `<div class="int"><div class="ih">المقصود من المعيار</div>${body}</div>`;
}
function gsrOpen(){
  if($('#gsr_ov'))return;
  const o=document.createElement('div');o.id='gsr_ov';
  o.style.cssText='position:fixed;inset:0;z-index:1200;background:#0b1626;display:flex;flex-direction:column';
  o.innerHTML='<div style="display:flex;align-items:center;gap:10px;background:#0f3270;color:#fff;padding:calc(6px + env(safe-area-inset-top,0px)) 12px 6px;flex:0 0 auto"><b style="flex:1;font-size:15px">🕵️ زيارة مسؤول جهار المفاجئة</b><button onclick="gsrClose()" style="background:#d9a521;color:#0f3270;border:0;border-radius:8px;padding:7px 18px;font:800 14px Cairo;cursor:pointer">✕ إغلاق</button></div>'+
  '<iframe src="gsr.html" title="زيارة مسؤول جهار المفاجئة" style="flex:1 1 auto;width:100%;border:0;background:#0b1626"></iframe>';
  document.body.appendChild(o);
}
function gsrClose(){const o=$('#gsr_ov');if(o)o.remove()}
function closeOverlays(){
 try{if(typeof closeModal==='function')closeModal()}catch(e){}
 try{if(typeof gsrClose==='function')gsrClose()}catch(e){}
 ['fselov','psm-rv','qr_ov','askOv'].forEach(function(id){var el=document.getElementById(id);if(el){try{el.remove()}catch(e){el.style.display='none'}}});
 try{var _fb=document.getElementById('askFab');if(_fb)_fb.style.display=''}catch(e){}
 try{var _ap=document.getElementById('askOv');if(_ap)_ap.style.display='none'}catch(e){}
 try{if(window.__askPanelLoaded&&document.getElementById('askOv'))document.getElementById('askOv').style.display='none'}catch(e){}
 document.querySelectorAll('.side,.side.open').forEach(function(x){x.classList.remove('open','show','active')});
 document.querySelectorAll('#app.side-open,#app.nav-open,body.side-open,body.nav-open').forEach(function(x){x.classList.remove('side-open','nav-open')});
}
/*__PSM_NAV v1 : رقم دور لكل تنقل — أي رندر قديم لسه مستني بيانات مايكتبش على صفحة جديدة */
window.PSM_NAV=window.PSM_NAV||{seq:0};
window.PSM_TOK=function(){return ++window.PSM_NAV.seq};
window.PSM_STALE=function(t){return t!==window.PSM_NAV.seq};
let NAV_UNCONFIRMED=false;
/* مكتبة أوفلاين: نسخة ثابتة على الجهاز — تتحمّل أول ما يفتح تاب المكتبة فقط */
function offLibWarm(){
  if(window.__offWarm)return; window.__offWarm=1;
  if(window.PSMOFF){try{window.PSMOFF.build(function(){})}catch(e){} return}
  const s=document.createElement('script');s.src='offlib.js?v=20261212b';
  s.onload=function(){try{window.PSMOFF.build(function(){})}catch(e){}};
  s.onerror=function(){window.__offWarm=0};
  document.head.appendChild(s);
}
function go(r){
  /* قبل ما البروفايل يأكد التوكن: ممنوع أي تنقّل، بنستنى التأكيد */
  if(NAV_UNCONFIRMED){window.__pendingRoute=r;return}
  closeOverlays();
  if(!modAllowed(r))r='home';
  {const i=navStack.lastIndexOf(r);if(i>=0)navStack.length=i+1;else{navStack.push(r);if(navStack.length>40)navStack.shift()}}
  route=r;location.hash=r;
  if(r==='gahar'&&navigator.onLine){try{offLibWarm()}catch(e){}}
  /* نفضّي الشاشة فورًا: ممنوع يفضل محتوى الصفحة القديمة ظاهر تحت الصفحة الجديدة */
  try{if(window.PSM_TOK)PSM_TOK();var _m0=$('#main');if(_m0){_m0.innerHTML='';_m0.scrollTop=0}}catch(e){}
  document.querySelectorAll('[data-r]').forEach(a=>a.classList.toggle('on',a.dataset.r===r));
  const run=()=>{const f2=PAGES[r]||PAGES.home;const _m=$('#main');if(_m){_m.scrollTop=0;try{_m.innerHTML='<div class="card" data-ph="1" style="padding:16px;display:flex;align-items:center;gap:10px"><span class="psm-spin"></span><span style="color:#6b7a99;font-size:13px">جارٍ التحميل…</span></div>'}catch(e){}}f2();if(_m){var _n=0;var _iv=setInterval(function(){try{var f=_m.firstElementChild;if(!f||(f.getAttribute&&f.getAttribute('data-ph')!=='1')||_m.childElementCount>1||++_n>40){clearInterval(_iv)}}catch(e){clearInterval(_iv)}},200)}};
  if(PAGES[r]){run()}else{(window.PSM_SECT||Promise.resolve()).then(run)}
}
const navStack=[];
function goBack(){navStack.pop();go(navStack[navStack.length-1]||'home')}
function ensureBack(){const m=document.querySelector('#main');if(!m||route==='home'||!me)return;if(m.querySelector('#bk_btn'))return;const b=document.createElement('button');b.type='button';b.id='bk_btn';b.className='btn sm ghost';b.textContent='→ رجوع';b.style.cssText='margin-inline-end:8px;min-height:40px';b.onclick=goBack;const t=m.querySelector('.top');if(t)t.insertBefore(b,t.firstChild);else{const d=document.createElement('div');d.style.cssText='margin-bottom:8px';d.appendChild(b);m.insertBefore(d,m.firstChild)}}
try{new MutationObserver(()=>{clearTimeout(window.__bkT);window.__bkT=setTimeout(ensureBack,120)}).observe(document.querySelector('#main'),{childList:true,subtree:true})}catch(e){}
const title=(t,extra='')=>`<div class="top"><h2>${t}</h2>${extra}</div>`;
const M=$('#main');

/* ================= Monthly PDF report (Q31) =================
   Fully client-side: jsPDF + html2canvas lazy-load from jsdelivr ONLY on "توليد التقرير" click.
   No Drive/Apps Script calls; nothing is uploaded or stored. 6 light Supabase queries per report.
   NOTE: PDF_KPIS / PDF_COMMS duplicate lists private to sections.js (IIFE). If indicators or
   committees change in sections.js, update these copies too (same totals as the sections matrix page). */
const PDF_KPIS=[
['patient_id','تعريف المريض'],['verbal','الأوامر الشفهية والتليفونية'],['critical_results','النتائج الحرجة'],
['handover','التسليم والتسلم'],['falls','حماية المرضى الأكثر عرضة للسقوط'],['pressure_ulcer','نسبة قرح الفراش'],
['vte','حماية المرضى الأكثر عرضة للجلطات الوريدية'],['critical_alarms','الإنذارات الحرجة'],
['catheters','التوصيل غير السليم للقساطر والأنابيب'],['rrt','فريق الاستجابة السريعة'],['cpr','الإنعاش القلبي الرئوي'],
['radiation','نسبة العاملين المعرضين للإشعاع'],['marking','وضع العلامة الجراحية'],['doc_check','التحقق من الوثائق والمعدات'],
['timeout','الوقت المستقطع'],['instrument_count','عد الآلات والأدوات'],['med_rec','التوافق الدوائي'],
['drug_label','تعريف الأدوية'],['high_risk_drugs','الأدوية عالية الخطورة والإلكتروليتات المركزة'],
['lookalike','الأدوية المتشابهة في الشكل أو النطق'],['hand_hygiene','غسيل الأيدي'],
['fire_safety','سلامة البيئة والمنشآت'],['devices','معايير الأجهزة الطبية'],['forbidden_abbrev','الاختصارات الممنوعة']];
const PDF_COMMS=[['patient_safety','لجنة سلامة المرضى'],['drug','لجنة مجلس الدواء'],['mortality','لجنة المراضة والوفيات'],['records','لجنة السجلات الطبية'],['infection','لجنة مكافحة العدوى'],['ohs','لجنة السلامة والصحة المهنية'],['pcc','لجنة الرعاية المتمركزة للمريض']];
const pdfPct=(n,d)=>(n===null||n===undefined||n===''||d===null||d===undefined||d===''||+d===0)?null:Math.round((+n/+d)*1000)/10;
const pdfCol=p=>p===null?'#999999':p>=80?'#1a8f4c':p>=50?'#c9a100':'#c0392b';
const PDF_AM=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const pdfMTxt=m=>PDF_AM[+m.slice(5,7)-1]+' '+m.slice(0,4);
const pdfChip=(p,extra)=>'<span style="display:inline-block;padding:2px 12px;border-radius:999px;font-size:12.5px;font-weight:700;white-space:nowrap;color:#fff;background:'+pdfCol(p)+';'+(extra||'')+'">'+(p===null?'لم يُسجل':p+'%')+'</span>';
const PDF_LIBS=[
 'https://cdn.jsdelivr.net/npm/jspdf@2.5.2/dist/jspdf.umd.min.js',
 'https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js'];
let _pdfLibsP=null;
function loadPdfLibs(){
 if(_pdfLibsP)return _pdfLibsP;
 _pdfLibsP=(async()=>{for(const u of PDF_LIBS){await new Promise((res,rej)=>{const s=document.createElement('script');s.src=u;s.onload=res;s.onerror=()=>rej(new Error('تعذر تحميل مكتبة PDF — تحقق من الإنترنت'));document.head.appendChild(s)})}})();
 return _pdfLibsP;
}
function reportModal(){
 const sup=isSuper();
 const fl=facs.filter(f=>f.status!=='archived').slice().sort((a,b)=>String(a.name_ar).localeCompare(String(b.name_ar),'ar'));
 const m=PSM_DMY.curMonth();
 openModal('<h3>📄 التقرير الشهري PDF</h3>'+
  '<div class="f"><label>الشهر</label>'+PSM_DMY.month({id:'rp_m',value:m})+'</div>'+
  (sup?'<div class="f"><label>المنشأة</label><select id="rp_f"><option value="ALL">كل المستشفيات</option>'+fl.map(f=>'<option value="'+f.id+'">'+esc(f.name_ar)+'</option>').join('')+'</select></div>'
      :'<div class="f"><label>المنشأة</label><div style="padding:8px 0"><b>'+esc(facName(me.facility_id))+'</b></div></div>')+
  '<div class="err" id="rp_e"></div>'+
  '<button class="btn gold" id="rp_go">توليد التقرير</button> <span id="rp_s" style="font-size:13px;color:var(--mut)"></span>');
 $('#rp_go').onclick=()=>{const mv=$('#rp_m').value;const fid=sup?$('#rp_f').value:me.facility_id;if(fid==='ALL'){buildCombined(mv);return}buildReport(fid,mv)};
}
async function _pdfImg(url){
 try{const b=await (await fetch(url,{mode:'cors'})).blob();
  return await new Promise(res=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>res(null);r.readAsDataURL(b)});
 }catch(e){return null}
}
async function buildReport(fid,m){
 const btn=$('#rp_go'),st=$('#rp_s'),er=$('#rp_e');er.textContent='';
 if(!fid){er.textContent='لا توجد منشأة مرتبطة بحسابك';return}
 if(!/^\d{4}-\d{2}$/.test(m)){er.textContent='اختر الشهر';return}
 btn.disabled=true;
 try{
  st.textContent='جارٍ تحميل مكتبة PDF (أول مرة فقط)…';
  await loadPdfLibs();
  st.textContent='جارٍ جلب البيانات…';
  const f=facs.find(x=>x.id===fid);const fname=f?f.name_ar:'—';
  const [y,mm]=m.split('-').map(Number);
  const pm=(mm===1?(y-1):y)+'-'+String(mm===1?12:mm-1).padStart(2,'0');
  const off=(mo)=>((mo>=4&&mo<=10)?'+03:00':'+02:00'); /* Cairo: UTC+3 Apr-Oct, else +2 */
  const ny=mm===12?y+1:y,nm=mm===12?1:mm+1;
  const rs=m+'-01T00:00:00'+off(mm), re=ny+'-'+String(nm).padStart(2,'0')+'-01T00:00:00'+off(nm);
  const nx=ny+'-'+String(nm).padStart(2,'0')+'-01';
  const [kpiR,csR,capaR,audR,ovrR,trnR]=await Promise.all([ /* 6 queries total per report */
   sb.from('psikpi_values').select('month,kpi,num,den').eq('facility_id',fid).in('month',[m,pm]),
   sb.from('committee_scores').select('committee,details').eq('facility_id',fid).eq('month',m),
   sb.from('capa').select('status,created_at').eq('facility_id',fid).gte('created_at',rs).lt('created_at',re),
   sb.from('audits').select('title,details,created_at').eq('facility_id',fid).gte('created_at',rs).lt('created_at',re).order('created_at'),
   sb.from('incidents').select('id',{count:'exact',head:true}).eq('facility_id',fid).gte('details->>occurred',m+'-01').lt('details->>occurred',nx),
   sb.from('trainings').select('title,status,details,created_at').eq('facility_id',fid).gte('created_at',rs).lt('created_at',re).order('created_at')]);
  for(const r of [kpiR,csR,capaR,audR,ovrR,trnR])if(r.error)throw new Error('تعذر جلب البيانات: '+(r.error.message||''));
  const kv={};(kpiR.data||[]).forEach(r=>kv[r.month+'|'+r.kpi]=r);
  const pctOf=(mo,k)=>{const r=kv[mo+'|'+k];return r?pdfPct(r.num,r.den):null};
  const numDen=(mo,k)=>{const r=kv[mo+'|'+k];return r?[r.num,r.den]:[null,null]};
  const kPcts=PDF_KPIS.map(k=>pctOf(m,k[0]));
  const kRec=kPcts.filter(p=>p!==null);
  const kAvg=kRec.length?Math.round(kRec.reduce((a,b)=>a+b,0)/kRec.length*10)/10:null;
  const pPcts=PDF_KPIS.map(k=>pctOf(pm,k[0]));
  const pRec=pPcts.filter(p=>p!==null);
  const pAvg=pRec.length?Math.round(pRec.reduce((a,b)=>a+b,0)/pRec.length*10)/10:null;
  const csMap={};(csR.data||[]).forEach(r=>{const s=r.details&&r.details.scores;if(Array.isArray(s)&&s.length)csMap[r.committee]=Math.round(s.reduce((a,b)=>a+(+b||0),0)/14*100)});
  const csVals=PDF_COMMS.map(c=>csMap[c[0]]).filter(v=>v!==null&&v!==undefined);
  const csAvg=csVals.length?Math.round(csVals.reduce((a,b)=>a+b,0)/csVals.length):null;
  const capaOpen=(capaR.data||[]).filter(r=>r.status!=='closed').length;
  const capaClosed=(capaR.data||[]).filter(r=>r.status==='closed').length;
  const ovrN=ovrR.count||0;
  let trnAtt=0,trnNoNum=0;
  const trnSess=(trnR.data||[]).filter(r=>((r.details||{}).kind||'session')==='session');
  const trnPlans=(trnR.data||[]).filter(r=>(r.details||{}).kind==='plan');
  const trnPlanPct=trnPlans.length?Math.round(trnPlans.filter(x=>x.status==='closed').length/trnPlans.length*100):null;
  const trnProf={};TRN_PROF.forEach(p=>{trnProf[p[0]]=0});
  trnSess.forEach(r=>{const d=r.details||{};const x=String(d.attendees||'').match(/\d+/);if(x)trnAtt+=+x[0];else trnNoNum++;if(d.att)TRN_PROF.forEach(p=>{trnProf[p[0]]+=parseInt(d.att[p[0]])||0})});
  st.textContent='جارٍ تجهيز الصفحات…';
  const logoD=await _pdfImg('logo.webp');
  const facLogoD=f&&f.logo_url?await _pdfImg(f.logo_url):null;
  const today=PSM_DMY.disp(PSM_DMY.todayISO());
  const NAVY='#0f3270',GOLD='#d9a521',GOLD2='#f3cf6a';
  const band=t=>'<div style="background:linear-gradient(135deg,#0f3270,#1b4fa3);color:#fff;padding:16px 26px;display:flex;align-items:center;gap:13px;border-bottom:4px solid '+GOLD+'">'+
   (logoD?'<img src="'+logoD+'" style="width:46px;height:46px;border-radius:50%;border:2px solid '+GOLD2+';object-fit:cover" loading="lazy" decoding="async">':'')+
   '<div style="flex:1"><div style="font-size:19px;font-weight:800">'+t+'</div><div style="font-size:13px;color:#cfe0ff">'+esc(fname)+' — شهر '+pdfMTxt(m)+'</div></div></div>';
  const foot=(i,n)=>'<div style="position:absolute;bottom:0;left:0;right:0;padding:9px 26px;font-size:11px;color:#6b7a99;border-top:1px solid #edf2fb;display:flex;justify-content:space-between"><span>إدارة سلامة المرضى — محافظة مطروح</span><span>صفحة '+i+' من '+n+'</span></div>';
  const satX=(audR.data||[]).find(r=>r.details&&r.details.source==='excel');
  const TP=satX?6:5;
  const TH='padding:7px 8px;background:'+NAVY+';color:#fff;font-size:12.5px;font-weight:700;text-align:right';
  const TD='padding:6px 8px;border-bottom:1px solid #edf2fb;font-size:12.5px;text-align:right';
  const statChip=(l,v,c)=>'<div style="flex:1;min-width:130px;background:#fff;border:1.5px solid #e4e9f5;border-radius:14px;padding:12px;text-align:center"><div style="font-size:26px;font-weight:800;color:'+c+'">'+v+'</div><div style="font-size:12.5px;color:#6b7a99;margin-top:2px">'+l+'</div></div>';
  /* page 1: cover */
  const pg1='<div class="pdfpage" style="background:linear-gradient(160deg,#0f3270 0%,#1b4fa3 70%,#2f6fd6 100%)">'+
   '<div style="position:absolute;top:26px;bottom:26px;left:26px;right:26px;border:3px solid '+GOLD+';border-radius:26px;display:flex;flex-direction:column;align-items:center;padding:44px 40px;box-sizing:border-box;text-align:center;color:#fff">'+
   (logoD?'<img src="'+logoD+'" style="width:140px;height:140px;border-radius:50%;border:4px solid '+GOLD2+';object-fit:cover;background:#fff" loading="lazy" decoding="async">':'')+
   (facLogoD?'<img src="'+facLogoD+'" style="width:76px;height:76px;border-radius:16px;border:2px solid '+GOLD2+';object-fit:cover;background:#fff;margin-top:14px" loading="lazy" decoding="async">':'')+
   '<div style="font-size:17px;margin-top:18px">محافظة مطروح — مديرية الشؤون الصحية</div>'+
   '<div style="font-size:15px;color:'+GOLD2+';font-weight:700">إدارة سلامة المرضى</div>'+
   '<div style="font-size:33px;font-weight:800;margin:24px 0 4px">التقرير الشهري لسلامة المرضى</div>'+
   '<div style="font-size:23px;color:'+GOLD2+';font-weight:800">'+esc(fname)+'</div>'+
   '<div style="font-size:18px;margin-top:6px">عن شهر '+pdfMTxt(m)+'</div>'+
   '<div style="margin:26px 0 8px;width:150px;height:150px;border-radius:50%;border:5px solid '+GOLD2+';display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(255,255,255,.08)">'+
    '<div style="font-size:38px;font-weight:800;color:'+(kAvg===null?'#fff':pdfCol(kAvg)==='#999999'?'#fff':pdfCol(kAvg))+'">'+(kAvg===null?'—':kAvg+'%')+'</div>'+
    '<div style="font-size:12.5px;color:#cfe0ff">متوسط المؤشرات ('+kRec.length+'/'+PDF_KPIS.length+')</div></div>'+
   '<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:8px">'+
    '<span style="background:rgba(255,255,255,.12);border:1px solid '+GOLD2+';border-radius:999px;padding:5px 14px;font-size:13px">اللجان المسجلة: '+csVals.length+'/'+PDF_COMMS.length+'</span>'+
    '<span style="background:rgba(255,255,255,.12);border:1px solid '+GOLD2+';border-radius:999px;padding:5px 14px;font-size:13px">أحداث OVR: '+ovrN+'</span>'+
    '<span style="background:rgba(255,255,255,.12);border:1px solid '+GOLD2+';border-radius:999px;padding:5px 14px;font-size:13px">خطط تحسين مفتوحة: '+capaOpen+'</span>'+
    '<span style="background:rgba(255,255,255,.12);border:1px solid '+GOLD2+';border-radius:999px;padding:5px 14px;font-size:13px">جلسات تدريب: '+(trnR.data||[]).length+'</span></div>'+
   '<div style="margin-top:auto;font-size:12.5px;color:#cfe0ff">صدر بتاريخ '+today+' — إعداد إدارة سلامة المرضى بمحافظة مطروح</div></div></div>';
  /* page 2: indicators */
  const krows=PDF_KPIS.map((k,i)=>{const nd=numDen(m,k[0]);return '<tr><td style="'+TD+'">'+esc(k[1])+'</td><td style="'+TD+';text-align:center">'+(nd[0]===null?'—':nd[0])+'</td><td style="'+TD+';text-align:center">'+(nd[1]===null?'—':nd[1])+'</td><td style="'+TD+';text-align:center">'+pdfChip(kPcts[i])+'</td></tr>'}).join('');
  const pg2='<div class="pdfpage">'+band('مؤشرات سلامة المرضى (٢٤ مؤشرًا)')+
   '<div style="padding:16px 26px 60px">'+
   '<div style="display:flex;gap:10px;margin-bottom:12px">'+statChip('متوسط المؤشرات',kAvg===null?'—':kAvg+'%',kAvg===null?'#6b7a99':pdfCol(kAvg))+statChip('مؤشرات مسجلة',kRec.length+'/'+PDF_KPIS.length,'#1b4fa3')+statChip('اللجان المسجلة',csVals.length+'/'+PDF_COMMS.length,'#1b4fa3')+'</div>'+
   '<table style="width:100%;border-collapse:collapse"><thead><tr><th style="'+TH+'">المؤشر</th><th style="'+TH+';text-align:center;width:70px">البسط</th><th style="'+TH+';text-align:center;width:70px">المقام</th><th style="'+TH+';text-align:center;width:90px">النسبة</th></tr></thead><tbody>'+krows+'</tbody></table>'+
   '<div style="margin-top:10px;font-size:11.5px;color:#6b7a99">الألوان: <b style="color:#1a8f4c">أخضر ≥ 80%</b> · <b style="color:#c9a100">أصفر 50–79%</b> · <b style="color:#c0392b">أحمر &lt; 50%</b></div></div>'+foot(2,TP)+'</div>';
  /* page 3: comparison with previous month */
  const crows=PDF_KPIS.map((k,i)=>{const p=kPcts[i],q=pPcts[i];let d='—',dc='#6b7a99';
   if(p!==null&&q!==null){const df=Math.round((p-q)*10)/10;if(df>0){d='▲ '+df;dc='#1a8f4c'}else if(df<0){d='▼ '+Math.abs(df);dc='#c0392b'}else{d='—';dc='#6b7a99'}}
   return '<tr><td style="'+TD+'">'+esc(k[1])+'</td><td style="'+TD+';text-align:center">'+pdfChip(q)+'</td><td style="'+TD+';text-align:center">'+pdfChip(p)+'</td><td style="'+TD+';text-align:center;font-weight:800;color:'+dc+'">'+d+'</td></tr>'}).join('');
  const pg3='<div class="pdfpage">'+band('مقارنة بالشهر السابق ('+pdfMTxt(pm)+')')+
   '<div style="padding:16px 26px 60px">'+
   '<div style="display:flex;gap:10px;margin-bottom:12px">'+statChip('متوسط '+pdfMTxt(pm),pAvg===null?'—':pAvg+'%',pAvg===null?'#6b7a99':pdfCol(pAvg))+statChip('متوسط '+pdfMTxt(m),kAvg===null?'—':kAvg+'%',kAvg===null?'#6b7a99':pdfCol(kAvg))+statChip('التغير العام',(kAvg!==null&&pAvg!==null)?((kAvg-pAvg>0?'+':'')+(Math.round((kAvg-pAvg)*10)/10)):'—',(kAvg!==null&&pAvg!==null)?(kAvg>=pAvg?'#1a8f4c':'#c0392b'):'#6b7a99')+'</div>'+
   '<table style="width:100%;border-collapse:collapse"><thead><tr><th style="'+TH+'">المؤشر</th><th style="'+TH+';text-align:center;width:110px">'+pdfMTxt(pm)+'</th><th style="'+TH+';text-align:center;width:110px">'+pdfMTxt(m)+'</th><th style="'+TH+';text-align:center;width:80px">التغير</th></tr></thead><tbody>'+crows+'</tbody></table></div>'+foot(3,TP)+'</div>';
  /* page 4: committees */
  const comRows=PDF_COMMS.map(c=>{const v=(csMap[c[0]]===undefined)?null:csMap[c[0]];return '<tr><td style="'+TD+'">'+esc(c[1])+'</td><td style="'+TD+';text-align:center;width:110px">'+pdfChip(v)+'</td><td style="'+TD+';width:46%"><div style="background:#edf2fb;border-radius:6px;height:13px;width:100%"><div style="width:'+(v||0)+'%;background:'+pdfCol(v)+';height:13px;border-radius:6px"></div></div></td></tr>'}).join('');
  const pg4='<div class="pdfpage">'+band('تقييم أداء اللجان الطبية')+
   '<div style="padding:16px 26px 60px">'+
   '<div style="display:flex;gap:10px;margin-bottom:12px">'+statChip('متوسط اللجان',csAvg===null?'—':csAvg+'%',csAvg===null?'#6b7a99':pdfCol(csAvg))+statChip('لجان مسجلة',csVals.length+'/'+PDF_COMMS.length,'#1b4fa3')+'</div>'+
   '<table style="width:100%;border-collapse:collapse"><thead><tr><th style="'+TH+'">اللجنة</th><th style="'+TH+';text-align:center">النسبة</th><th style="'+TH+'">المستوى</th></tr></thead><tbody>'+comRows+'</tbody></table>'+
   '<div style="margin-top:10px;font-size:11.5px;color:#6b7a99">التقييم من 7 معايير (درجة 0–2 لكل معيار). اللون بنفس قاعدة 80/50.</div></div>'+foot(4,TP)+'</div>';
  /* page 5: CAPA + SAT + OVR + training */
  const audRows=(audR.data||[]).map(r=>{const d=r.details||{};return '<tr><td style="'+TD+'">'+esc(d.audit_date||String(r.created_at).slice(0,10))+'</td><td style="'+TD+'">'+esc(r.title||d.scope||'—')+'</td><td style="'+TD+';text-align:center;width:100px"><b>'+esc(d.score||'—')+'</b></td></tr>'}).join('');
  const trnRows=(trnSess).map(r=>{const d=r.details||{};return '<tr><td style="'+TD+'">'+esc(d.session_date||String(r.created_at).slice(0,10))+'</td><td style="'+TD+'">'+esc(d.trainer||'—')+'</td><td style="'+TD+'">'+esc(d.topic||r.title||'—')+'</td><td style="'+TD+';text-align:center;width:70px">'+esc(d.attendees||'—')+'</td></tr>'}).join('');
  const secH=t=>'<div style="margin:14px 0 8px;padding:6px 12px;background:#eef3fc;border-right:4px solid '+GOLD+';color:'+NAVY+';font-weight:800;font-size:15px;border-radius:8px">'+t+'</div>';
  const pg5='<div class="pdfpage">'+band('الخطط والتقييم والتدريب والأحداث')+
   '<div style="padding:14px 26px 60px">'+
   secH('🔄 خطط التحسين (CAPA) خلال الشهر')+
   '<div style="display:flex;gap:10px">'+statChip('مفتوحة / قيد التنفيذ',capaOpen,capaOpen?'#c9a100':'#1a8f4c')+statChip('مغلقة',capaClosed,'#1a8f4c')+'</div>'+
   secH('✅ التقييم الذاتي (SAT)')+
   ((audR.data||[]).length?'<table style="width:100%;border-collapse:collapse"><thead><tr><th style="'+TH+';width:100px">التاريخ</th><th style="'+TH+'">النطاق / العنوان</th><th style="'+TH+';text-align:center">النتيجة</th></tr></thead><tbody>'+audRows+'</tbody></table>':'<div style="font-size:13px;color:#6b7a99;padding:4px 2px">لا توجد تقييمات مسجلة هذا الشهر.</div>')+
   secH('⚠️ الأحداث العارضة (OVR)')+
   '<div style="display:flex;gap:10px">'+statChip('عدد الأحداث المبلغ عنها',ovrN,ovrN?'#c0392b':'#1a8f4c')+'</div>'+
   '<div style="font-size:11.5px;color:#6b7a99;margin-top:4px">العدد بتاريخ وقوع الحدث من نموذج الإبلاغ، لا بتاريخ إدخاله — التفاصيل متاحة في النظام.</div>'+
   secH('🎓 التدريب')+
   '<div style="display:flex;gap:10px;margin-bottom:8px">'+statChip('جلسات التدريب',trnSess.length,'#1b4fa3')+statChip('إجمالي الحضور',trnAtt+(trnNoNum?'+':''),'#1b4fa3')+statChip('تنفيذ الخطة التدريبية',trnPlanPct===null?'—':trnPlanPct+'%',trnPlanPct===null?'#6b7a99':pdfCol(trnPlanPct))+'</div>'+
   (TRN_PROF.some(p=>trnProf[p[0]])?'<div style="font-size:12.5px;color:#16294d;margin:-2px 0 8px"><b>الحضور حسب الفئة:</b> '+TRN_PROF.filter(p=>trnProf[p[0]]).map(p=>p[1]+' <b style="color:#1b4fa3">'+trnProf[p[0]]+'</b>').join(' · ')+'</div>':'')+
   (trnSess.length?'<table style="width:100%;border-collapse:collapse"><thead><tr><th style="'+TH+';width:100px">التاريخ</th><th style="'+TH+';width:130px">المدرب</th><th style="'+TH+'">الموضوع</th><th style="'+TH+';text-align:center">الحضور</th></tr></thead><tbody>'+trnRows+'</tbody></table>':'<div style="font-size:13px;color:#6b7a99;padding:4px 2px">لا توجد جلسات تدريب مسجلة هذا الشهر.</div>')+
   '<div style="font-size:11.5px;color:#6b7a99;margin-top:6px">ملحوظة: نسبة تغطية التدريب من إجمالي العاملين غير متاحة حاليًا لعدم تسجيل إجمالي عدد العاملين بالمنشأة في النظام.</div>'+
   '</div>'+foot(5,TP)+'</div>';
  /* page 6 (conditional): SAT self-assessment Excel chapter detail */
  const pgSat=satX?('<div class="pdfpage">'+band('التقييم الذاتي (SAT) — تفاصيل الفصول من ملف Excel')+
   '<div style="padding:16px 26px 60px">'+
   '<div style="display:flex;gap:10px;margin-bottom:12px">'+
    statChip('النتيجة الإجمالية',esc(satX.details.score||'—'),pdfCol(parseFloat(satX.details.score)))+
    statChip('تاريخ التقييم',esc(satX.details.audit_date||String(satX.created_at).slice(0,10)),'#1b4fa3')+
    statChip('معايير GAHAR 2025','252','#1b4fa3')+'</div>'+
   '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">'+
    ['GSR','EQR','MS','PSFH'].map(k=>{const v=satX.details.categories?satX.details.categories[k]:null;return '<span style="flex:1;min-width:120px;background:#eef3fc;border-radius:10px;padding:8px;text-align:center;font-size:13px">'+k+'<br><b style="font-size:17px;color:'+pdfCol(v)+'">'+(v===null||v===undefined?'—':v+'%')+'</b></span>'}).join('')+'</div>'+
   '<table style="width:100%;border-collapse:collapse"><thead><tr><th style="'+TH+'">الفصل</th><th style="'+TH+';text-align:center;width:100px">النسبة</th><th style="'+TH+'">المستوى</th></tr></thead><tbody>'+
    SAT_CH.map(c=>{const v=satX.details.chapters?satX.details.chapters[c]:null;return '<tr><td style="'+TD+'">'+c+'</td><td style="'+TD+';text-align:center">'+pdfChip(v===undefined?null:v)+'</td><td style="'+TD+';width:46%"><div style="background:#edf2fb;border-radius:6px;height:13px;width:100%"><div style="width:'+(v||0)+'%;background:'+pdfCol(v===undefined?null:v)+';height:13px;border-radius:6px"></div></div></td></tr>'}).join('')+
   '</tbody></table>'+
   '<div style="margin-top:10px;font-size:11.5px;color:#6b7a99">المصدر: ملف التقييم الذاتي المعبأ ('+esc(satX.details.file||'Excel')+') — محفوظ في ملفات المنشأة قسم SAT. اللون بنفس قاعدة 80/50.</div>'+
   '</div>'+foot(6,TP)+'</div>'):'';
  st.textContent='جارٍ توليد الـ PDF…';
  const stage=document.createElement('div');
  stage.style.cssText='position:fixed;left:-10000px;top:0;width:794px;background:#fff;direction:rtl;z-index:-1';
  stage.innerHTML='<style>.pdfpage{width:794px;height:1122px;box-sizing:border-box;background:#fff;overflow:hidden;position:relative;font-family:\'Cairo\',system-ui,sans-serif;color:#16294d}</style>'+pg1+pg2+pg3+pg4+pg5+pgSat;
  document.body.appendChild(stage);
  stage.querySelectorAll('.pdfpage').forEach(pg=>{const ct=pg.children[1];if(!ct||!pg.querySelector('table'))return;
   const over=()=>ct.getBoundingClientRect().bottom-pg.getBoundingClientRect().top>1122;
   for(let k=1;k<=10&&over();k++){pg.querySelectorAll('td,th').forEach(e=>{e.style.padding=Math.max(2,6-k*0.5)+'px 8px';e.style.fontSize=Math.max(9,12.5-k*0.3)+'px'})}});
  try{
   const doc=new window.jspdf.jsPDF({unit:'mm',format:'a4',orientation:'portrait'});
   let first=true;
   for(const pg of stage.querySelectorAll('.pdfpage')){
    const canvas=await html2canvas(pg,{scale:2,useCORS:true,backgroundColor:'#ffffff',logging:false});
    const sliceH=Math.ceil(canvas.width*297/210);
    let yy=0;
    while(yy<canvas.height){
     const h=Math.min(sliceH,canvas.height-yy);
     const t=document.createElement('canvas');t.width=canvas.width;t.height=h;
     t.getContext('2d').drawImage(canvas,0,yy,canvas.width,h,0,0,canvas.width,h);
     if(!first)doc.addPage();first=false;
     doc.addImage(t.toDataURL('image/jpeg',0.93),'JPEG',0,0,210,h*210/canvas.width);
     yy+=h;
    }
   }
   doc.save('تقرير سلامة المرضى - '+fname+' - '+pdfMTxt(m)+'.pdf');
   st.textContent='تم ✔ تم تنزيل التقرير';
  }finally{stage.remove()}
 }catch(e){er.textContent=e.message||'حدث خطأ أثناء توليد التقرير';st.textContent=''}
 finally{btn.disabled=false}
}

/* ================= Combined monthly report (all hospitals) ================= */
function crPrevM(m){const p=m.split('-').map(Number);return (p[1]===1?(p[0]-1):p[0])+'-'+String(p[1]===1?12:p[1]-1).padStart(2,'0')}
function crRange(m){const p=m.split('-').map(Number),y=p[0],mm=p[1];const off=mo=>((mo>=4&&mo<=10)?'+03:00':'+02:00');
 const ny=mm===12?y+1:y,nm=String(mm===12?1:mm+1).padStart(2,'0');
 return {rs:m+'-01T00:00:00'+off(mm),re:ny+'-'+nm+'-01T00:00:00'+off(mm===12?1:mm+1),first:m+'-01',next:ny+'-'+nm+'-01'}}
function crActiveFacs(){return (typeof facs!=='undefined'&&facs?facs:[]).filter(f=>f.status!=='archived').slice().sort((a,b)=>String(a.name_ar).localeCompare(String(b.name_ar),'ar'))}
async function crData(m){
 const R=crRange(m),pm=crPrevM(m);
 const q=async(t,s)=>{const r=await s;if(r.error)throw new Error('تعذر جلب البيانات: '+(r.error.message||''));return r.data||[]};
 const kpi=await q('psikpi_values',sb.from('psikpi_values').select('facility_id,month,kpi,num,den').in('month',[m,pm]).limit(2000));
 const cs=await q('committee_scores',sb.from('committee_scores').select('facility_id,committee,details').eq('month',m).limit(2000));
 const capa=await q('capa',sb.from('capa').select('facility_id,status').gte('created_at',R.rs).lt('created_at',R.re).limit(5000));
 const aud=await q('audits',sb.from('audits').select('facility_id,title,details,created_at').gte('created_at',R.rs).lt('created_at',R.re).limit(5000));
 const inc=await q('incidents',sb.from('incidents').select('facility_id').gte('details->>occurred',R.first).lt('details->>occurred',R.next).limit(5000));
 const trn=await q('trainings',sb.from('trainings').select('facility_id,status,details').gte('created_at',R.rs).lt('created_at',R.re).limit(5000));
 const pe=await q('ps_reports',sb.from('ps_reports').select('facility_id,title,details').like('title','PE-%').limit(5000));
 const list=crActiveFacs().map(f=>{
  const rows=PDF_KPIS.map(k=>{const r=kpi.find(x=>x.facility_id===f.id&&x.month===m&&x.kpi===k[0]);return r?{k:k[0],name:k[1],num:r.num,den:r.den,pct:pdfPct(r.num,r.den)}:null}).filter(Boolean);
  const rec=rows.filter(r=>r.pct!==null);
  const kpiAvg=rec.length?Math.round(rec.reduce((a,b)=>a+b.pct,0)/rec.length*10)/10:null;
  const prevRows=PDF_KPIS.map(k=>{const r=kpi.find(x=>x.facility_id===f.id&&x.month===pm&&x.kpi===k[0]);return r?pdfPct(r.num,r.den):null}).filter(v=>v!==null);
  const prevAvg=prevRows.length?Math.round(prevRows.reduce((a,b)=>a+b,0)/prevRows.length*10)/10:null;
  const comm={};PDF_COMMS.forEach(c=>{const r=cs.find(x=>x.facility_id===f.id&&x.committee===c[0]);if(r){const s=(r.details||{}).scores;if(Array.isArray(s)&&s.length)comm[c[0]]=Math.round(s.reduce((a,b)=>a+(+b||0),0)/14*100)}});
  const cv=Object.values(comm);const commAvg=cv.length?Math.round(cv.reduce((a,b)=>a+b,0)/cv.length):null;
  const satR=aud.find(r=>r.facility_id===f.id&&(r.details||{}).source==='excel');
  const sat=satR?parseFloat(String((satR.details||{}).score||'').replace('%','')):null;
  const peR=pe.find(r=>r.facility_id===f.id&&String((r.details||{}).month||'')===m);
  let pePct=null;
  if(peR){const st=((peR.details||{}).stds||[]);const pv=st.filter(s=>s&&s.p!==null&&s.p!==undefined).map(s=>+s.p);pePct=pv.length?Math.round(pv.reduce((a,b)=>a+b,0)/pv.length*10)/10:null}
  const ovr=inc.filter(x=>x.facility_id===f.id).length;
  const capaOpen=capa.filter(x=>x.facility_id===f.id&&x.status!=='closed').length;
  const capaClosed=capa.filter(x=>x.facility_id===f.id&&x.status==='closed').length;
  const sess=trn.filter(x=>x.facility_id===f.id&&(((x.details||{}).kind||'session')==='session'));
  let att=0;sess.forEach(x=>{const mt=String((x.details||{}).attendees||'').match(/\d+/);if(mt)att+=+mt[0]});
  const plans=trn.filter(x=>x.facility_id===f.id&&((x.details||{}).kind)==='plan');
  const planPct=plans.length?Math.round(plans.filter(x=>x.status==='closed').length/plans.length*100):null;
  return {id:f.id,name:f.name_ar,logo:f.logo_url||null,rows,kpiAvg,kpiN:rec.length,prevAvg,comm,commN:cv.length,commAvg,sat,pe:pePct,ovr,capaOpen,capaClosed,sess:sess.length,att,planPct};
 });
 return {m,pm,list};
}
function crBand(t,sub,logoD){const NAVY='#0f3270',GOLD='#d9a521',GOLD2='#f3cf6a';
 return '<div style="background:linear-gradient(135deg,#0f3270,#1b4fa3);color:#fff;padding:16px 26px;display:flex;align-items:center;gap:13px;border-bottom:4px solid '+GOLD+'">'+
  (logoD?'<img src="'+logoD+'" style="width:46px;height:46px;border-radius:50%;border:2px solid '+GOLD2+';object-fit:cover;background:#fff" loading="lazy" decoding="async">':'')+
  '<div style="flex:1"><div style="font-size:19px;font-weight:800">'+t+'</div><div style="font-size:13px;color:#cfe0ff">'+sub+'</div></div></div>'}
function crFoot(i,n){return '<div style="position:absolute;bottom:0;left:0;right:0;padding:9px 26px;font-size:11px;color:#6b7a99;border-top:1px solid #edf2fb;display:flex;justify-content:space-between"><span>إدارة سلامة المرضى — محافظة مطروح</span><span>صفحة '+i+' من '+n+'</span></div>'}
function crStat(l,v,c){return '<div style="flex:1;min-width:120px;background:#fff;border:1.5px solid #e4e9f5;border-radius:14px;padding:8px 10px;text-align:center"><div style="font-size:20px;font-weight:800;color:'+c+'">'+v+'</div><div style="font-size:11.5px;color:#6b7a99;margin-top:2px">'+l+'</div></div>'}
function crSecH(t){return '<div style="margin:10px 0 6px;padding:5px 12px;background:#eef3fc;border-right:4px solid #d9a521;color:#0f3270;font-weight:800;font-size:14.5px;border-radius:8px">'+t+'</div>'}
function crPages(D,logoD,logoS){
 const NAVY='#0f3270',GOLD='#d9a521',GOLD2='#f3cf6a';
 const TH='padding:7px 8px;background:'+NAVY+';color:#fff;font-size:12px;font-weight:700;text-align:right';
 const TD='padding:6px 8px;border-bottom:1px solid #edf2fb;font-size:12px;text-align:right';
 const n=4+D.list.length+1;
 const mT=pdfMTxt(D.m),pmT=pdfMTxt(D.pm);
 const totOvr=D.list.reduce((a,b)=>a+b.ovr,0);
 const withKpi=D.list.filter(x=>x.kpiN>0).length,withSat=D.list.filter(x=>x.sat!==null).length,withPe=D.list.filter(x=>x.pe!==null).length,withComm=D.list.filter(x=>x.commN>0).length;
 const pages=[];
 /* 1 cover */
 const chips=[['المستشفيات',String(D.list.length)],['أحداث OVR',String(totOvr)],['مستشفيات سجّلت مؤشرات',withKpi+'/'+D.list.length],['تقييم ذاتي',String(withSat)],['إشراك المرضى',String(withPe)]];
 pages.push('<div class="pdfpage" style="background:linear-gradient(160deg,#0f3270 0%,#1b4fa3 70%,#2f6fd6 100%)">'+
  '<div style="position:absolute;top:26px;bottom:26px;left:26px;right:26px;border:3px solid '+GOLD+';border-radius:26px;display:flex;flex-direction:column;align-items:center;padding:44px 40px;box-sizing:border-box;text-align:center;color:#fff">'+
  (logoD?'<img src="'+logoD+'" style="width:130px;height:130px;border-radius:50%;border:4px solid '+GOLD2+';object-fit:cover;background:#fff" loading="lazy" decoding="async">':'')+
  '<div style="font-size:16px;margin-top:16px">محافظة مطروح — مديرية الشؤون الصحية</div>'+
  '<div style="font-size:14px;color:'+GOLD2+';font-weight:700">إدارة سلامة المرضى</div>'+
  '<div style="font-size:30px;font-weight:800;margin:20px 0 4px">التقرير الشهري المجمّع لسلامة المرضى</div>'+
  '<div style="font-size:19px;color:'+GOLD2+';font-weight:800">جميع مستشفيات المحافظة — '+D.list.length+' مستشفيات</div>'+
  '<div style="font-size:16px;margin-top:6px">عن شهر '+mT+'</div>'+
  '<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:22px">'+
   chips.map(c=>'<span style="background:rgba(255,255,255,.12);border:1px solid '+GOLD2+';border-radius:999px;padding:6px 15px;font-size:12.5px">'+c[0]+': <b>'+c[1]+'</b></span>').join('')+'</div>'+
  '<div style="margin-top:auto;font-size:12px;color:#cfe0ff">صدر بتاريخ '+PSM_DMY.disp(PSM_DMY.todayISO())+' — إعداد إدارة سلامة المرضى بمحافظة مطروح</div></div></div>');
 /* 2 comparison */
 const TD2='padding:5px 7px;border-bottom:1px solid #edf2fb;font-size:12px;text-align:right';
 const TH2=TH.replace('padding:7px 8px','padding:6px 5px');
 const chipS=p=>'<span style="display:inline-block;padding:0 9px;line-height:18px;border-radius:999px;font-size:11.5px;font-weight:700;color:#fff;white-space:nowrap;background:'+pdfCol(p)+'">'+(p===null?'لم يُسجل':p+'%')+'</span>';
 let rows='';
 D.list.forEach(h=>{rows+='<tr><td style="'+TD2+';font-weight:700">'+esc(h.name)+'</td>'+
  '<td style="'+TD2+';text-align:center">'+chipS(h.kpiAvg)+'</td>'+
  '<td style="'+TD2+';text-align:center">'+h.kpiN+'/'+PDF_KPIS.length+'</td>'+
  '<td style="'+TD2+';text-align:center">'+chipS(h.commAvg)+'</td>'+
  '<td style="'+TD2+';text-align:center">'+h.commN+'/'+PDF_COMMS.length+'</td>'+
  '<td style="'+TD2+';text-align:center">'+chipS(h.sat)+'</td>'+
  '<td style="'+TD2+';text-align:center">'+chipS(h.pe)+'</td>'+
  '<td style="'+TD2+';text-align:center;font-weight:800">'+h.ovr+'</td>'+
  '<td style="'+TD2+';text-align:center">'+h.capaOpen+'</td>'+
  '<td style="'+TD2+';text-align:center">'+h.sess+'</td>'+
  '<td style="'+TD2+';text-align:center">'+(h.att||'—')+'</td></tr>'});
 const mx=Math.max(1,...D.list.map(x=>x.ovr));
 const bars=D.list.slice().sort((a,b)=>b.ovr-a.ovr).map(h=>'<div style="display:flex;align-items:center;gap:8px;margin-bottom:5px">'+
  '<div style="width:132px;font-size:11px">'+esc(h.name)+'</div>'+
  '<div style="flex:1;background:#edf2fb;border-radius:5px;height:11px;position:relative"><div style="position:absolute;right:0;top:0;height:11px;border-radius:5px;width:'+(h.ovr/mx*100)+'%;background:'+(h.ovr?'#1b4fa3':'#dfe6f3')+'"></div></div>'+
  '<div style="width:26px;text-align:center;font-size:11.5px;font-weight:800">'+h.ovr+'</div></div>').join('');
 const leg=[['#1a8f4c','≥ 80%'],['#c9a100','50–79%'],['#c0392b','أقل من 50%'],['#999999','لم يُسجل']].map(x=>'<span style="display:inline-block;width:9px;height:9px;border-radius:2px;background:'+x[0]+';vertical-align:middle;margin:0 10px 0 4px"></span><span style="font-size:10.5px;color:#4a5a7a">'+x[1]+'</span>').join('');
 pages.push('<div class="pdfpage">'+crBand('مقارنة المستشفيات — جنبًا إلى جنب','شهر '+mT+' · '+D.list.length+' مستشفيات · عمود لكل مؤشر')+
  '<div style="padding:14px 26px 58px"><table style="width:100%;border-collapse:collapse"><thead><tr><th style="'+TH2+'">المستشفى</th>'+
  '<th style="'+TH2+';text-align:center">متوسط المؤشرات</th><th style="'+TH2+';text-align:center">مسجلة</th><th style="'+TH2+';text-align:center">متوسط اللجان</th>'+
  '<th style="'+TH2+';text-align:center">مسجلة</th><th style="'+TH2+';text-align:center">التقييم الذاتي</th><th style="'+TH2+';text-align:center">إشراك المرضى</th>'+
  '<th style="'+TH2+';text-align:center">OVR</th><th style="'+TH2+';text-align:center">CAPA</th><th style="'+TH2+';text-align:center">جلسات</th><th style="'+TH2+';text-align:center">حضور</th></tr></thead><tbody>'+rows+'</tbody></table>'+
  '<div style="margin-top:9px;text-align:center">'+leg+'</div>'+
  crSecH('أحداث OVR المبلّغ عنها — '+mT)+bars+
  '<div style="margin-top:8px;font-size:10.5px;color:#6b7a99">أحداث OVR محسوبة بتاريخ وقوع الحدث كما هو مسجّل في نموذج الإبلاغ، لا بتاريخ إدخاله للنظام.</div>'+
  '</div>'+crFoot(2,n)+'</div>');
 /* 3 KPI matrix */
 const mh=D.list.map(h=>'<th style="'+TH+';text-align:center;font-size:11px">'+esc(h.name.replace('مستشفى ','').replace(' المركزي','').replace(' العام',''))+'</th>').join('');
 let mrows='';
 PDF_KPIS.forEach((k,i)=>{let cells='';D.list.forEach(h=>{const r=h.rows.find(x=>x.k===k[0]);const v=r?r.pct:null;
  cells+='<td style="padding:4px 3px;text-align:center;font-size:11.5px;border-bottom:1px solid #edf2fb;font-weight:800;color:'+(v===null?'#b9c2d4':'#fff')+';background:'+(v===null?'#ffffff':pdfCol(v))+'">'+(v===null?'—':v+'%')+'</td>'});
  mrows+='<tr><td style="'+TD+';padding:3px 6px;font-size:11.5px">'+(i+1)+'. '+esc(k[1])+'</td>'+cells+'</tr>'});
 pages.push('<div class="pdfpage">'+crBand('مصفوفة المؤشرات — '+PDF_KPIS.length+' مؤشرًا × '+D.list.length+' مستشفيات','نسبة كل مؤشر في كل منشأة لشهر '+mT+' · التلوين على قاعدة 80/50')+
  '<div style="padding:14px 26px 60px"><table style="width:100%;border-collapse:collapse"><thead><tr><th style="'+TH+'">المؤشر</th>'+mh+'</tr></thead><tbody>'+mrows+'</tbody></table>'+
  '<div style="margin-top:10px;font-size:11px;color:#6b7a99">«—» تعني أن المنشأة لم تُدخل المؤشر لهذا الشهر، وليست صفرًا.</div></div>'+crFoot(3,n)+'</div>');
 /* 4 committees + SAT/PE/OVR */
 const ch=D.list.map(h=>'<th style="'+TH+';text-align:center;font-size:11px">'+esc(h.name.replace('مستشفى ','').replace(' المركزي','').replace(' العام',''))+'</th>').join('');
 let crows='';
 PDF_COMMS.forEach(c=>{let cells='';D.list.forEach(h=>{const v=(h.comm[c[0]]===undefined)?null:h.comm[c[0]];
  cells+='<td style="padding:4px 3px;text-align:center;font-size:11.5px;border-bottom:1px solid #edf2fb;font-weight:800;color:'+(v===null?'#b9c2d4':'#fff')+';background:'+(v===null?'#ffffff':pdfCol(v))+'">'+(v===null?'—':v+'%')+'</td>'});
  crows+='<tr><td style="'+TD+'">'+esc(c[1])+'</td>'+cells+'</tr>'});
 let srows='';
 D.list.forEach(h=>{srows+='<tr><td style="'+TD+';font-weight:700">'+esc(h.name)+'</td><td style="'+TD+';text-align:center">'+pdfChip(h.sat)+'</td><td style="'+TD+';text-align:center">'+pdfChip(h.pe)+'</td><td style="'+TD+';text-align:center;font-weight:800">'+h.ovr+'</td></tr>'});
 pages.push('<div class="pdfpage">'+crBand('اللجان والتقييم الذاتي وإشراك المرضى','شهر '+mT+' · كل لجنة في صف وكل مستشفى في عمود')+
  '<div style="padding:14px 26px 60px"><table style="width:100%;border-collapse:collapse"><thead><tr><th style="'+TH+'">اللجنة</th>'+ch+'</tr></thead><tbody>'+crows+'</tbody></table>'+
  '<div style="margin-top:8px;font-size:11px;color:#6b7a99">تقييم اللجان من 7 معايير بدرجة 0–2، والنسبة = مجموع الدرجات ÷ 14.</div>'+
  crSecH('التقييم الذاتي وإشراك المرضى وأحداث OVR')+
  '<table style="width:100%;border-collapse:collapse"><thead><tr><th style="'+TH+'">المستشفى</th><th style="'+TH+';text-align:center">التقييم الذاتي (SAT)</th><th style="'+TH+';text-align:center">إشراك المرضى</th><th style="'+TH+';text-align:center">أحداث OVR</th></tr></thead><tbody>'+srows+'</tbody></table>'+
  '</div>'+crFoot(4,n)+'</div>');
 /* per hospital */
 D.list.forEach((h,ix)=>{
  const pg=5+ix;
  const krowsH=h.rows.length?h.rows.map(r=>'<tr><td style="'+TD+'">'+esc(r.name)+'</td><td style="'+TD+';text-align:center">'+(r.num===null?'—':r.num)+'</td><td style="'+TD+';text-align:center">'+(r.den===null?'—':r.den)+'</td><td style="'+TD+';text-align:center">'+pdfChip(r.pct)+'</td></tr>').join(''):'<tr><td colspan="4" style="'+TD+';color:#6b7a99">لا توجد مؤشرات مسجلة لهذا الشهر.</td></tr>';
  const comrows=PDF_COMMS.map(c=>{const v=(h.comm[c[0]]===undefined)?null:h.comm[c[0]];
   return '<tr><td style="'+TD+'">'+esc(c[1])+'</td><td style="'+TD+';text-align:center;width:90px">'+pdfChip(v)+'</td><td style="'+TD+';width:45%"><div style="background:#edf2fb;border-radius:6px;height:12px;width:100%"><div style="width:'+(v||0)+'%;background:'+pdfCol(v)+';height:12px;border-radius:6px;margin-left:auto"></div></div></td></tr>'}).join('');
  pages.push('<div class="pdfpage">'+crBand('قسم المستشفى — '+h.name,'شهر '+mT+' · أرقام هذه الصفحة من بيانات المنشأة في النظام',logoS[h.id]||null)+
   '<div style="padding:16px 26px 60px">'+
   '<div style="display:flex;gap:9px;margin-bottom:12px">'+
    crStat('متوسط المؤشرات ('+h.kpiN+'/'+PDF_KPIS.length+')',h.kpiAvg===null?'—':h.kpiAvg+'%',h.kpiAvg===null?'#6b7a99':pdfCol(h.kpiAvg))+
    crStat('متوسط اللجان ('+h.commN+'/'+PDF_COMMS.length+')',h.commAvg===null?'—':h.commAvg+'%',h.commAvg===null?'#6b7a99':pdfCol(h.commAvg))+
    crStat('التقييم الذاتي',h.sat===null?'—':h.sat+'%',h.sat===null?'#6b7a99':pdfCol(h.sat))+
    crStat('إشراك المرضى',h.pe===null?'—':h.pe+'%',h.pe===null?'#6b7a99':pdfCol(h.pe))+
    crStat('أحداث OVR',String(h.ovr),h.ovr?'#c0392b':'#1a8f4c')+
    crStat('حضور التدريب',String(h.att),'#1b4fa3')+'</div>'+
   crSecH('مؤشرات سلامة المرضى المسجلة')+
   '<table style="width:100%;border-collapse:collapse"><thead><tr><th style="'+TH+'">المؤشر</th><th style="'+TH+';text-align:center;width:70px">البسط</th><th style="'+TH+';text-align:center;width:70px">المقام</th><th style="'+TH+';text-align:center;width:90px">النسبة</th></tr></thead><tbody>'+krowsH+'</tbody></table>'+
   crSecH('تقييم أداء اللجان')+
   '<table style="width:100%;border-collapse:collapse"><thead><tr><th style="'+TH+'">اللجنة</th><th style="'+TH+';text-align:center">النسبة</th><th style="'+TH+'">المستوى</th></tr></thead><tbody>'+comrows+'</tbody></table>'+
   crSecH('الخطط والتدريب')+
   '<div style="display:flex;gap:9px">'+
    crStat('خطط مفتوحة',String(h.capaOpen),h.capaOpen?'#c9a100':'#1a8f4c')+
    crStat('خطط مغلقة',String(h.capaClosed),'#1a8f4c')+
    crStat('جلسات تدريب',String(h.sess),'#1b4fa3')+
    crStat('تنفيذ الخطة التدريبية',h.planPct===null?'—':h.planPct+'%',h.planPct===null?'#6b7a99':pdfCol(h.planPct))+'</div>'+
   '<div style="margin-top:16px;display:flex;justify-content:space-between;font-size:12px;color:#4a5a7a"><span>مسؤول سلامة المرضى بالمنشأة</span><span>مدير إدارة سلامة المرضى</span><span>مدير مديرية الشؤون الصحية</span></div>'+
   '</div>'+crFoot(pg,n)+'</div>');
 });
 /* methodology */
 const srcs=[['المؤشرات','psikpi_values','month, kpi, num, den','سجّلت '+withKpi+' من '+D.list.length+' مستشفيات'],
  ['تقييم اللجان','committee_scores','details.scores (7 درجات ÷ 14)','سجّلت '+withComm+' من '+D.list.length+' مستشفيات'],
  ['التقييم الذاتي','audits','details.score من ملف SAT','سجّل '+withSat+' من '+D.list.length+' مستشفيات'],
  ['إشراك المرضى','ps_reports (PE-*)','details.stds','سجّل '+withPe+' من '+D.list.length+' مستشفيات'],
  ['أحداث OVR','incidents','عدد الأحداث بتاريخ الوقوع details.occurred',''+totOvr+' حدثًا في '+mT],
  ['خطط التحسين','capa','مفتوحة / مغلقة',''+(D.list.reduce((a,b)=>a+b.capaOpen+b.capaClosed,0))+' خطة'],
  ['التدريب','trainings','details.kind=session، attendees',''+(D.list.reduce((a,b)=>a+b.sess,0))+' جلسة']];
 const srows2=srcs.map(r=>'<tr><td style="'+TD+';font-weight:700">'+r[0]+'</td><td style="'+TD+';direction:ltr;text-align:left;font-size:11px">'+r[1]+'</td><td style="'+TD+';font-size:11px">'+r[2]+'</td><td style="'+TD+'">'+r[3]+'</td></tr>').join('');
 const gaps=[];
 if(withKpi<D.list.length)gaps.push('المؤشرات: '+(D.list.length-withKpi)+' مستشفيات بلا أي مؤشر هذا الشهر، وتظهر «—» ولا تُحسب صفرًا.');
 if(withComm<D.list.length)gaps.push('اللجان: '+(D.list.length-withComm)+' مستشفيات بلا تقييم لجان.');
 if(withSat<D.list.length)gaps.push('التقييم الذاتي: '+(D.list.length-withSat)+' مستشفيات بلا ملف SAT.');
 if(withPe<D.list.length)gaps.push('إشراك المرضى: '+(D.list.length-withPe)+' مستشفيات بلا ملف إشراك مرضى.');
 if(!D.list.some(x=>x.capaOpen+x.capaClosed))gaps.push('خطط التحسين: لا توجد أي خطة مسجلة هذا الشهر.');
 if(!D.list.some(x=>x.sess))gaps.push('التدريب: لا توجد جلسات مسجلة.');
 gaps.push('نسبة تغطية التدريب غير متاحة لعدم تسجيل إجمالي عدد العاملين بكل منشأة.');
 pages.push('<div class="pdfpage">'+crBand('منهجية التقرير — من أين تأتي كل خانة','ما يقرأه التقرير من النظام فعليًا، وما ينقصه ليكون شهرًا كاملًا')+
  '<div style="padding:16px 26px 60px"><table style="width:100%;border-collapse:collapse"><thead><tr><th style="'+TH+'">القسم</th><th style="'+TH+'">الجدول</th><th style="'+TH+'">الحقول</th><th style="'+TH+'">الحالة</th></tr></thead><tbody>'+srows2+'</tbody></table>'+
  crSecH('ما ينقص لشهر كامل')+'<ul style="font-size:12px;line-height:1.8;padding-right:18px">'+gaps.map(g=>'<li>'+g+'</li>').join('')+'</ul>'+
  '<div style="margin-top:10px;font-size:11.5px;color:#6b7a99">التقرير لا يخترع رقمًا: أي خانة بلا بيانات تُطبع «—» مع عدد المنشآت المسجّلة.</div></div>'+crFoot(n,n)+'</div>');
 return pages;
}
async function buildCombined(m){
 const btn=$('#rp_go'),st=$('#rp_s'),er=$('#rp_e');er.textContent='';
 if(!isSuper()){er.textContent='هذا التقرير متاح لمدير النظام فقط';return}
 if(!/^\d{4}-\d{2}$/.test(m)){er.textContent='اختر الشهر';return}
 btn.disabled=true;
 try{
  st.textContent='جارٍ تحميل مكتبة PDF (أول مرة فقط)…';await loadPdfLibs();
  st.textContent='جارٍ جلب بيانات كل المستشفيات…';const D=await crData(m);
  st.textContent='جارٍ تجهيز الصفحات…';
  const logoD=await _pdfImg('logo.webp');
  const logoS={};for(const h of D.list){if(h.logo)logoS[h.id]=await _pdfImg(h.logo)}
  const pages=crPages(D,logoD,logoS);
  st.textContent='جارٍ توليد الـ PDF ('+pages.length+' صفحة)…';
  const stage=document.createElement('div');
  stage.style.cssText='position:fixed;left:-10000px;top:0;width:794px;background:#fff;direction:rtl;z-index:-1';
  stage.innerHTML='<style>.pdfpage{width:794px;height:1122px;box-sizing:border-box;background:#fff;overflow:hidden;position:relative;font-family:\'Cairo\',system-ui,sans-serif;color:#16294d}</style>'+pages.join('');
  document.body.appendChild(stage);
  try{
   const doc=new window.jspdf.jsPDF({unit:'mm',format:'a4',orientation:'portrait'});
   let first=true,k=0;
   for(const pg of stage.querySelectorAll('.pdfpage')){
    k++;st.textContent='جارٍ توليد الـ PDF — صفحة '+k+' من '+pages.length+'…';
    const canvas=await html2canvas(pg,{scale:2,useCORS:true,backgroundColor:'#ffffff',logging:false});
    const sliceH=Math.ceil(canvas.width*297/210);
    let yy=0;
    while(yy<canvas.height){
     const hh=Math.min(sliceH,canvas.height-yy);
     const t=document.createElement('canvas');t.width=canvas.width;t.height=hh;
     t.getContext('2d').drawImage(canvas,0,yy,canvas.width,hh,0,0,canvas.width,hh);
     if(!first)doc.addPage();first=false;
     doc.addImage(t.toDataURL('image/jpeg',0.93),'JPEG',0,0,210,hh*210/canvas.width);
     yy+=sliceH;
    }
   }
   doc.save('تقرير سلامة المرضى المجمع - كل المستشفيات - '+pdfMTxt(m)+'.pdf');
   st.textContent='تم ✔ تم تنزيل التقرير';
  }finally{stage.remove()}
 }catch(e){er.textContent=e.message||'حدث خطأ أثناء توليد التقرير';st.textContent=''}
 finally{btn.disabled=false}
}

/* generic report -> PDF (client-side, no print dialog, no browser headers) */
async function htmlToPdf(html,name){
 window.__PSM_BUSY=1; /* ٢٤ ديسمبر: توليد التقرير مش خمول */
 try{
 await loadPdfLibs();
 const land=/size:A4\s+landscape/i.test(html);
 var _mw=/name="psm-w" content="(\d+)"/.exec(html);
 const W=_mw?parseInt(_mw[1],10):(land?1123:794);
 const fr=document.createElement('iframe');
 fr.setAttribute('aria-hidden','true');
 fr.style.cssText='position:fixed;left:-12000px;top:0;border:0;width:'+W+'px;height:600px;background:#fff;z-index:-1';
 document.body.appendChild(fr);
 try{
  await new Promise(res=>{fr.onload=()=>res();fr.srcdoc=html;setTimeout(res,2500)});
  const d=fr.contentDocument;
  try{await Promise.all([].slice.call(d.images).map(im=>im.complete?0:new Promise(r=>{im.onload=im.onerror=r})))}catch(e){}
  await new Promise(r=>setTimeout(r,350));
  const body=d.body;
  const H=Math.max(body.scrollHeight,d.documentElement.scrollHeight,300);
  fr.style.height=H+'px';
  await new Promise(r=>setTimeout(r,250));
  const _brk=[];try{const _ms=d.querySelectorAll('.chartsec,.chart,.pb');for(let _i=0;_i<_ms.length;_i++){const _r=_ms[_i].getBoundingClientRect();const _t=_r.top+(d.documentElement.scrollTop||0);if(_t>0)_brk.push(Math.round(_t))}}catch(e){}
  const canvas=await window.html2canvas(body,{scale:2,useCORS:true,backgroundColor:'#ffffff',logging:false,windowWidth:W,width:W,height:H});
  const doc=new window.jspdf.jsPDF({unit:'mm',format:'a4',orientation:land?'landscape':'portrait'});
  const pw=land?297:210, ph=land?210:297;
  const pxPerPage=Math.floor(canvas.width*ph/pw);
  const _k=canvas.width/W;const _cuts=_brk.map(function(v){return Math.round(v*_k)}).sort(function(a,b){return a-b});
  const ctx=canvas.getContext('2d');
  const blank=y=>{const dd=ctx.getImageData(0,y,canvas.width,1).data;let n=0;for(let i=0;i<dd.length;i+=4){if(dd[i]<245||dd[i+1]<245||dd[i+2]<245)n++}return n<canvas.width*0.02};
  let y=0,first=true;
  while(y<canvas.height){
   let cut=Math.min(pxPerPage,canvas.height-y);
   for(let _ci=0;_ci<_cuts.length;_ci++){const _c=_cuts[_ci];if(_c>y+40&&_c<y+cut){cut=_c-y;break}}
   if(y+cut<canvas.height){for(let k=0;k<140;k++){const yy=y+cut-k;if(yy>y+cut*0.6&&blank(yy)){cut=cut-k;break}}}
   const t=document.createElement('canvas');t.width=canvas.width;t.height=cut;
   t.getContext('2d').drawImage(canvas,0,y,canvas.width,cut,0,0,canvas.width,cut);
   if(!first)doc.addPage();first=false;
   doc.addImage(t.toDataURL('image/jpeg',0.93),'JPEG',0,0,pw,cut*pw/canvas.width);
   y+=cut;
  }
  doc.save(name||'report.pdf');
 }finally{fr.remove()}
 }finally{window.__PSM_BUSY=0}
}
if(window.PSM_PDF_ON||/[?&]pdf=1/.test(location.search))window.htmlToPdf=htmlToPdf;
/* ===== مكتبة GAHAR على الجهاز (IndexedDB) — تنزيل مرة واحدة ثم قراءة محلية =====
   نفس بيانات المكتبة الثابتة (manuals/chapters/standards/measurable_elements).
   طبقة تخزين فقط: لا تلمس أي صلاحية ولا أي استعلام. أي كتابة في المكتبة تُبطلها
   بزر «تحديث المكتبة» أو بفحص عدد المعايير كل 12 ساعة. */
const PSMLIB=(function(){
  const DB='psmLib',VER=1;
  let dp=null;
  function open(){
    if(dp)return dp;
    dp=new Promise((res,rej)=>{
      if(!('indexedDB' in window))return rej(new Error('no-idb'));
      let r;try{r=indexedDB.open(DB,VER)}catch(e){return rej(e)}
      r.onupgradeneeded=()=>{const d=r.result;['man','me','meta'].forEach(s=>{try{if(!d.objectStoreNames.contains(s))d.createObjectStore(s)}catch(e){}})};
      r.onsuccess=()=>res(r.result);
      r.onerror=()=>rej(r.error||new Error('idb'));
    });
    return dp;
  }
  function tx(store,mode,fn){
    return open().then(d=>new Promise((res,rej)=>{
      let t,s,q;
      try{t=d.transaction(store,mode);s=t.objectStore(store);q=fn(s)}catch(e){return rej(e)}
      t.oncomplete=()=>res(q?q.result:true);
      t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error);
    }));
  }
  return {
    getMan:id=>tx('man','readonly',s=>s.get(id)).catch(()=>null),
    putMan:(id,rec)=>tx('man','readwrite',s=>s.put(rec,id)).catch(()=>null),
    getMe:id=>tx('me','readonly',s=>s.get(id)).catch(()=>null),
    putMe:(id,rec)=>tx('me','readwrite',s=>s.put(rec,id)).catch(()=>null),
    meta:()=>tx('meta','readonly',s=>s.get('v')).catch(()=>null),
    setMeta:o=>tx('meta','readwrite',s=>s.put(o,'v')).catch(()=>null),
    clear:()=>Promise.all(['man','me','meta'].map(s=>tx(s,'readwrite',x=>x.clear()))).catch(()=>null)
  };
})();
window.PSMLIB=PSMLIB;

/* ---------- pages ---------- */
function arPl(n,s,d,p,t){n=+n||0;return n===1?s:n===2?d:(n>=3&&n<=10)?p:(t||s)}
const PAGES={
async home(){
  const cnt=async(t,f)=>{let q=sb.from(t).select('*',{count:'exact',head:true});if(f)q=f(q);const {count}=await q;return count??0};
  const gcnt=async()=>{const r=await sb.rpc('gahar_std_count',{p_manual:'1840dcea-feab-4acd-b0d9-a3a76b7229a4'});return (r&&typeof r.data==='number')?r.data:0};
  /* draw the screen at once; the three counts fill in as they arrive */
  const tiles=MODS.filter(m=>modAllowed(m[0])).map(m=>(typeof PAGES[m[0]]==='function'||!window.PSM_SECT_DONE)?`<div class="mod" onclick="go('${m[0]}')"><i>${m[1]}</i>${m[2]}</div>`:`<div class="mod soon"><span class="tag">قريباً</span><i>${m[1]}</i>${m[2]}</div>`).join('');
  const hf=me&&me.facility_id?facs.find(x=>x.id===me.facility_id):null;
  const hlogo=hf&&hf.logo_url?hf.logo_url:null;const avc=hlogo?'av lg':'av';const _avc=localStorage.getItem('avatar_'+(me&&me.id))||'';const _av=hlogo||(_avc==='male'?'nurse.webp':_avc==='female'?'doc.webp':'logo.webp');
  $('#main').innerHTML=`
  <div class="hero"><img class="${avc}" src="${esc(_av)}" alt="" onerror="this.onerror=null;this.classList.remove('lg');this.src='doc.webp'" loading="lazy" decoding="async"><div><h3>أهلاً ${esc(me.full_name)}</h3><p>${ROLES[me.role]}${me.facility_id?' – '+esc(facName(me.facility_id)):' – كل المنشآت'}</p></div><div class="sp"></div><img class="${avc}" src="${esc(_av)}" alt="" onerror="this.onerror=null;this.classList.remove('lg');this.src='nurse.webp'" loading="lazy" decoding="async"></div>
  <div class="cards statrow">
   ${isSuper()?`<div class="scard">${SC_ART.fac}<div class="stxt"><div class="snum" data-n="fac">⋯</div><div class="slbl" data-l="fac">منشآت</div><div class="su"></div></div></div>
   <div class="scard">${SC_ART.usr}<div class="stxt"><div class="snum" data-n="usr">⋯</div><div class="slbl" data-l="usr">مستخدمون نشطون</div><div class="su"></div></div></div>`:''}
   <div class="scard">${SC_ART.std}<div class="stxt"><div class="snum" data-n="std">⋯</div><div class="slbl" data-l="std">معايير في كتاب المستشفيات 2025</div><div class="su"></div></div></div>
  </div>
  ${isMaster()?`<div style="margin:0 0 12px"><button class="btn gold" id="bkbtn" onclick="backupNow()">⬇ نسخة احتياطية الآن</button> <span id="bks" style="font-size:13px;color:var(--mut)"></span></div>`:''}
  ${me.role!=='patient_safety_officer'?'<div style="margin:0 0 14px"><button class="btn gold" onclick="reportModal()">📄 التقرير الشهري PDF</button></div>':''}
  <h3 style="margin:6px 0 10px;color:var(--navy)">الوحدات</h3>
  <div class="mods">${tiles}</div>`;
  const put=(k,v,lbl)=>{const m=document.querySelector('#main .snum[data-n="'+k+'"]');if(m)m.textContent=v;const l=document.querySelector('#main .slbl[data-l="'+k+'"]');if(l&&lbl)l.textContent=lbl};
  cnt('facilities',q=>q.neq('status','archived')).then(v=>put('fac',v,arPl(v,"منشأة","منشأتان","منشآت"))).catch(()=>{});
  cnt('profiles',q=>q.eq('status','active')).then(v=>put('usr',v,arPl(v,"مستخدم نشط","مستخدمان نشطان","مستخدمين نشطين","مستخدمًا نشطًا"))).catch(()=>{});
  gcnt().then(v=>put('std',v,(v>10||v===1?"معيارًا":v===2?"معياران":"معايير")+' في كتاب المستشفيات 2025')).catch(()=>{});
},
async fac(){
  await loadFacs();
  const ord=f=>/تجريبي/.test(f.name_ar)?1:0;
  const list=facs.slice().sort((a,b)=>(ord(a)-ord(b))||String(a.name_ar).localeCompare(String(b.name_ar),'ar'));
  $('#main').innerHTML=title('المنشآت',isSuper()?'<button class="btn gold" onclick="facForm()">+ إضافة منشأة</button>':'')+
   `<div class="fgrid">${list.map(f=>`<div class="fcard" ${isSuper()?`onclick="facForm('${esc(f.id)}')"`:''}>
     <div class="flogo">${f.logo_url?`<img src="${esc(f.logo_url)}" alt="${esc(f.name_ar)}" loading="lazy">`:'<span class="flogo_none">لا يوجد لوجو</span>'}</div>
     <div class="fname">${esc(f.name_ar)}</div>
     <div class="fmeta">${esc(f.code||'')} • ${FT[f.type]||''}</div>
     ${f.status==='archived'?'<span class="badge r">مؤرشفة</span>':''}
     ${isSuper()?`<button class="btn sm ghost" style="margin-top:8px;width:100%" onclick="event.stopPropagation();facLogo('${esc(f.id)}')">${f.logo_url?'تغيير اللوجو':'رفع لوجو'}</button>`:''}
     ${isMaster()?(f.status==='archived'?`<button class="btn sm ghost" style="width:100%" onclick="event.stopPropagation();masterRestore('facility','${esc(f.id)}')">↩ إعادة التفعيل</button>`:`<button class="btn sm" style="width:100%;background:#b3261e;color:#fff" onclick="event.stopPropagation();masterRemove('facility','${esc(f.id)}')">🗑 إزالة</button>`):''}
   </div>`).join('')}</div>`;
 },
async usr(){
  await loadFacs();
  const {data}=await sb.from('profiles').select('id,full_name,username,role,facility_id,modules,status,last_login').order('full_name');
  PAGES._us=data||[];
  $('#main').innerHTML=title('المستخدمون',isSuper()?'<button class="btn gold" onclick="userForm()">+ إضافة مستخدم</button>':'')+
  `<div class="panel"><table><thead><tr><th>الاسم</th><th>اسم المستخدم</th><th>الدور</th><th>المنشأة</th><th>الوحدات</th><th>الحالة</th><th>آخر دخول</th></tr></thead><tbody>${
   PAGES._us.map(u=>`<tr class="row" onclick="userEdit('${esc(u.id)}')"><td>${esc(u.full_name)}</td><td dir="ltr">${esc(u.username||'—')}</td><td>${esc(ROLES[u.role]||u.role||'')}</td><td>${esc(facName(u.facility_id))}</td><td>${modSummary(u)}</td><td><span class="badge ${u.status==='active'?'g':'r'}">${u.status==='active'?'نشط':'معطّل'}</span></td><td>${u.last_login?new Date(u.last_login).toLocaleString('ar-EG-u-nu-latn'):'—'}</td></tr>`).join('')}</tbody></table></div>`;
},
async perm(){
  if(!isMaster()){go('home');return}
  await loadFacs();
  if(!PAGES._us){const {data}=await sb.from('profiles').select('id,full_name,username,role,facility_id,modules,status,last_login').order('full_name');PAGES._us=data||[]}
  PAGES._pm=PAGES._us;
  const cols=MODS.filter(m=>m[0]!=='perm');
  const cell=(u,k)=>{
    const cur=modListOf(u);
    return `<td><input type="checkbox" ${cur.includes(k)?'checked':''} onchange="permToggle('${esc(u.id)}','${esc(k)}',this)"></td>`;
  };
  $('#main').innerHTML=title('مصفوفة الصلاحيات')+`<div class="panel" style="overflow-x:auto"><table class="mx"><thead><tr><th>المستخدم</th>${cols.map(m=>`<th>${m[1]}<br><span style="font-size:11px;font-weight:400">${m[2]}</span></th>`).join('')}</tr></thead><tbody>${PAGES._pm.map(u=>`<tr><td style="text-align:right;white-space:nowrap"><b>${esc(u.full_name)}</b><br><span style="font-size:12px;color:var(--mut)">${esc(ROLES[u.role]||u.role||'')}${u.facility_id?' · '+esc(facName(u.facility_id)):''}</span></td>${cols.map(m=>cell(u,m[0])).join('')}</tr>`).join('')}</tbody></table></div><div id="pms" style="margin-top:8px;font-size:13px;color:var(--mut);min-height:18px"></div>`;
},
async gahar(){
  /* ===== المكتبة: تُنزّل مرة واحدة على الجهاز ثم تُقرأ محليًا (IndexedDB) ===== */
  const META=(await PSMLIB.meta())||{};
  const setMeta=async o=>{Object.assign(META,o);try{await PSMLIB.setMeta(META)}catch(e){}};
  let ms=Array.isArray(META.manuals)&&META.manuals.length?META.manuals.slice():null;
  if(!ms){
    const rm=await sb.from('gahar_manuals').select('*').order('facility_type');
    ms=(rm&&rm.data)||[];
    if(ms.length)await setMeta({manuals:ms});
  }
  ms.sort((a,b)=>(/EOC/.test(a.version)?1:0)-(/EOC/.test(b.version)?1:0)||(a.facility_type<b.facility_type?-1:1));
  if(!ms.length){$('#main').innerHTML=title('مكتبة معايير GAHAR')+'<div class="empty panel">لا يوجد دليل متاح لمنشأتك</div>';return}
  let cur=PAGES._gm&&ms.find(m=>m.id===PAGES._gm)?PAGES._gm:ms[0].id;
  const pAll=async mk=>{let out=[];for(let f=0;;f+=1000){const r=await mk().range(f,f+999);const d=r.data||[];out=out.concat(d);if(d.length<1000)break;if(out.length>=30000){console.warn('PSM pAll: stopped at the 30,000-row cap — results may be incomplete');break}}return out};
  window._gcache=window._gcache||{};
  const prog=(txt,pct)=>{const n=document.getElementById('glibtxt');if(n&&txt)n.textContent=txt;const w=document.getElementById('glibfill');if(w)w.style.width=Math.max(3,Math.min(100,pct||0))+'%'};
  const fetchOne=async mid=>{
    try{
      const ch=await pAll(()=>sb.from('gahar_chapters').select('*').eq('manual_id',mid).order('sort_order').order('code').order('id'));
      if(!ch.length)return {ch:[],st:[]};
      const ids=ch.map(c=>c.id);
      const st=await pAll(()=>sb.from('gahar_standards').select('*').in('chapter_id',ids).order('code').order('id'));
      return {ch:ch,st:st};
    }catch(e){return {ch:[],st:[],err:e}}
  };
  const saveOne=async(mid,o)=>{
    if(!o||!o.ch||!o.ch.length)return;
    const mem=window._gcache[mid]||{};
    window._gcache[mid]={ch:o.ch,st:o.st,me:mem.me||{}};
    try{await PSMLIB.putMan(mid,{ch:o.ch,st:o.st,at:Date.now()})}catch(e){}
  };
  const fromIdb=async mid=>{
    if(window._gcache[mid])return true;
    try{const r=await PSMLIB.getMan(mid);if(r&&r.ch&&r.ch.length){window._gcache[mid]={ch:r.ch,st:r.st,me:{}};return true}}catch(e){}
    return false;
  };
  /* شاشة فورية بمؤشر تقدّم بدل الشاشة الفاضية (تظهر أول مرة فقط) */
  if(!window._gcache[cur]){
    $('#main').innerHTML=title('مكتبة معايير GAHAR')+
     '<div class="card" id="glibbar" style="padding:14px 16px;margin-bottom:10px"><div id="glibtxt" style="font-size:13.5px;color:#22324f;font-weight:700;margin-bottom:8px">جارٍ تجهيز المكتبة…</div>'+
     '<div style="height:8px;background:#e8eef8;border-radius:99px;overflow:hidden"><div id="glibfill" style="height:100%;width:3%;background:linear-gradient(90deg,#2f6fd6,#1b4fa3);border-radius:99px;transition:width .3s"></div></div></div>'+
     '<div class="tree" id="gt"></div>';
  }
  if(!(await fromIdb(cur))){
    prog('جارٍ تنزيل دليلك على الجهاز — مرة واحدة بس…',12);
    const first=await fetchOne(cur);
    if(first.ch.length){await saveOne(cur,first);prog('تم تنزيل دليلك على الجهاز.',60)}
    else{
      const others=ms.filter(mm=>mm.id!==cur);
      let k=0;
      for(const mm of others){
        k++;
        prog('جارٍ تنزيل دليل ('+k+' من '+others.length+')…',60+Math.round(35*k/Math.max(1,others.length)));
        if(await fromIdb(mm.id))continue;
        const o=await fetchOne(mm.id);
        if(o.ch.length){cur=mm.id;await saveOne(mm.id,o);break}
      }
    }
    if(!window._gcache[cur])window._gcache[cur]={ch:[],st:[],me:{}};
  }
  let C=window._gcache[cur];
  PAGES._gm=cur;
  $('#main').innerHTML=title('مكتبة معايير GAHAR')+
  `<div class="bar">${ms.length>1?`<select id="gms">${ms.map(m=>`<option value="${esc(m.id)}" ${m.id===cur?'selected':''}>${esc(m.name_ar)}${/-/.test(m.version)?'':' '+esc(m.version)}</option>`).join('')}</select>`:`<b>${esc(ms[0].name_ar)}${/-/.test(ms[0].version)?'':' '+esc(ms[0].version)}</b>`}<input id="gq" placeholder="بحث بالكود أو الكلمة" style="flex:1"><button type="button" class="btn sm ghost" id="glibr" style="white-space:nowrap">↻ تحديث المكتبة</button><span id="glibst" style="font-size:12px;color:var(--mut)"></span></div>
   <div class="tree" id="gt"></div>`;
  let SHOWUN=true,QQ='';
  const sFlt=(c,q)=>C.st.filter(s=>s.chapter_id===c.id&&(SHOWUN||!s.needs_review)&&(!q||(s.code+' '+((window.GMAP&&GMAP.reqs(_aud,s.code))||[]).join(' ')+(s.text_ar||'')).toLowerCase().includes(q)||c.code.toLowerCase().includes(q)));
  const _curM=ms.find(m=>m.id===cur)||{};const _aud=_curM.facility_type==='phc'?'phc':'hospital';
  const codeH=s=>{let hd=s.code,bk='';if(/^(EQR|GSR)\./.test(s.code)){const h=window.GMAP&&GMAP.handbook(_aud,s.code);if(h){hd=h+' ('+s.code+')';bk=GMAP.BOOK[_aud]}}else if(window.GMAP){const r=GMAP.reqs(_aud,s.code);if(r.length){hd=s.code+' ('+r.join('، ')+')';bk=GMAP.BOOK[_aud]}}return '<b>'+esc(hd)+'</b>'+(bk?' <span class="badge" style="background:#eef3ff;color:#1c3a6e">'+esc(bk)+'</span>':'')};
    const ARORD=['أ','ب','ج','د','هـ','و','ز','ح','ط','ي','ك','ل','م','ن','س','ع','ف','ص','ق','ر','ش','ت','ث','خ','ذ','ض','ظ','غ'];
  const arNorm=c=>{c=(c||'').replace(/ـ/g,'');if(c==='ه')c='هـ';if(c==='ا')c='أ';if(c==='ى')c='ي';return c};
  const elqBlock=(s,mes)=>{
    let raw=(s.intent_ar&&String(s.intent_ar).trim())?String(s.intent_ar):'';
    if(!raw&&s.notes&&String(s.notes).indexOf('الهدف:')>=0)raw=String(s.notes).split('الهدف:').slice(1).join('الهدف:');
    const items=[];
    String(raw).split(/\n+/).forEach(l=>{const m=l.trim().match(/^([\u0621-\u064A]ـ?)\)\s*(.+)$/);if(m)items.push({l:arNorm(m[1]),t:m[2]})});
    if(!items.length)return '';
    let lo=null,hi=null;
    const scan=mes.map(m=>m.text_ar||'').join(' ')+' '+(s.text_ar||'');
    const rm=scan.match(/\(\s*([\u0621-\u064A]ـ?)\s*إلى\s*([\u0621-\u064A]ـ?)\s*\)/);
    if(rm){const a=ARORD.indexOf(arNorm(rm[1])),b=ARORD.indexOf(arNorm(rm[2]));if(a>=0&&b>=a){lo=a;hi=b}}
    const sel=(lo===null)?items:items.filter(x=>{const k=ARORD.indexOf(x.l);return k>=lo&&k<=hi});
    if(!sel.length)return '';
    const body=sel.map(x=>`<div class="li"><span class="lt">${esc(x.l)} -</span><span>${biEsc(x.t)}</span></div>`).join('');
    return `<details class="elq"><summary>إيه هما العناصر؟</summary><div class="elqb">${body}</div></details>`;
  };
  const splitNotes=s=>{
    const LN=String(s.notes||'').split('\n');
    const GH=/^(دليل عملية المسح|دليل عملية المراجعة)\s*:?\s*(.*)$/;
    const NX=/^(الهدف|التصنيف|متطلب سلامة GAHAR|الكلمات الرئيسية|المعايير ذات الصلة|المعيار المقابل في دليل المستشفيات|أدلة الامتثال|دليل عملية المسح|دليل عملية المراجعة)\s*:/;
    let lab='',g=[],rest=[],inG=false;
    LN.forEach(l=>{const t=l.trim();
      if(!inG){const m=t.match(GH);if(m){inG=true;lab=m[1];if(m[2].trim())g.push(m[2].trim());return}}
      else if(NX.test(t)){inG=false;rest.push(l);return}
      if(inG){if(t)g.push(t);return}
      rest.push(l);
    });
    return {lab:lab,g:g,rest:rest.join('\n').replace(/\n{3,}/g,'\n\n').trim()};
  };
  const guideBlock=s=>{const NP2=splitNotes(s);if(!NP2.g.length)return '';
    const body=NP2.g.map(l=>`<div class="li"><span class="lt">-</span><span>${biEsc(l.replace(/^[\-–—•▪●·*]\s*/,''))}</span></div>`).join('');
    return `<div class="int gd"><div class="ih">${esc(NP2.lab)}</div>${body}</div>`};
  const stdH=s=>{const meH=(C.me[s.id]||[]).map(m=>`<div class="me">• ${esc(m.code)}: ${esc(m.text_ar||'')}</div>`).join('');
   const elQ=elqBlock(s,C.me[s.id]||[]);
   const REST=splitNotes(s).rest;
   return `<div class="std">${codeH(s)} ${s.is_mandatory?'<span class="badge r">إلزامي</span>':''}<div>${esc(s.text_ar||'')}</div>${intentBlock(s)}${guideBlock(s)}${elQ}${meH}${(REST||s.source_page)?`<details class="sd"><summary>تفاصيل المصدر</summary>${s.source_page?`<div>المصدر: ${esc(s.source_ref||'')} – صفحة ${s.source_page}</div>`:''}${REST?`<div style="white-space:pre-wrap">${esc(REST)}</div>`:''}</details>`:''}</div>`};
  const meLoad=async c=>{
    const all=C.st.filter(s=>s.chapter_id===c.id).map(s=>s.id);
    const miss=all.filter(id=>!C.me[id]);
    if(!miss.length)return;
    miss.forEach(id=>C.me[id]=[]);
    try{const cached=await PSMLIB.getMe(c.id);if(cached&&Array.isArray(cached.rows)){cached.rows.forEach(r=>{if(C.me[r.standard_id])C.me[r.standard_id].push(r)});return}}catch(e){}
    const rows=await pAll(()=>sb.from('gahar_measurable_elements').select('*').in('standard_id',miss).order('sort_order').order('code').order('id'));
    rows.forEach(r=>{if(C.me[r.standard_id])C.me[r.standard_id].push(r)});
    try{await PSMLIB.putMe(c.id,{rows:rows,at:Date.now()})}catch(e){}
  };
  const fillChap=async(det,c)=>{
    const body=det.querySelector('.cb');
    body.innerHTML=sFlt(c,QQ).map(stdH).join('');
    if(!det.dataset.mld){det.dataset.mld='1';await meLoad(c);body.innerHTML=sFlt(c,QQ).map(stdH).join('')}
  };
  const draw=q=>{
    QQ=(q||'').toLowerCase();
    const html=C.ch.map(c=>{
      const ss=sFlt(c,QQ);
      if(QQ&&!ss.length)return '';
      return `<details data-c="${esc(c.id)}" ${QQ?'open':''}><summary>${esc(c.code)} – ${esc(c.name_ar||'')} <span class="badge">${ss.length}</span></summary><div class="cb"></div></details>`}).join('');
    $('#gt').innerHTML=html||'<div class="empty panel">لم يتم تحميل معايير بعد. يتم الاستيراد من ملف Excel الرسمي للدليل.</div>';
    $('#gt').querySelectorAll('details[open]').forEach(det=>{const c=C.ch.find(x=>x.id===det.dataset.c);if(c)fillChap(det,c)});
  };
  $('#gt').addEventListener('toggle',e=>{const det=e.target;if(det.tagName==='DETAILS'&&det.open&&det.dataset.c){const c=C.ch.find(x=>x.id===det.dataset.c);if(c)fillChap(det,c)}},true);
  draw('');$('#gq').oninput=e=>draw(e.target.value);const g=$('#gms');if(g)g.onchange=e=>{PAGES._gm=e.target.value;PAGES.gahar()};
  const rb=$('#glibr');if(rb)rb.onclick=async()=>{rb.disabled=true;rb.textContent='جارٍ التحديث…';try{await PSMLIB.clear()}catch(e){}window._gcache={};PAGES._gm=cur;PAGES.gahar()};
  const stEl=$('#glibst');
  /* باقي الأدلة تُنزّل في الخلفية مرة واحدة وتُخزّن، وتفتح فورًا بعد كده */
  (async()=>{
    const others=ms.filter(mm=>mm.id!==cur);
    let done=0,empty=0;
    for(const mm of others){
      if(await fromIdb(mm.id)){done++;continue}
      const o=await fetchOne(mm.id);
      if(o&&o.ch&&o.ch.length){await saveOne(mm.id,o)}else{empty++}
      done++;
      if(stEl)stEl.textContent='تجهيز المكتبة للعمل أوفلاين: '+done+' من '+others.length;
    }
    if(stEl)stEl.textContent=others.length?(empty?'المكتبة محفوظة على الجهاز ('+empty+' دليل بدون معايير)':'المكتبة محفوظة على الجهاز وتفتح أوفلاين'):'';
  })();
  /* فحص خفيف: عدد المعايير تغيّر؟ يظهر تنبيه بزر التحديث */
  (async()=>{
    try{
      if(META.checked&&Date.now()-META.checked<12*3600*1000)return;
      const r=await sb.from('gahar_standards').select('id',{count:'exact',head:true});
      const n=(r&&typeof r.count==='number')?r.count:null;
      const old=META.stdN;
      await setMeta({checked:Date.now(),stdN:n});
      if(old!=null&&n!=null&&old!==n&&stEl)stEl.innerHTML='<b style="color:#8a6100">في تحديث للمكتبة — اضغط «\u21bb تحديث المكتبة»</b>';
    }catch(e){}
  })();
},
me(){
  $('#main').innerHTML=title('الملف الشخصي')+`<div class="panel" style="padding:18px;max-width:520px"><p><b>${esc(me.full_name)}</b></p><p style="color:var(--mut)">${ROLES[me.role]}${me.facility_id?' – '+esc(facName(me.facility_id)):''}</p><hr style="margin:14px 0;border:0;border-top:1px solid #edf2fb"><h3 style="margin-bottom:8px">الصورة الرمزية</h3><div class="f"><label>تظهر في الصفحة الرئيسية عندما لا يوجد شعار خاص بالمنشأة</label><select id="avs"><option value="">تلقائي (شعار الوزارة)</option><option value="male">ذكر</option><option value="female">أنثى</option></select></div><hr style="margin:14px 0;border:0;border-top:1px solid #edf2fb"><p style="font-size:13px;color:var(--mut)">كلمة المرور تتغير عن طريق الماستر أو السوبر. لو محتاج كلمة مرور جديدة اطلبها منهم.</p></div>`;
  const _avs=$('#avs');_avs.value=localStorage.getItem('avatar_'+me.id)||'';_avs.onchange=e=>{if(e.target.value)localStorage.setItem('avatar_'+me.id,e.target.value);else localStorage.removeItem('avatar_'+me.id)};

},
async games(){
  const base=location.origin+location.pathname.replace(/[^\/]*$/,'');
  const myF=()=>{const el=$('#gm_f');const id=(el&&el.value)||(me&&me.facility_id)||'';const f=facs.find(x=>x.id===id);return f||null};
  const SP_URL=()=>{const f=myF();return base+'spot.html'+(f&&f.code?('?h='+encodeURIComponent(f.code)):'')};
  window.gmCopy=(k)=>{const u=k==='spot'?SP_URL():k==='survival'?base+'survival.html':k==='quiz'?base+'quiz-play.html':k==='mahkama'?base+'mahkama-play.html':base+'gsr.html';const done=()=>alert('تم نسخ رابط اللعبة. أرسله لفريقك: لا يحتاج تسجيل دخول ولا يفتح أي جزء آخر من الموقع.');try{navigator.clipboard.writeText(u).then(done,()=>prompt('انسخ الرابط:',u))}catch(e){prompt('انسخ الرابط:',u)}};
  /* app=1: علامة إن البرنامج هو اللي فتح اللعبة — التاب الجديد مابياخدش sessionStorage،
     واللعبة كانت بترجع للبرنامج وتعمل خروج. العلامة دي بتخلي الرجوع آمن. */
  const appUrl=u=>u+((u.indexOf('?')>=0)?'&':'?')+'app=1';
  window.gmOpen=()=>{try{sessionStorage.setItem('psmGameNav','1')}catch(e){};window.open(appUrl(SP_URL()),'_blank','noopener')};
  window.svOpen=()=>{try{sessionStorage.setItem('psmGameNav','1')}catch(e){};window.open(appUrl(base+'survival.html'),'_blank','noopener')};
  window.qzOpen=()=>{try{sessionStorage.setItem('psmGameNav','1')}catch(e){};window.open(appUrl(base+'quiz.html'),'_blank','noopener')};
  window.mkOpen=()=>{try{sessionStorage.setItem('psmGameNav','1')}catch(e){};window.open(appUrl(base+'mahkama.html'),'_blank','noopener')};
  const hq=isHQ();
  const fsel=hq?'<div class="card" style="padding:10px 14px;margin-bottom:12px"><b style="color:var(--navy)">المستشفى الذي يُنسب إليه رابط اللعبة:</b> <select id="gm_f" onchange="gmRefresh()" style="margin-inline-start:8px">'+facs.filter(f=>f.status!=='archived').map(f=>'<option value="'+f.id+'">'+esc(f.name_ar)+'</option>').join('')+'</select></div>':'';
  const GAMES=[
   {icon:'🕵️',name:'زيارة مسؤول جهار المفاجئة',desc:'محاكاة تدريبية: أنت مراجع GAHAR في زيارة مفاجئة لمستشفيات مطروح. تجوّل في المناطق وافحص المواقف المرتبطة بمتطلبات GSR من كتيّب 2025، وتُرسَل إجاباتك ونتيجتك إلى النموذج مباشرة.',open:'gsrOpen()',k:'gsr'},
   {icon:'🔍',name:'اكتشف الخطأ',desc:'ثماني غرف بمستشفيات مطروح، وفي كل غرفة مخالفات مخفية لمعايير GAHAR. اضغط على الخطأ في الصورة خلال 90 ثانية، ثم اعرف سببه والمعيار المرتبط به. تُسجَّل نتيجة كل لاعب مرة واحدة في قاعدة بيانات الموقع.',open:'gmOpen()',k:'spot'},
   {icon:'🪜',name:'سلم النجاة',desc:'سؤال بعد سؤال من معايير GAHAR، ١٥ مستوى من السهل إلى الصعب، ومحطتا أمان عند السؤال ٥ و١٠. غلطة أو وقت يخلص توقف الجولة، وعندك ٣ وسائل مساعدة. تُسجَّل نتيجة كل لاعب في قاعدة بيانات الموقع.',open:'svOpen()',k:'survival'},
   {icon:'🎯',name:'تحدي سلامة المرضى',desc:'مسابقة مباشرة: انت تفتح شاشة المضيف ويظهرلك كود الغرفة، واللاعبون يدخلون من الموبايل بالكود ويجاوبوا قبل ما الوقت يخلص. الترتيب بيتحدّث بعد كل سؤال.',open:'qzOpen()',k:'quiz'},
   {icon:'⚖️',name:'محكمة التدريب',desc:'خمسة ظروف بتتحاكم في خمس «غرف»: الجهل، التراخي، العُدّة، الغياب، الميزانية. كل ظرف ٦ دقايق — الفريق بيختار الحكم والحجة والتشخيص والمحكمة، والأسئلة كلها بزرار بتتحسب لوحدها. في الآخر ترتيب الفرق وتحليل الاحتياج التدريبي وتقرير PDF.',open:'mkOpen()',k:'mahkama'}];
  const gmNote='<div class="card" style="padding:12px 14px;margin-bottom:12px;font-size:13.5px;line-height:1.9;color:#16294d">كل نتيجة بتتسجّل في النظام كمان (مش في Google Form بس)، وتقدر تشوفها من «الألعاب ← نتائج الألعاب».</div>';
  $('#main').innerHTML='<div id="gm_wrap">'+title('الألعاب')+gmNote+fsel+
  '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px">'+
  GAMES.map(g=>'<div class="card" style="text-align:center;padding:24px 14px">'+
  '<div style="font-size:50px">'+g.icon+'</div>'+
  '<h3 style="margin:10px 0 6px;color:var(--navy);font-size:17px">'+g.name+'</h3>'+
  '<p style="color:var(--mut);font-size:13px;line-height:1.9;margin:0 0 14px">'+g.desc+'</p>'+
  '<button class="btn gold" style="padding:10px 30px;font-size:16px" onclick="'+g.open+'">▶ العب</button> '+
  '<button class="btn" style="padding:10px 16px;font-size:14px;margin-top:6px" onclick="gmCopy(\''+g.k+'\')">🔗 نسخ رابط للفريق</button>'+
  (g.k==='quiz'?'<div style="font-size:11px;color:var(--mut);margin-top:8px">اللاعبون يدخلون من رابط اللعب بالكود اللي بيظهر عندك.</div>':g.k==='spot'?'<div id="gm_lnk" style="direction:ltr;font-size:11px;color:var(--mut);word-break:break-all;margin-top:8px"></div>':g.k==='survival'?'<div style="font-size:11px;color:var(--mut);margin-top:8px">تُسجَّل نتيجة كل لاعب في قاعدة بيانات الموقع.</div>':'<div style="font-size:11px;color:var(--mut);margin-top:8px">النتائج تصل إلى نموذج Google كما هي.</div>')+
  '</div>').join('')+'</div><div id="gm_res" style="margin-top:16px"></div></div>';
  window.__gmPadFix=()=>{const w=$('#gm_wrap');if(!w)return;let h=0;try{const ph=document.getElementById('pwahelp');if(ph){const st=getComputedStyle(ph),bb=ph.getBoundingClientRect();if(st.display!=='none'&&bb.height>0)h=Math.round(bb.height)}}catch(e){}w.style.paddingBottom=(h+24)+'px'};
  __gmPadFix();
  if(window.__gmPadIv)clearInterval(window.__gmPadIv);
  window.__gmPadIv=setInterval(()=>{if(!$('#gm_wrap')){clearInterval(window.__gmPadIv);window.__gmPadIv=null;return}__gmPadFix()},1000);

  window.gmRefresh=()=>{const e=$('#gm_lnk');if(e)e.textContent=SP_URL()};gmRefresh();
  const R=$('#gm_res');R.innerHTML='<div class="card">جارٍ تحميل نتائج اللعبة…</div>';
  let rows=[];
 const GNAME={spot:'اكتشف الخطأ',gsr:'زيارة جهار المفاجئة',survival:'سلم النجاة',quiz:'تحدي سلامة المرضى'};
  try{const r=await sb.from('game_results').select('id,player,facility_id,game,created_at,score,total,detail,secs,found').order('created_at',{ascending:false}).limit(3000);if(r.error)throw r.error;rows=r.data||[]}catch(e){R.innerHTML='<div class="card" style="color:#c0392b">تعذر تحميل نتائج اللعبة</div>';return}
  const ERR=[[["عنبر الباطنة · مطروح العام","بقعة سائلة على أرضية الممر بدون علامة تحذير","ICD.10 · EFS.07"],["عنبر الباطنة · مطروح العام","أسطوانة أكسجين ملقاة على الأرض غير مثبتة","EFS.06 · EFS.07"],["عنبر الباطنة · مطروح العام","حاوية الأدوات الحادة ممتلئة وفائضة","IPC.08 · EFS.06"],["عنبر الباطنة · مطروح العام","كيس محلول وريدي معلّق بدون ملصق بيانات","MMS.13"],["عنبر الباطنة · مطروح العام","مريض بدون سوار تعريف على المعصم","ACT.03"]],[["الطوارئ · غرفة الإنعاش · الضبعة","عربة الطوارئ مفتوحة الأدراج وبدون ختم أو قفل","MMS.05"],["الطوارئ · غرفة الإنعاش · الضبعة","جهاز الصدمات الكهربية موصول بسلك على الأرض بدون كهرباء","EFS.10 · EFS.07"],["الطوارئ · غرفة الإنعاش · الضبعة","شاش ملوّث بالدم وحقن مستعملة على صينية العمل","IPC.08 · EFS.06"],["الطوارئ · غرفة الإنعاش · الضبعة","سلة نفايات ممتلئة بشاش ملوّث بالدم بدون غطاء","EFS.06"],["الطوارئ · غرفة الإنعاش · الضبعة","ممرضة تتعامل مع عينة دم بدون قفازات","IPC.05"]],[["غرفة العمليات · مارينا","ممرضة داخل غرفة العمليات بدون كمامة وبشعر مكشوف","IPC.05 · IPC.10"],["غرفة العمليات · مارينا","حقن وأكواب دواء على الطاولة الجانبية بدون ملصقات","MMS.13"],["غرفة العمليات · مارينا","سلك كهربائي ممتد على الأرض حول طاولة العمليات","EFS.10 · EFS.07"],["غرفة العمليات · مارينا","باب غرفة العمليات مثبّت مفتوحًا على الممر","IPC.10"]],[["الصيدلية والمخزن · النجيلة","أطعمة ومشروبات داخل ثلاجة الأدوية والباب مفتوح","MMS.04"],["الصيدلية والمخزن · النجيلة","سجل درجة حرارة الثلاجة فارغ وغير مُحدَّث","MMS.04"],["الصيدلية والمخزن · النجيلة","كراتين محاليل مخزّنة مباشرة على الأرض","MMS.04"],["الصيدلية والمخزن · النجيلة","أمبولات كلوريد البوتاسيوم المركّز على رف مفتوح بدون تحذير","MMS.06"],["الصيدلية والمخزن · النجيلة","دوبامين ودوبيوتامين متشابهان في الاسم والشكل بجوار بعض","MMS.07"]],[["المعمل · الحمام","فنية المعمل تأكل بجوار عينات الدم","DAS.23 · IPC.05"],["المعمل · الحمام","أنابيب عينات دم بدون بيانات على سطح العمل","DAS.15 · ACT.03"],["المعمل · الحمام","أنبوبة زجاج مكسورة ودم مسكوب بجوار الطرد المركزي","DAS.23 · EFS.06"],["المعمل · الحمام","فني يعمل على العينات بدون قفازات","IPC.05 · DAS.23"],["المعمل · الحمام","كراتين تسد غسّالة العين الطارئة","DAS.23 · EFS.07"]],[["وحدة حديثي الولادة · الأطفال","رضّاعة بدون اسم أو تاريخ على الحضّانة","ACT.03"],["وحدة حديثي الولادة · الأطفال","زائران بملابس الشارع قرب الحضّانات","IPC.04 · IPC.05"],["وحدة حديثي الولادة · الأطفال","جهاز مراقبة بإنذار أحمر وبلا استجابة","CSS.02"],["وحدة حديثي الولادة · الأطفال","مشترك كهرباء مزدحم بالأفراد ممدود على الأرض","EFS.11 · EFS.07"]],[["التعقيم المركزي · سيوة","عبوة تعقيم ممزقة ومبتلة على الطاولة","IPC.14 · IPC.15"],["التعقيم المركزي · سيوة","أدوات ملوثة بالدم بجوار عبوات معقمة على نفس الطاولة","IPC.14"],["التعقيم المركزي · سيوة","عامل يفتح الأوتوكلاف بدون قفازات حرارية وواقي وجه","IPC.05 · EFS.07"],["التعقيم المركزي · سيوة","عبوات معقمة على الرف بدون تاريخ تعقيم أو شريط مؤشر واضح","IPC.15"]],[["المطبخ ومنطقة النفايات · النساء والتوليد","لحم نيّئ مكشوف بجوار طعام مطبوخ على نفس الرف","IPC.20"],["المطبخ ومنطقة النفايات · النساء والتوليد","عامل أغذية بدون غطاء شعر ولا قفازات","IPC.20 · IPC.05"],["المطبخ ومنطقة النفايات · النساء والتوليد","كيس النفايات الخطرة الأصفر ممتلئ وبجواره سلة بدون غطاء","EFS.06"],["المطبخ ومنطقة النفايات · النساء والتوليد","طفاية حريق محجوبة بكراتين مكدّسة","EFS.03"],["المطبخ ومنطقة النفايات · النساء والتوليد","باب الطوارئ مغلق بسلسلة وقفل","EFS.03"]]];
  let flt=hq?'all':((me&&me.facility_id)||'all');
  const draw=()=>{
   const rs=rows.filter(x=>flt==='all'||x.facility_id===flt);
   const pc=x=>Math.round((x.total?x.score/x.total:0)*100);
   const etot=x=>{const rm=x.detail&&x.detail.rooms;return rm&&rm.length?rm.reduce((a,q)=>a+(q.t||0),0):0};
   const qacc=x=>{const rm=x.detail&&x.detail.rooms;if(!rm||!rm.length)return null;let ok=0,n=0;rm.forEach(q=>{(q.q||[]).forEach(t=>{n+=2;ok+=(t[1]||0)+(t[2]||0)})});return n?Math.round(ok/n*100):null};
   const rank=rs.slice().sort((a,b)=>b.score-a.score||(a.secs||1e9)-(b.secs||1e9));
   const miss={};let nE=0;
   rs.forEach(x=>{const rm=x.detail&&x.detail.rooms;if(!rm||!rm.every(q=>Array.isArray(q.e)))return;nE++;rm.forEach(q=>{(ERR[q.r]||[]).forEach((e,i)=>{const k=q.r+'_'+i;miss[k]=miss[k]||{n:0,e:e};if(!q.e.includes(i))miss[k].n++})})});
   const ml=Object.values(miss).sort((a,b)=>b.n-a.n);
   const avg=rs.length?Math.round(rs.reduce((a,x)=>a+pc(x),0)/rs.length):0;
   const qa=rs.map(qacc).filter(v=>v!=null);const qAvg=qa.length?Math.round(qa.reduce((a,b)=>a+b,0)/qa.length):0;
   const byF={};rs.forEach(x=>{const o=byF[x.facility_id]=byF[x.facility_id]||{n:0,s:0};o.n++;o.s+=pc(x)});
   const th='style="padding:6px 8px;background:#0f3270;color:#fff;text-align:center"',td='style="padding:6px 8px;border-bottom:1px solid #e3e9f3;text-align:center"';
   R.innerHTML='<div class="card"><div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:10px"><h3 style="margin:0;color:var(--navy);flex:1">نتائج الألعاب</h3>'+
   (hq?'<select id="gm_flt" onchange="gmFlt(this.value)"><option value="all">كل المستشفيات</option>'+facs.filter(f=>f.status!=='archived').map(f=>'<option value="'+f.id+'"'+(flt===f.id?' selected':'')+'>'+esc(f.name_ar)+'</option>').join('')+'</select>':'')+
   '<button class="btn gold" onclick="gmXls()">⬇ Excel</button></div>'+
   '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px"><div class="card" style="flex:1;min-width:110px;text-align:center;padding:10px"><div style="font-size:26px;font-weight:800;color:var(--teal)">'+rs.length+'</div>عدد المحاولات</div><div class="card" style="flex:1;min-width:110px;text-align:center;padding:10px"><div style="font-size:26px;font-weight:800;color:var(--teal)">'+avg+'%</div>متوسط النتيجة</div><div class="card" style="flex:1;min-width:110px;text-align:center;padding:10px"><div style="font-size:26px;font-weight:800;color:var(--teal)">'+qAvg+'%</div>دقة الأسئلة</div></div>'+
   (rs.length?'<h4 style="color:var(--navy);margin:8px 0">🏆 ترتيب اللاعبين</h4>'+(()=>{
 const by={};
 rs.forEach(x=>{const k=(x.player||'')+'|'+(x.facility_id||'');const o=by[k]=by[k]||{player:x.player||'',fac:x.facility_id||'',games:{},best:0,errs:{},last:x.created_at||'',n:0};o.n++;const g=o.games[x.game]=o.games[x.game]||{best:-1,n:0};g.n++;const p=pc(x);if(p>g.best)g.best=p;if(p>o.best)o.best=p;if(String(x.created_at||'')>String(o.last))o.last=x.created_at;
  const rm=x.detail&&x.detail.rooms||[];rm.forEach(q=>{if(!Array.isArray(q.e))return;(ERR[q.r]||[]).forEach((e,i)=>{if(!q.e.includes(i)){const kk=q.r+'_'+i;o.errs[kk]=o.errs[kk]||{e:e,n:0};o.errs[kk].n++}})});
 });
 const gk=Object.keys(GNAME).filter(k=>rs.some(x=>x.game===k));
 const list=Object.values(by).sort((a,b)=>b.best-a.best||String(a.player).localeCompare(String(b.player),'ar'));
 const th2='style="padding:6px 5px;background:#0f3270;color:#fff;text-align:center;white-space:normal;line-height:1.25;font-size:12px"',td2='style="padding:6px 8px;border-bottom:1px solid #e3e9f3;text-align:center"';
 
 const mob=innerWidth<700;
 return '<div style="overflow:auto;padding-bottom:6px"><table style="width:100%;border-collapse:collapse;font-size:13px;white-space:nowrap"><tr><th '+th2+'>#</th><th '+th2+'>اللاعب</th>'+(hq&&!mob?'<th '+th2+'>المستشفى</th>':'')+gk.map(k=>'<th '+th2+'>'+GNAME[k]+'</th>').join('')+(mob?'':'<th '+th2+'>أفضل نتيجة</th>')+'<th '+th2+'>عدد الأخطاء</th>'+(mob?'':'<th '+th2+'>آخر لعب</th>')+'</tr>'+
  list.map((o,i)=>{const eid='gme_'+i;const errs=Object.values(o.errs).sort((a,b)=>b.n-a.n);
   return '<tr><td '+td2+'>'+(i+1)+'</td><td '+td2+'><a href="#" onclick="var t=document.getElementById(\''+eid+'\');t.style.display=t.style.display===\'none\'?\'table-row\':\'none\';return false" style="color:#1b4fa3;font-weight:700;text-decoration:underline;cursor:pointer">'+esc(o.player)+'</a>'+(mob&&hq?'<div style="font-size:11px;color:#889;font-weight:400;white-space:normal;max-width:130px">'+esc(facName(o.fac))+'</div>':'')+'</td>'+
    (hq&&!mob?'<td '+td2+'>'+esc(facName(o.fac))+'</td>':'')+
    gk.map(k=>{const g=o.games[k];return '<td '+td2+'>'+(g?((k==='survival'?('س '+Math.round(g.best*15/100)+'/15'):g.best+'%')+' <span style="color:#889">('+g.n+')</span>'):'—')+'</td>'}).join('')+
    (mob?'':'<td '+td2+'>'+o.best+'%</td>')+'<td '+td2+'>'+errs.length+'</td>'+(mob?'':'<td '+td2+'>'+String(o.last||'').slice(0,10)+'</td>')+'</tr>'+
    '<tr id="'+eid+'" style="display:none;background:#f7f9fd"><td colspan="'+(mob?(3+gk.length):(4+gk.length+(hq?1:0)))+'" style="padding:10px 14px;text-align:right">'+
     (errs.length?'<b style="color:#0f3270">الأخطاء التي فاتت '+esc(o.player)+':</b><ul style="margin:6px 18px 0 0;padding:0;line-height:1.9">'+errs.map(m=>'<li>'+esc(m.e[1])+' <span style="color:#889">('+esc(m.e[0])+' · '+esc(m.e[2])+')</span>'+(m.n>1?' ×'+m.n:'')+'</li>').join('')+'</ul>':'<span style="color:#889">لم يفته أي خطأ.</span>')+
    '</td></tr>';
  }).join('')+'</table></div><div class="mu" style="font-size:12px;margin-top:6px">اضغط على اسم اللاعب لعرض الأخطاء التي فاتته. بين القوسين عدد المحاولات.</div>';
})()
:'<div style="color:var(--mut);padding:14px">لا توجد محاولات مسجلة بعد. شارك رابط اللعبة مع فريقك.</div>')+'</div>';
   window.gmXls=async()=>{try{const PX=window.PSM_XLSX;if(!PX||!PX.XB.buildSheets){alert('تعذر تحميل مكتبة التصدير — حدث الصفحة');return}
    const FACG=(flt==='all')?(isHQ()?'كل المنشآت':facName(me&&me.facility_id)):facName(flt);
    const tb=await PX.tbx('t','نتائج لعبة اكتشف الخطأ - '+FACG+' - '+PSM_DMY.todayISO(),(flt==='all')?(isHQ()?'all':undefined):flt);
    const sheets=[{sheetName:'الترتيب',title:'ترتيب لعبة اكتشف الخطأ',header:['#','اللاعب','المستشفى','النقاط','من','%','أخطاء','أسئلة %','الوقت (ثانية)','التاريخ'],widths:[6,26,26,9,8,8,10,10,13,13],rows:rank.map((x,i)=>[i+1,x.player,facName(x.facility_id),x.score,x.total,pc(x),x.found+'/'+etot(x),qacc(x)==null?'':qacc(x),x.secs==null?'':x.secs,String(x.created_at).slice(0,10)])},
     {sheetName:'الأخطاء الأكثر إهمالا',title:'الأخطاء الأكثر إهمالا في لعبة اكتشف الخطأ',header:['الغرفة','الخطأ','المعيار','عدد من فاته','النسبة %','عدد المحاولات'],widths:[26,60,16,12,10,12],rows:ml.map(m=>[m.e[0],m.e[1],m.e[2],m.n,nE?Math.round(m.n/nE*100):0,nE])}];
    PX.dlXlsx(PX.XB.buildSheets({titleLines:tb.titleLines,signers:tb.signers,logo:tb.logo,logo2:tb.logo2,hdr:tb.hdr,logoExt:tb.logoExt,colW:14,sheets:sheets}),'نتائج لعبة اكتشف الخطأ - '+FACG+'.xlsx')}catch(e){alert('تعذر تصدير الملف')}};
  };
  window.gmFlt=v=>{flt=v;draw()};
  draw();
},};
/* ---------- monthly sections follow-up matrix (master/super only; Q32) ----------
   Rows: hospitals. Columns: the 8 monthly sections. One light query per section (8 total),
   facility_id only, client-side counting. Rules: psikpi 24/24, committees 7/7, others >=1 record in the month. */
PAGES.kfu=async function(){
 if(!modAllowed('kfu')){go('home');return}
 await loadFacs();
 const st=PAGES._kfu=PAGES._kfu||{month:PSM_DMY.curMonth()};
 const m=st.month;
 const [y,mm]=m.split('-').map(Number);
 const off=mo=>((mo>=4&&mo<=10)?'+03:00':'+02:00'); /* Cairo */
 const ny=mm===12?y+1:y,nm=mm===12?1:mm+1;
 const rs=m+'-01T00:00:00'+off(mm),re=ny+'-'+String(nm).padStart(2,'0')+'-01T00:00:00'+off(nm);
 const mtxt=(typeof pdfMTxt==='function')?pdfMTxt(m):m;
 M.innerHTML=title('متابعة الأقسام — '+mtxt)+'<div class="card">جارٍ التحميل…</div>';
 /* counts come from one server-side aggregate: no rows travel to the phone */
 const kc=await sb.rpc('kfu_counts',{p_month:m,p_from:rs,p_to:re});
 const err=!!kc.error;const D=(kc.data&&typeof kc.data==='object')?kc.data:{};
 const C={psi:D.psi||{},cs:D.cs||{},inc:D.inc||{},capa:D.capa||{},risk:D.risk||{},aud:D.aud||{},pol:D.pol||{},trn:D.trn||{}};
 const COLS=[['psi','مؤشرات سلامة المرضى',24],['cs','تقييم اللجان',7],['inc','OVR',1],['capa','خطط التحسين',1],['risk','المخاطر',1],['aud','SAT',1],['pol','السياسات',1],['trn','التدريب',1]];
 const fl=facs.filter(f=>f.status!=='archived').slice().sort((a,b)=>String(a.name_ar).localeCompare(String(b.name_ar),'ar'));
 const cell=(f,c)=>{const n=C[c[0]][f.id]||0;const ok=n>=c[2];
  return '<td style="text-align:center;padding:8px 4px;border-bottom:1px solid #edf2fb"><span title="'+n+(c[2]>1?'/'+c[2]:'')+'" style="display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:50%;color:#fff;font-weight:800;background:'+(ok?'#1a8f4c':'#d64545')+'">'+(ok?'✔':'✖')+'</span>'+'<div style="font-size:10px;color:var(--mut)">'+n+(c[2]>1?'/'+c[2]:'')+'</div></td>'};
 M.innerHTML=title('متابعة الأقسام')+
 '<div class="f" style="max-width:200px"><label>الشهر</label>'+PSM_DMY.month({id:'kfu_m',value:m})+'</div>'+
 (err?'<div class="err">تعذر تحميل بعض الأقسام</div>':'')+
 '<div class="card" style="overflow-x:auto;padding:8px"><table style="width:100%;border-collapse:collapse;min-width:760px"><thead><tr><th style="text-align:right;padding:8px">المنشأة</th>'+COLS.map(c=>'<th style="padding:8px 4px;font-size:12px;text-align:center">'+c[1]+'</th>').join('')+'<th style="padding:8px;font-size:12px;text-align:center">المكتمل</th></tr></thead><tbody>'+
 fl.map(f=>{const done=COLS.filter(c=>(C[c[0]][f.id]||0)>=c[2]).length;
  return '<tr><td style="padding:8px;border-bottom:1px solid #edf2fb;font-size:13.5px"><b>'+esc(f.name_ar)+'</b></td>'+COLS.map(c=>cell(f,c)).join('')+'<td style="text-align:center;border-bottom:1px solid #edf2fb;font-weight:800;color:'+(done===COLS.length?'#1a8f4c':'var(--ink)')+'">'+done+'/'+COLS.length+'</td></tr>'}).join('')+
 '</tbody></table></div>'+
 '<div style="color:var(--mut);font-size:12px;margin-top:8px">✔ القاعدة: المؤشرات 24/24 · اللجان 7/7 · باقي الأقسام: تسجيل واحد على الأقل خلال الشهر. غياب بلاغات OVR قد يكون طبيعيًا.</div>';
 document.getElementById('kfu_m').onchange=e=>{if(e.target.value){st.month=e.target.value;PAGES.kfu()}};
};


/* ---------- SAT self-assessment Excel upload (Q36) ----------
   Officer uploads the filled GAHAR workbook on the SAT page. The browser parses it locally
   (SheetJS lazy-loads only on file pick; original bytes never modified), previews the 15
   chapter percentages, then uploads the file through the same private Drive flow as
   sat_files and stores the scores as one audits row (details.source='excel').
   SAT_DRIVE_URL duplicates DRIVE_URL from sections.js (private to its IIFE). */
const SAT_DRIVE_URL='https://script.google.com/macros/s/AKfycbyszAWquKRgFtwdHOP_619TK90cS5T9h2uFgPp6_FHcQGmiElSu5cg56o4ppN4xomZQlA/exec';
const SAT_CH=['PCC','ACT','ICD','CSS','DAS','SAS','MMS','EFS','IPC','OGM','CAI','WFM','IMT','QPI','ATH'];
let _xlsxP=null;
function loadXlsx(){
 if(_xlsxP)return _xlsxP;
 _xlsxP=new Promise((res,rej)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js';s.onload=res;s.onerror=()=>rej(new Error('تعذر تحميل مكتبة Excel — تحقق من الإنترنت'));document.head.appendChild(s)});
 return _xlsxP;
}
async function satParse(file){
 await loadXlsx();
 const wb=XLSX.read(await file.arrayBuffer(),{type:'array'});
 const ds=wb.Sheets['data source'];
 if(!ds)throw new Error('الملف ليس نموذج التقييم الذاتي المعتمد (لا توجد صفحة data source)');
 const num=v=>(typeof v==='number'&&isFinite(v))?v:null;
 const pct=v=>v===null?null:Math.round(v*1000)/10;
 const cached={};
 SAT_CH.forEach((c,i)=>{const cell=ds['E'+(5+i)];cached[c]=cell?num(cell.v):null});
 const total=ds['B4']?num(ds['B4'].v):null;
 const catsRaw={GSR:ds['B5']?num(ds['B5'].v):null,EQR:ds['B6']?num(ds['B6'].v):null,MS:ds['B7']?num(ds['B7'].v):null,PSFH:ds['B8']?num(ds['B8'].v):null};
 /* recompute from each chapter sheet's item scores (col E: 0/1/2, skip NA/blank) as a staleness check */
 const calc={};
 SAT_CH.forEach(c=>{const ws=wb.Sheets[c];if(!ws||!ws['!ref'])return;
  const range=XLSX.utils.decode_range(ws['!ref']);let s=0,n=0;
  for(let r=3;r<=range.e.r;r++){const cell=ws[XLSX.utils.encode_cell({r:r,c:4})];if(!cell)continue;const v=cell.v;if(v===0||v===1||v===2){s+=v/2;n++}}
  calc[c]=n?Math.round(s/n*1000)/1000:null});
 const chapters={};let mismatch=0;
 SAT_CH.forEach(c=>{let v=cached[c];
  if(v===null)v=calc[c];
  else if(calc[c]!==null&&Math.abs(v-calc[c])>0.02)mismatch++;
  chapters[c]=pct(v)});
 const calcVals=Object.values(calc).filter(x=>x!==null);
 const tot=total!==null?pct(total):(calcVals.length?Math.round(calcVals.reduce((a,b)=>a+b,0)/calcVals.length*1000)/10:null);
 const cats={};Object.keys(catsRaw).forEach(k=>cats[k]=pct(catsRaw[k]));
 return {chapters:chapters,cats:cats,total:tot,mismatch:mismatch};
}
function satPreview(r){
 const chip=p=>'<span style="display:inline-block;padding:2px 12px;border-radius:999px;font-size:12.5px;font-weight:700;white-space:nowrap;color:#fff;background:'+pdfCol(p)+'">'+(p===null?'—':p+'%')+'</span>';
 const row=c=>'<tr><td style="padding:5px 8px;border-bottom:1px solid #edf2fb;font-size:13px">'+c+'</td><td style="padding:5px 8px;border-bottom:1px solid #edf2fb;text-align:center">'+chip(r.chapters[c])+'</td></tr>';
 return '<div style="text-align:center;margin:10px 0"><span style="font-size:13px;color:var(--mut)">النتيجة الإجمالية</span><br><span style="display:inline-block;margin-top:4px;padding:6px 22px;border-radius:999px;font-size:20px;font-weight:800;color:#fff;background:'+pdfCol(r.total)+'">'+(r.total===null?'—':r.total+'%')+'</span></div>'+
 '<div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-bottom:10px;font-size:12px">'+['GSR','EQR','MS','PSFH'].map(k=>'<span style="background:#eef3fc;border-radius:8px;padding:3px 10px">'+k+': <b style="color:'+pdfCol(r.cats[k])+'">'+(r.cats[k]===null?'—':r.cats[k]+'%')+'</b></span>').join('')+'</div>'+
 '<div style="max-height:260px;overflow:auto;border:1px solid #edf2fb;border-radius:10px"><table style="width:100%;border-collapse:collapse">'+SAT_CH.map(row).join('')+'</table></div>'+
 (r.mismatch?'<div style="font-size:12px;color:#c9a100;margin-top:6px">تنبيه: '+esc(r.mismatch)+' فصول كانت قيمها المحفوظة غير محدثة؛ استُخدمت الأحدث.</div>':'');
}
function satUpModal(){
 if(!(me&&me.role!=='viewer'))return;
 const sup=isSuper();
 const fl=facs.filter(f=>f.status!=='archived').slice().sort((a,b)=>String(a.name_ar).localeCompare(String(b.name_ar),'ar'));
 openModal('<h3>📊 رفع ملف التقييم الذاتي (Excel)</h3>'+
 '<div class="f"><label>ملف Excel المعبأ (.xlsx)</label><input type="file" id="sat_f" accept=".xlsx"></div>'+
 (sup?'<div class="f"><label>المنشأة</label><select id="sat_fac">'+fl.map(f=>'<option value="'+f.id+'">'+esc(f.name_ar)+'</option>').join('')+'</select></div>':'')+
 '<div class="err" id="sat_e"></div><div id="sat_p"></div>'+
 '<div id="sat_btns" style="display:none;margin-top:10px"><button class="btn gold" id="sat_ok">اعتماد ورفع</button> <span id="sat_s" style="font-size:13px;color:var(--mut)"></span></div>');
 $('#sat_f').onchange=async e=>{
  const f=e.target.files[0];if(!f)return;
  $('#sat_e').textContent='';$('#sat_btns').style.display='none';$('#sat_p').innerHTML='جارٍ قراءة الملف…';
  try{const r=await satParse(f);window.__sat={file:f,parsed:r};$('#sat_p').innerHTML=satPreview(r);$('#sat_btns').style.display='block'}
  catch(x){$('#sat_p').innerHTML='';$('#sat_e').textContent=x.message||'تعذر قراءة الملف'};
 };
 $('#sat_ok').onclick=satCommit;
}
const DUP_TXT='تواصل مع إدارة سلامة المرضى بالمديرية لوجود ملف مسبق مرفوع خلال الشهر';
const AM12=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
async function satCommit(){
 const btn=$('#sat_ok'),st=$('#sat_s'),er=$('#sat_e');er.textContent='';btn.disabled=true;
 try{
  const sup=isSuper();
  const fid=sup?$('#sat_fac').value:me.facility_id;
  if(!fid)throw new Error('لا توجد منشأة مرتبطة');
  if(!window.__sat)throw new Error('اختر الملف أولًا');
  const m=PSM_DMY.curMonth();
  const file=window.__sat.file,parsed=window.__sat.parsed;
  const _mi=+String(m).slice(5,7);const _lbl=(AM12[_mi-1]||m)+' '+String(m).slice(0,4);
  const _dq=await sb.from('qfiles').select('id').eq('category','sat_files').eq('facility_id',fid).eq('details->>month',m).limit(1);
  if(_dq.data&&_dq.data.length){er.textContent=_lbl+': '+DUP_TXT;btn.disabled=false;st.textContent='';return}
  st.textContent='جارٍ رفع الملف…';
  let s=(await sb.auth.getSession()).data.session;
  if(!s||(s.expires_at&&s.expires_at*1000-Date.now()<300000)){const rr=await sb.auth.refreshSession();if(rr.data.session)s=rr.data.session}
  if(!s)throw new Error('انتهت الجلسة — سجل الدخول من جديد');
  const b64=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]);r.onerror=no;r.readAsDataURL(file)});
  const mime=file.type||'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  const send=async t=>(await fetch(SAT_DRIVE_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({token:t,facility_id:fid,section:'SAT',name:m+'_'+file.name,mime:mime,data:b64})})).json();
  let j=await send(s.access_token);
  if(j&&j.ok===false&&j.e==='auth'){const rr=await sb.auth.refreshSession();if(rr.data.session)s=rr.data.session;j=await send(s.access_token)}
  if(!j||!j.ok)throw new Error('تعذر رفع الملف');
  const ins=await sb.from('qfiles').insert({facility_id:fid,title:file.name,file_name:file.name,mime:mime,size_bytes:file.size,drive_file_id:j.id,drive_url:j.url,link_table:'sat_files',link_id:fid,category:'sat_files',details:{month:m}});
  if(ins.error)throw new Error('تم الرفع لكن تعذر تسجيل الملف');
  st.textContent='جارٍ حفظ النتائج…';
  const det={source:'excel',audit_date:PSM_DMY.todayISO(),scope:'تقييم ذاتي شامل (ملف Excel)',score:parsed.total!==null?parsed.total+'%':'—',chapters:parsed.chapters,categories:parsed.cats,mismatch:parsed.mismatch,file:file.name};
  const r2=await sb.from('audits').insert({facility_id:fid,title:'تقييم ذاتي Excel - '+pdfMTxt(m),status:'closed',details:det}).select('id').single();
  if(r2.error)throw new Error('تعذر حفظ النتائج: '+(r2.error.message||''));
  const ql=await sb.from('qfiles').update({link_table:'audits',link_id:r2.data.id}).eq('drive_file_id',j.id);
  if(ql.error)throw new Error('تم الرفع والحفظ لكن تعذر ربط الملف بالسجل');
  st.textContent='تم ✔';
  setTimeout(()=>{closeModal();PAGES.aud()},900);
 }catch(e){er.textContent=e.message||'حدث خطأ'}finally{btn.disabled=false}
}
async function satDl(f){
 try{
  let s=await sb.auth.getSession();s=s.data.session;
  if(!s){alert('سجل الدخول من جديد');return}
  const res=await fetch(SAT_DRIVE_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({op:'get',token:s.access_token,fid:f.drive_file_id})});
  const j=await res.json();if(!j.ok){alert(j.e==='role'?'غير مسموح لك بفتح هذا الملف':'تعذر فتح الملف');return}
  const bin=atob(j.data),u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
  let u8b=u8;try{if(window.PEXL)u8b=await window.PEXL.fix(f,u8,j.name)}catch(e){}
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([u8b],{type:j.mime}));a.download=j.name;a.click();
 }catch(e){alert('تعذر فتح الملف')}
}
async function satListRender(){
 if(!/aud/.test(location.hash))return;
 const main=document.getElementById('main');if(!main)return;
 const old=document.getElementById('sat_list');if(old)old.remove();
 const sup=!!(me&&(me.role==='master_admin'||me.role==='super_admin'));
 let q=sb.from('qfiles').select('*').eq('category','sat_files').order('created_at',{ascending:false}).limit(300);
 if(!sup&&me&&me.facility_id)q=q.eq('facility_id',me.facility_id);
 const r=await q;
 if(!/aud/.test(location.hash))return;
 const rows=r.data||[];
 const S=(window.__satSt=window.__satSt||{fac:'all',from:'',to:'',pg:0});
 const mOf=f=>((f.details||{}).month)||String(f.created_at||'').slice(0,7);
 const cur=PSM_DMY.curMonth();
 const allMonths=[...new Set(rows.map(mOf).filter(Boolean).concat([cur]))].sort().reverse();
 const months=allMonths.filter(m=>(!S.from||m>=S.from)&&(!S.to||m<=S.to));
 const fl=facs.filter(f=>f.status!=='archived').slice().sort((a,b)=>String(a.name_ar).localeCompare(String(b.name_ar),'ar'));
 const PER=3,pages=Math.max(1,Math.ceil(months.length/PER));
 if(S.pg>=pages)S.pg=pages-1;if(S.pg<0)S.pg=0;
 const pageM=months.slice(S.pg*PER,S.pg*PER+PER);
 const byFac=m=>{const o={};rows.filter(f=>mOf(f)===m).forEach(f=>{(o[f.facility_id]=o[f.facility_id]||[]).push(f)});Object.values(o).forEach(a=>a.sort((x,y)=>String(y.created_at).localeCompare(String(x.created_at))));return o};
 const mName=m=>{try{return new Date(m+'-01T00:00:00').toLocaleDateString('ar-EG-u-nu-latn',{month:'long',year:'numeric'})}catch(e){return m}};
 let body='';
 pageM.forEach(m=>{
  const g=byFac(m);
  const shown=fl.filter(f=>S.fac==='all'||f.id===S.fac);
  const have=shown.filter(f=>(g[f.id]||[]).length).length;
  const openM=(m===cur);
  body+='<div style="border:1px solid #dfe8f7;border-radius:12px;margin-bottom:10px;overflow:hidden"><div data-mh="'+m+'" style="display:flex;gap:10px;align-items:center;justify-content:space-between;padding:10px 12px;cursor:pointer;'+(openM?'background:linear-gradient(90deg,#0f3270,#1b4fa3);color:#fff':'background:#f3f6fc;color:#0f3270')+';font-weight:700"><span>'+esc(mName(m))+(m===cur?' <small style="font-weight:400">(الشهر الحالي)</small>':'')+'</span><span style="font-size:13px">'+have+' من '+shown.length+' ▾</span></div><div data-mb="'+m+'" style="padding:4px 8px 8px;display:'+(openM?'block':'none')+'">';
  if(!shown.length)body+='<div style="padding:10px;color:#889">لا توجد منشآت</div>';
  shown.forEach(f=>{
   const list=g[f.id]||[];const top=list[0];const older=list.slice(1);
   body+='<div style="display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:7px 6px;border-bottom:1px solid #edf2fb">'+
    '<span style="min-width:150px;font-weight:600">'+esc(f.name_ar)+'</span>'+
    '<span style="min-width:90px;text-align:center;border-radius:20px;padding:2px 10px;font-size:12.5px;font-weight:700;'+(top?'background:#e8f6ee;color:#1e8449':'background:#fdecea;color:#922b21')+'">'+(top?'✔ تم الرفع':'✖ لم يُرفع')+'</span>'+
    '<span style="flex:1;min-width:170px;color:#445;font-size:13px">'+(top?esc(top.file_name||top.title||'ملف SAT')+' <small style="color:#889">'+esc(PSM_DMY.ar(String(top.created_at||'').slice(0,10)))+'</small>':'<span style="color:#889">لا يوجد ملف لهذا الشهر</span>')+'</span>'+
    '<span style="display:flex;gap:6px;align-items:center">'+(top&&sup?'<button class="dlb" data-sd="'+top.id+'">تحميل</button><button class="dlx" data-qd="'+top.id+'" style="margin-inline-start:6px;background:#c0392b;color:#fff;border:0;border-radius:8px;padding:4px 10px">حذف</button>':'')+(older.length?'<button class="btn sm ghost" data-so="'+f.id+'">نسخ أقدم ('+older.length+')</button>':'')+'</span></div>'+
    (older.length?'<div data-ol="'+f.id+'" style="display:none">'+older.map(o=>'<div style="display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:5px 6px 5px 22px;background:#fafcff;border-bottom:1px solid #edf2fb;font-size:12.5px;color:#667"><span>↳ '+esc(o.file_name||o.title||'ملف SAT')+' <small>'+esc(PSM_DMY.ar(String(o.created_at||'').slice(0,10)))+'</small></span><span>'+(sup?'<button class="dlb" data-sd="'+o.id+'">تحميل</button><button class="dlx" data-qd="'+o.id+'" style="margin-inline-start:6px;background:#c0392b;color:#fff;border:0;border-radius:8px;padding:4px 10px">حذف</button>':'')+'</span></div>').join('')+'</div>':'');
  });
  body+='</div></div>';
 });
 if(!months.length)body='<div style="padding:14px;color:#889">لا توجد ملفات في هذه الفترة</div>';
 const host=document.createElement('div');host.id='sat_list';
 host.innerHTML='<div class="card" style="margin-bottom:10px"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap;margin-bottom:10px"><b style="font-size:16px;color:#0f3270">ملفات التقييم الذاتي المرفوعة</b><span style="font-size:12.5px;color:#6b7a99">'+rows.length+' ملف · '+months.length+' شهر</span></div>'+
  '<div style="display:flex;gap:12px;flex-wrap:wrap;align-items:end;margin-bottom:10px">'+
  '<div class="f" style="margin:0;min-width:170px"><label>المنشأة</label><select id="sat_ff"><option value="all">كل المستشفيات</option>'+fl.map(f=>'<option value="'+f.id+'"'+(S.fac===f.id?' selected':'')+'>'+esc(f.name_ar)+'</option>').join('')+'</select></div>'+
  '<div class="f" style="margin:0"><label>من شهر</label>'+PSM_DMY.month({id:'sat_fm1',value:S.from})+'</div>'+
  '<div class="f" style="margin:0"><label>إلى شهر</label>'+PSM_DMY.month({id:'sat_fm2',value:S.to})+'</div>'+
  '</div>'+body+
  (pages>1?'<div style="display:flex;gap:8px;justify-content:center;align-items:center;margin-top:12px"><button class="btn sm ghost" id="sat_pp" '+(S.pg<=0?'disabled':'')+'>السابق</button><span style="color:#445;font-size:13px">صفحة '+(S.pg+1)+' من '+pages+'</span><button class="btn sm ghost" id="sat_pn" '+((S.pg+1)>=pages?'disabled':'')+'>التالي</button></div>':'')+
  '</div>';
 const top=main.querySelector('.top');
 if(top&&top.parentNode===main&&top.nextSibling)main.insertBefore(host,top.nextSibling);else main.insertBefore(host,main.firstChild);
 host.querySelectorAll('button[data-sd]').forEach(b=>b.onclick=e=>{e.preventDefault();const f=rows.find(x=>x.id===b.dataset.sd);if(f)satDl(f)});
  host.querySelectorAll('button[data-qd]').forEach(b=>b.onclick=async e=>{e.preventDefault();if(!window.PSM_QF_DEL)return;if(await window.PSM_QF_DEL(b.dataset.qd)){satListRender()}});
 host.querySelectorAll('button[data-so]').forEach(b=>b.onclick=e=>{e.preventDefault();const d=host.querySelector('[data-ol="'+b.dataset.so+'"]');if(d)d.style.display=d.style.display==='none'?'block':'none'});
 host.querySelectorAll('[data-mh]').forEach(h=>h.onclick=()=>{const b=host.querySelector('[data-mb="'+h.dataset.mh+'"]');if(b)b.style.display=b.style.display==='none'?'block':'none'});
 const ff=host.querySelector('#sat_ff');if(ff)ff.onchange=e=>{S.fac=e.target.value;S.pg=0;satListRender()};
 const fm1=host.querySelector('#sat_fm1');if(fm1)fm1.onchange=e=>{S.from=e.target.value;S.pg=0;satListRender()};
 const fm2=host.querySelector('#sat_fm2');if(fm2)fm2.onchange=e=>{S.to=e.target.value;S.pg=0;satListRender()};
 const pp=host.querySelector('#sat_pp');if(pp)pp.onclick=()=>{if(S.pg>0){S.pg--;satListRender()}};
 const pn=host.querySelector('#sat_pn');if(pn)pn.onclick=()=>{S.pg++;satListRender()};
}
function satHook(){
 if(typeof PAGES==='undefined'||!PAGES.aud||PAGES._satx)return;
 PAGES._satx=1;
 const base=PAGES.aud;
 PAGES.aud=async function(){
  await base();
  /* simplified per user request: single entry = Excel upload */
  const nb=document.getElementById('q_new');if(nb)nb.remove();
  const pk=document.getElementById('pk_sat_files');if(pk)pk.remove();
  if(me&&me.role!=='viewer'){
   const btn=document.createElement('button');
   btn.className='btn gold';btn.style.marginInlineStart='8px';btn.textContent='📊 رفع ملف التقييم الذاتي (Excel)';
   btn.onclick=satUpModal;
   const t=document.querySelector('#main .top');if(t)t.appendChild(btn);
  }
  satListRender();
 };
}
window.addEventListener('load',satHook);


/* ---------- Training system (منظومة التدريب) ----------
   All records live in the trainings table; details.kind: session|plan|program (phase 1),
   need|eval|visit (phase 2). Sessions carry a photo/PDF proof of the paper attendance
   sheet in Drive (qfiles category 'trn_files', link_table 'trainings', link_id = row id).
   TRN_DRIVE_URL duplicates DRIVE_URL from sections.js (private to its IIFE). */
const TRN_DRIVE_URL='https://script.google.com/macros/s/AKfycbyszAWquKRgFtwdHOP_619TK90cS5T9h2uFgPp6_FHcQGmiElSu5cg56o4ppN4xomZQlA/exec';
const TRN_TABS=[['session','📋 الجلسات'],['program','📚 البرامج'],['plan','🗓️ الخطة'],['need','🧭 الاحتياجات'],['eval','📊 التقييم'],['visit','👣 المتابعة']];
const TRN_NEED_ST={open:'مطلوب',in_progress:'مُدرج بالخطة',closed:'تمت تغطيته'};
const TRN_VISIT_ST={open:'مخططة',closed:'تمت'};
const TRN_PRI={high:['عالية','#c0392b'],mid:['متوسطة','#c9a100'],low:['منخفضة','#1a8f4c']};
const TRN_PROF=[['dr','أطباء'],['nur','تمريض'],['tec','فنيين'],['adm','إداريين'],['sup','خدمات معاونة'],['oth','أخرى']];
const TRN_PLAN_ST={open:'مخططة',in_progress:'قيد التنفيذ',closed:'نُفذت',overdue:'مؤجلة'};
const TRN_PLAN_COL={open:'#1b4fa3',in_progress:'#c9a100',closed:'#1a8f4c',overdue:'#c0392b'};
const trnCanW=()=>!!(me&&me.role!=='viewer');
const trnSup=()=>!!(me&&(me.role==='master_admin'||me.role==='super_admin'));
const trnKind=r=>(r.details&&r.details.kind)||'session';
async function trnDl(f){
 try{
  let s=await sb.auth.getSession();s=s.data.session;
  if(!s){alert('سجل الدخول من جديد');return}
  const res=await fetch(TRN_DRIVE_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({op:'get',token:s.access_token,fid:f.drive_file_id})});
  const j=await res.json();if(!j.ok){alert(j.e==='role'?'غير مسموح لك بفتح هذا الملف':'تعذر فتح الملف');return}
  const bin=atob(j.data),u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
  let u8b=u8;try{if(window.PEXL)u8b=await window.PEXL.fix(f,u8,j.name)}catch(e){}
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([u8b],{type:j.mime}));a.download=j.name;a.click();
 }catch(e){alert('تعذر فتح الملف')}
}
function trnFacSel(id,cur){
 if(!trnSup())return '';
 const fl=facs.slice().sort((a,b)=>String(a.name_ar).localeCompare(String(b.name_ar),'ar'));
 return '<div class="f"><label>المنشأة</label><select id="'+id+'">'+fl.map(f=>'<option value="'+f.id+'"'+(f.id===cur?' selected':'')+'>'+esc(f.name_ar)+'</option>').join('')+'</select></div>';
}
function trnModal(title,body,okId){
 openModal('<h3>'+title+'</h3>'+body+'<div class="err" id="trn_e"></div><button class="btn gold" id="'+okId+'">حفظ</button>');
}
async function trnProofUp(fid,recId,file,msg,kind){
 let s=await sb.auth.getSession();s=s.data.session;
 if(!s||(s.expires_at&&s.expires_at*1000-Date.now()<300000)){const rr=await sb.auth.refreshSession();if(rr.data.session)s=rr.data.session}
 if(!s)throw new Error('انتهت الجلسة — سجل الدخول من جديد');
 const b64=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]);r.onerror=no;r.readAsDataURL(file)});
 const mime=file.type||'application/octet-stream';
 const m=(msg||PSM_DMY.curMonth());
 const send=async t=>(await fetch(TRN_DRIVE_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({token:t,facility_id:fid,section:'التدريب',name:m+'_'+file.name,mime:mime,data:b64})})).json();
 let j=await send(s.access_token);
 if(j&&j.ok===false&&j.e==='auth'){const rr=await sb.auth.refreshSession();if(rr.data.session)s=rr.data.session;j=await send(s.access_token)}
 if(!j||!j.ok)throw new Error(kind==='lecture'?'نموذج المحاضرة ما اترفعش. جرّب تاني.':'سجل الحضور ما اترفعش. جرّب تاني.');
 const ins=await sb.from('qfiles').insert({facility_id:fid,title:file.name,file_name:file.name,mime:mime,size_bytes:file.size,drive_file_id:j.id,drive_url:j.url,link_table:'trainings',link_id:recId,category:'trn_files',details:{kind:kind||'attendance'}});
 if(ins.error)throw new Error('تم الرفع لكن تعذر تسجيل الملف');
}
const TRN_PIE_COLORS=['#1b4fa3','#c8a24a','#1a8f4c','#c0392b','#7b5ea7','#2f8f9d','#d4783a','#6b7a99'];
function trnPie(items,size){
 const tot=items.reduce((a,x)=>a+x.n,0);if(!tot)return '';
 const r=size/2-4,cx=size/2,cy=size/2;let a0=-Math.PI/2;
 let o='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+size+' '+size+'" width="'+size+'" height="'+size+'" style="max-width:100%;height:auto">';
 items.forEach((x,i)=>{if(!x.n)return;const col=TRN_PIE_COLORS[i%TRN_PIE_COLORS.length],fr=x.n/tot;
  if(fr>=0.9999){o+='<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+col+'"/><text x="'+cx+'" y="'+(cy+6)+'" text-anchor="middle" font-size="18" font-weight="700" fill="#fff" font-family="Tahoma,Arial">100%</text>';return}
  const a1=a0+fr*2*Math.PI,x0=cx+r*Math.cos(a0),y0=cy+r*Math.sin(a0),x1=cx+r*Math.cos(a1),y1=cy+r*Math.sin(a1),lg=fr>0.5?1:0;
  o+='<path d="M'+cx+' '+cy+' L'+x0.toFixed(1)+' '+y0.toFixed(1)+' A'+r+' '+r+' 0 '+lg+' 1 '+x1.toFixed(1)+' '+y1.toFixed(1)+' Z" fill="'+col+'" stroke="#fff" stroke-width="1.5"/>';
  const am=a0+fr*Math.PI,tx=cx+(r*0.62)*Math.cos(am),ty=cy+(r*0.62)*Math.sin(am);
  if(fr>=0.06)o+='<text x="'+tx.toFixed(1)+'" y="'+ty.toFixed(1)+'" text-anchor="middle" font-size="12.5" font-weight="700" fill="#fff" font-family="Tahoma,Arial">'+(fr*100).toFixed(1)+'%</text>';
  a0=a1;
 });
 return o+'</svg>';
}
function trnLegend(items){
 const tot=items.reduce((a,x)=>a+x.n,0)||1;
 return '<table style="border-collapse:collapse;width:100%"><tbody>'+items.map((x,i)=>'<tr><td style="padding:5px 8px;text-align:right;font-size:13px"><span style="display:inline-block;width:12px;height:12px;border-radius:3px;margin-left:6px;vertical-align:middle;background:'+TRN_PIE_COLORS[i%TRN_PIE_COLORS.length]+'"></span>'+esc(x.name)+'</td><td style="padding:5px 8px;text-align:center;font-weight:700;font-size:13px">'+x.n+'</td><td style="padding:5px 8px;text-align:center;font-size:12.5px;color:#6b7a99">'+(Math.round(x.n/tot*1000)/10)+'%</td></tr>').join('')+'</tbody></table>';
}
async function trnPage(){
 if(typeof facs==='undefined'||!facs.length)await loadFacs();
 const st=PAGES._trn=PAGES._trn||{tab:'session',month:PSM_DMY.curMonth(),fac:trnSup()?'all':me.facility_id};
 const m=st.month;
 const r=await psmGet('trn:list',8000,()=>sb.from('trainings').select('*').order('created_at',{ascending:false}).limit(500));
 const fq=await psmGet('trn:files',8000,()=>sb.from('qfiles').select('*').eq('category','trn_files').order('created_at',{ascending:false}).limit(300));
 const all=(r.data||[]).filter(x=>st.fac==='all'||x.facility_id===st.fac);
 const files=fq.data||[];
 const fileOf=id=>files.find(f=>f.link_id===id);
 const fkind=f=>((f.details||{}).kind)||'proof';
 const fileOfK=(id,k)=>files.find(f=>f.link_id===id&&(fkind(f)===k||(k==='attendance'&&fkind(f)==='proof')));
 const fileCell=f=>'<td style="'+TD2+';text-align:center">'+(f?(trnSup()?'<button class="dlb" data-f="'+f.id+'">⬇ تحميل</button>':'<span style="color:#1a8f4c">✔ مرفوع</span>'):'<span style="color:#c0392b">—</span>')+'</td>';
 const inMonth=x=>String(x.created_at).slice(0,7)===m||((x.details||{}).month===m)||((x.details||{}).session_date||'').slice(0,7)===m;
 const sessions=all.filter(x=>trnKind(x)==='session');
 const mSessions=sessions.filter(inMonth);
 const plans=all.filter(x=>trnKind(x)==='plan');
 const mPlans=plans.filter(inMonth);
 const programs=all.filter(x=>trnKind(x)==='program');
 const needs=all.filter(x=>trnKind(x)==='need');
 const mNeeds=needs.filter(inMonth);
 const evals=all.filter(x=>trnKind(x)==='eval');
 const mEvals=evals.filter(inMonth);
 const visits=all.filter(x=>trnKind(x)==='visit');
 const mVisits=visits.filter(inMonth);
 const att=mSessions.reduce((a,x)=>{const v=parseInt((x.details||{}).attendees)||0;return a+v},0);
 const planPct=mPlans.length?Math.round(mPlans.filter(x=>x.status==='closed').length/mPlans.length*100):null;
 const facCounts=(trnSup()&&st.fac==='all')?(()=>{const map={};mSessions.forEach(x=>{map[x.facility_id]=(map[x.facility_id]||0)+1});return Object.entries(map).map(([id,n])=>({name:facName(id),n})).sort((a,b)=>b.n-a.n)})():[];
 st.pg=st.pg||0;const PS=50;const pgTotal=Math.ceil(mSessions.length/PS)||1;if(st.pg>=pgTotal)st.pg=pgTotal-1;if(st.pg<0)st.pg=0;
 const pgRows=mSessions.slice(st.pg*PS,st.pg*PS+PS);
 const pgFooter=mSessions.length>PS?'<div style="display:flex;gap:10px;justify-content:center;align-items:center;margin:10px 0"><button class="btn sm ghost" id="trn_prev" '+(st.pg<=0?'disabled':'')+'>السابق</button><span style="font-size:13px;color:#445">صفحة '+(st.pg+1)+' من '+pgTotal+' · '+mSessions.length+' جلسة</span><button class="btn sm ghost" id="trn_next" '+((st.pg+1)>=pgTotal?'disabled':'')+'>التالي</button></div>':'';
 const pieCard=facCounts.length?'<div class="card" style="margin-bottom:10px"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap;margin-bottom:8px"><div style="font-weight:800;color:#0f3270;font-size:17px">جلسات التدريب لكل مستشفى · '+pdfMTxt(m)+'</div><div style="color:#6b7a99;font-size:13px">الإجمالي: <b style="color:#0f3270">'+mSessions.length+'</b> جلسة · '+facCounts.length+' مستشفى</div></div><div style="display:flex;gap:24px;align-items:center;flex-wrap:wrap;justify-content:center"><div style="width:280px;max-width:100%">'+trnPie(facCounts,280)+'</div><div style="flex:1;min-width:240px">'+trnLegend(facCounts)+'</div></div><div style="text-align:center;color:#6b7a99;font-size:12.5px;margin-top:8px">استخدم السهمين حول اسم المنشأة لعرض مستشفى واحد في الجدول · ٥٠ جلسة في الصفحة</div></div>':'';
 const chip=(l,v,c)=>'<div style="flex:1;min-width:110px;background:#fff;border:1.5px solid #e4e9f5;border-radius:14px;padding:10px;text-align:center"><div style="font-size:20px;font-weight:800;color:'+c+'">'+v+'</div><div style="font-size:12px;color:#6b7a99;margin-top:2px">'+l+'</div></div>';
 const TH2='padding:7px 8px;background:#0f3270;color:#fff;font-size:12.5px;font-weight:700;text-align:right';
 const TD2='padding:7px 8px;border-bottom:1px solid #edf2fb;font-size:13px;text-align:right';
 const tabs='<div class="trnt" style="display:flex;gap:6px;flex-wrap:wrap;margin:12px 0">'+TRN_TABS.map(t=>'<button class="btn '+(st.tab===t[0]?'gold':'')+'" data-tab="'+t[0]+'" style="min-height:40px">'+t[1]+'</button>').join('')+'</div>';
 const addLabels={session:'+ جلسة تدريب',program:'+ برنامج',plan:'+ بند خطة',need:'+ احتياج تدريبي',eval:'+ تقييم قبل/بعد',visit:'+ زيارة متابعة'};
 let rowsHtml='';
 if(st.tab==='session'){
  rowsHtml=pgRows.length?'<table style="width:100%;border-collapse:collapse"><thead><tr><th style="'+TH2+'">التاريخ</th><th style="'+TH2+'">الموضوع</th><th style="'+TH2+'">المدرب</th>'+(st.fac==='all'?'<th style="'+TH2+'">المنشأة</th>':'')+'<th style="'+TH2+';text-align:center">الحضور</th><th style="'+TH2+';text-align:center">سجل الحضور</th><th style="'+TH2+';text-align:center">نموذج المحاضرة</th></tr></thead><tbody>'+
   pgRows.map(x=>{const d=x.details||{};const f=fileOf(x.id);return '<tr><td style="'+TD2+'">'+esc(d.session_date||String(x.created_at).slice(0,10))+'</td><td style="'+TD2+'">'+esc(x.title)+'</td><td style="'+TD2+'">'+esc(d.trainer||'—')+'</td>'+(st.fac==='all'?'<td style="'+TD2+'">'+esc(facName(x.facility_id))+'</td>':'')+'<td style="'+TD2+';text-align:center;font-weight:700">'+esc(d.attendees||'—')+(d.att?'<div style="font-size:11px;font-weight:400;color:#6b7a99;margin-top:2px">'+TRN_PROF.filter(p=>+d.att[p[0]]).map(p=>p[1]+' '+(+d.att[p[0]])).join(' · ')+'</div>':'')+'</td>'+fileCell(fileOfK(x.id,'attendance'))+fileCell(fileOfK(x.id,'lecture'))+'</tr>'}).join('')+'</tbody></table>'+pgFooter
   :'<div style="padding:14px;color:#889">لا توجد جلسات مسجلة هذا الشهر.</div>';
 }else if(st.tab==='plan'){
  rowsHtml=mPlans.length?'<table style="width:100%;border-collapse:collapse"><thead><tr><th style="'+TH2+'">البند</th>'+(st.fac==='all'?'<th style="'+TH2+'">المنشأة</th>':'')+'<th style="'+TH2+'">الشهر</th><th style="'+TH2+';text-align:center;width:150px">الحالة</th></tr></thead><tbody>'+
   mPlans.map(x=>{const d=x.details||{};return '<tr><td style="'+TD2+'">'+esc(x.title)+'</td>'+(st.fac==='all'?'<td style="'+TD2+'">'+esc(facName(x.facility_id))+'</td>':'')+'<td style="'+TD2+'">'+esc(d.month||m)+'</td><td style="'+TD2+';text-align:center">'+(trnCanW()?'<select data-pl="'+x.id+'" style="padding:5px 8px;border-radius:8px;border:1.5px solid #e4e9f5;font-weight:700;color:'+TRN_PLAN_COL[x.status]+'">'+Object.entries(TRN_PLAN_ST).map(o=>'<option value="'+o[0]+'"'+(x.status===o[0]?' selected':'')+'>'+o[1]+'</option>').join('')+'</select>':'<b style="color:'+TRN_PLAN_COL[x.status]+'">'+TRN_PLAN_ST[x.status]+'</b>')+'</td></tr>'}).join('')+'</tbody></table>'
   :'<div style="padding:14px;color:#889">لا توجد بنود خطة لهذا الشهر.</div>';
 }else if(st.tab==='program'){
  rowsHtml=programs.length?'<table style="width:100%;border-collapse:collapse"><thead><tr><th style="'+TH2+'">البرنامج</th><th style="'+TH2+'">الموضوع</th><th style="'+TH2+'">المدرب</th><th style="'+TH2+'">التاريخ</th><th style="'+TH2+';text-align:center">الحالة</th></tr></thead><tbody>'+
   programs.map(x=>{const d=x.details||{};const STX={open:'قادم',in_progress:'جارٍ',closed:'انتهى',overdue:'مؤجل'};return '<tr><td style="'+TD2+';font-weight:700">'+esc(x.title)+'</td><td style="'+TD2+'">'+esc(d.topic||'—')+'</td><td style="'+TD2+'">'+esc(d.trainer||'—')+'</td><td style="'+TD2+'">'+esc(d.session_date||'—')+'</td><td style="'+TD2+';text-align:center"><b style="color:'+TRN_PLAN_COL[x.status]+'">'+(STX[x.status]||x.status)+'</b></td></tr>'}).join('')+'</tbody></table>'
   :'<div style="padding:14px;color:#889">لا توجد برامج مسجلة بعد.</div>';
 }else if(st.tab==='need'){
  rowsHtml=mNeeds.length?'<table style="width:100%;border-collapse:collapse"><thead><tr><th style="'+TH2+'">الشهر</th><th style="'+TH2+'">الاحتياج التدريبي</th><th style="'+TH2+'">الفئة المستهدفة</th>'+(st.fac==='all'?'<th style="'+TH2+'">المنشأة</th>':'')+'<th style="'+TH2+';text-align:center">الأولوية</th><th style="'+TH2+';text-align:center;width:150px">الحالة</th></tr></thead><tbody>'+
   mNeeds.map(x=>{const d=x.details||{};const pr=TRN_PRI[d.priority]||['—','#6b7a99'];return '<tr><td style="'+TD2+'">'+esc(d.month||m)+'</td><td style="'+TD2+';font-weight:700">'+esc(x.title)+'</td><td style="'+TD2+'">'+esc(d.target||'—')+'</td>'+(st.fac==='all'?'<td style="'+TD2+'">'+esc(facName(x.facility_id))+'</td>':'')+'<td style="'+TD2+';text-align:center"><b style="color:'+pr[1]+'">'+pr[0]+'</b></td><td style="'+TD2+';text-align:center">'+(trnCanW()?'<select data-pl="'+x.id+'" style="padding:5px 8px;border-radius:8px;border:1.5px solid #e4e9f5;font-weight:700;color:'+TRN_PLAN_COL[x.status]+'">'+Object.entries(TRN_NEED_ST).map(o=>'<option value="'+o[0]+'"'+(x.status===o[0]?' selected':'')+'>'+o[1]+'</option>').join('')+'</select>':'<b style="color:'+TRN_PLAN_COL[x.status]+'">'+(TRN_NEED_ST[x.status]||x.status)+'</b>')+'</td></tr>'}).join('')+'</tbody></table>'
   :'<div style="padding:14px;color:#889">لا توجد احتياجات مسجلة لهذا الشهر.</div>';
 }else if(st.tab==='eval'){
  rowsHtml=mEvals.length?'<table style="width:100%;border-collapse:collapse"><thead><tr><th style="'+TH2+'">التاريخ</th><th style="'+TH2+'">الموضوع</th>'+(st.fac==='all'?'<th style="'+TH2+'">المنشأة</th>':'')+'<th style="'+TH2+';text-align:center">المشاركون</th><th style="'+TH2+';text-align:center">قبل %</th><th style="'+TH2+';text-align:center">بعد %</th><th style="'+TH2+';text-align:center">التحسن</th></tr></thead><tbody>'+
   mEvals.map(x=>{const d=x.details||{};const pre=parseFloat(d.pre),post=parseFloat(d.post);const diff=(!isNaN(pre)&&!isNaN(post))?Math.round((post-pre)*10)/10:null;return '<tr><td style="'+TD2+'">'+esc(d.session_date||String(x.created_at).slice(0,10))+'</td><td style="'+TD2+';font-weight:700">'+esc(x.title)+'</td>'+(st.fac==='all'?'<td style="'+TD2+'">'+esc(facName(x.facility_id))+'</td>':'')+'<td style="'+TD2+';text-align:center">'+esc(d.count||'—')+'</td><td style="'+TD2+';text-align:center;font-weight:700;color:'+(isNaN(pre)?'#6b7a99':pdfCol(pre))+'">'+(isNaN(pre)?'—':pre+'%')+'</td><td style="'+TD2+';text-align:center;font-weight:700;color:'+(isNaN(post)?'#6b7a99':pdfCol(post))+'">'+(isNaN(post)?'—':post+'%')+'</td><td style="'+TD2+';text-align:center;font-weight:800;color:'+(diff===null?'#6b7a99':diff>=0?'#1a8f4c':'#c0392b')+'">'+(diff===null?'—':(diff>0?'+':'')+diff)+'</td></tr>'}).join('')+'</tbody></table>'
   :'<div style="padding:14px;color:#889">لا توجد تقييمات مسجلة لهذا الشهر.</div>';
 }else if(st.tab==='visit'){
  rowsHtml=mVisits.length?'<table style="width:100%;border-collapse:collapse"><thead><tr><th style="'+TH2+'">التاريخ</th><th style="'+TH2+'">الغرض</th><th style="'+TH2+'">القسم / المنطقة</th>'+(st.fac==='all'?'<th style="'+TH2+'">المنشأة</th>':'')+'<th style="'+TH2+'">ملاحظات</th><th style="'+TH2+';text-align:center;width:120px">الحالة</th></tr></thead><tbody>'+
   mVisits.map(x=>{const d=x.details||{};return '<tr><td style="'+TD2+'">'+esc(d.visit_date||String(x.created_at).slice(0,10))+'</td><td style="'+TD2+';font-weight:700">'+esc(x.title)+'</td><td style="'+TD2+'">'+esc(d.area||'—')+'</td>'+(st.fac==='all'?'<td style="'+TD2+'">'+esc(facName(x.facility_id))+'</td>':'')+'<td style="'+TD2+'">'+esc(d.notes||'—')+'</td><td style="'+TD2+';text-align:center">'+(trnCanW()?'<select data-pl="'+x.id+'" style="padding:5px 8px;border-radius:8px;border:1.5px solid #e4e9f5;font-weight:700;color:'+(x.status==='closed'?'#1a8f4c':'#1b4fa3')+'">'+Object.entries(TRN_VISIT_ST).map(o=>'<option value="'+o[0]+'"'+(x.status===o[0]?' selected':'')+'>'+o[1]+'</option>').join('')+'</select>':'<b style="color:'+(x.status==='closed'?'#1a8f4c':'#1b4fa3')+'">'+(TRN_VISIT_ST[x.status]||x.status)+'</b>')+'</td></tr>'}).join('')+'</tbody></table>'
   :'<div style="padding:14px;color:#889">لا توجد زيارات متابعة مسجلة لهذا الشهر.</div>';
 }
 $('#main').innerHTML=title('🎓 منظومة التدريب')+pieCard+
  '<style>@media(max-width:640px){.trnf{display:grid!important;grid-template-columns:1fr 1fr;gap:8px!important}.trnf .f{min-width:0!important}.trnf>button{width:100%}.trnc{display:grid!important;grid-template-columns:1fr 1fr}.trnt{flex-wrap:nowrap!important}.trnt button{flex:1;padding:0 4px!important;font-size:13px}}</style>'+
  '<div class="card" style="margin-bottom:10px"><div class="trnf" style="display:flex;gap:12px;flex-wrap:wrap;align-items:end">'+
  '<div class="f" style="margin:0"><label>الشهر</label>'+PSM_DMY.month({id:'trn_m',value:m})+'</div>'+
  (trnSup()?'<div class="f" style="margin:0;min-width:180px"><label>المنشأة</label><div style="display:flex;gap:6px;align-items:center"><button class="btn sm ghost" id="trn_prevf" title="السابق">▶</button><select id="trn_f"><option value="all">كل المنشآت</option>'+facs.slice().sort((a,b)=>String(a.name_ar).localeCompare(String(b.name_ar),'ar')).map(f=>'<option value="'+f.id+'"'+(st.fac===f.id?' selected':'')+'>'+esc(f.name_ar)+'</option>').join('')+'</select><button class="btn sm ghost" id="trn_nextf" title="التالي">◀</button></div></div>':'')+
  '<button class="btn gold" id="trn_add" style="min-height:44px">'+addLabels[st.tab]+'</button>'+
  (trnSup()?'<button class="btn" id="trn_rev" style="min-height:44px" title="مراجعة كل تفاصيل التدريب داخل البرنامج">👁 مراجعة التدريب</button>':'')+'<button class="btn" id="trn_xls" style="min-height:44px">⬇ تصدير Excel</button>'+'<button class="btn" id="trn_prn" style="min-height:44px">🖨 طباعة / PDF</button>'+
  '</div></div>'+
  '<div class="trnc" style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:4px">'+
  chip('جلسات '+pdfMTxt(m),mSessions.length,'#1b4fa3')+chip('إجمالي الحضور',att,'#1b4fa3')+chip('تنفيذ الخطة',planPct===null?'—':planPct+'%',planPct===null?'#6b7a99':pdfCol(planPct))+chip('برامج مسجلة',programs.length,'#1b4fa3')+
  '</div>'+tabs+'<div class="card" style="overflow:auto">'+rowsHtml+'</div>';
 $('#trn_m').onchange=e=>{st.month=e.target.value||st.month;st.pg=0;trnPage()};
 const sf=$('#trn_f');if(sf)sf.onchange=e=>{st.fac=e.target.value;st.pg=0;trnPage()};
 const trnStep=d=>{const list=['all'].concat(facs.slice().sort((a,b)=>String(a.name_ar).localeCompare(String(b.name_ar),'ar')).map(f=>f.id));let i=list.indexOf(st.fac);if(i<0)i=d>0?-1:0;i=(i+d+list.length)%list.length;st.fac=list[i];st.pg=0;trnPage()};
 const tpf=$('#trn_prevf');if(tpf)tpf.onclick=()=>trnStep(-1);
 const tnf=$('#trn_nextf');if(tnf)tnf.onclick=()=>trnStep(1);
 const tpv=$('#trn_prev');if(tpv)tpv.onclick=()=>{if(st.pg>0){st.pg--;trnPage()}};
 const tnx=$('#trn_next');if(tnx)tnx.onclick=()=>{st.pg++;trnPage()};
 document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{st.tab=b.dataset.tab;st.pg=0;trnPage()});
 document.querySelectorAll('select[data-pl]').forEach(sl=>sl.onchange=async e=>{await sb.from('trainings').update({status:e.target.value}).eq('id',sl.dataset.pl)});
 $('#trn_add').onclick=()=>trnAdd(st);
 const rv=$('#trn_rev');if(rv)rv.onclick=()=>trnXls(st,{view:1,sessions:mSessions,plans:mPlans,programs:programs,needs:mNeeds,evals:mEvals,visits:mVisits});
 $('#trn_xls').onclick=()=>trnXls(st,{sessions:mSessions,plans:mPlans,programs:programs,needs:mNeeds,evals:mEvals,visits:mVisits});
 $('#trn_prn').onclick=()=>window.PSM_XLSX.prnRun(()=>trnXls(st,{sessions:mSessions,plans:mPlans,programs:programs,needs:mNeeds,evals:mEvals,visits:mVisits}));
 document.querySelectorAll('#main button[data-f]').forEach(b=>b.onclick=async e=>{e.preventDefault();const f=files.find(x=>x.id===b.dataset.f);if(f)await trnDl(f)});
};
function trnAdd(st){
 const fid=trnSup()?'':me.facility_id;
 if(st.tab==='session'){
  trnModal('📋 جلسة تدريب جديدة',
   trnFacSel('trn_fac',st.fac!=='all'?st.fac:'')+
   '<div class="f"><label>التاريخ</label>'+PSM_DMY.cell({id:'trn_d',value:PSM_DMY.todayISO()})+'</div>'+
   '<div class="f"><label>الموضوع</label><input id="trn_t"></div>'+
   '<div class="f"><label>المدرب</label><input id="trn_tr"></div>'+
   '<div style="background:#fff8e6;border:1.5px solid #e6c15a;border-radius:14px;padding:10px 12px;margin-bottom:12px"><div style="font-weight:800;color:#0f3270;margin-bottom:6px">📎 المرفقات (اختياري)</div>'+
   '<div class="f"><label>1) سجل الحضور: صورة أو PDF أو Excel</label><input type="file" id="trn_p" accept="image/*,application/pdf,.xlsx,.xls"><div id="trn_pn" style="font-size:12.5px;margin-top:4px;color:#6b7a99"></div></div>'+
   '<div class="f" style="margin-bottom:0"><label>2) نموذج محاضرة التدريب: صورة أو PDF أو Word</label><input type="file" id="trn_lec" accept="image/*,application/pdf,.doc,.docx"></div></div>'+
   '<div class="f"><label>الحضور حسب الفئة (من الورقة)</label><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">'+
   TRN_PROF.map(p=>'<div><label style="font-size:12px;color:#6b7a99;margin:0">'+p[1]+'</label><input type="number" min="0" class="trn_att" data-k="'+p[0]+'" dir="ltr"></div>').join('')+
   '</div><div style="margin-top:6px;font-size:13.5px">الإجمالي: <b id="trn_atot" style="color:#1b4fa3">0</b></div></div>'+
   '','trn_ok');
  window.__trnXn=null;
  $('#trn_p').onchange=async()=>{const f=$('#trn_p').files[0],nt=$('#trn_pn');nt.textContent='';window.__trnXn=null;if(!f)return;
   if(/\.(xlsx|xls)$/i.test(f.name)){try{await loadXlsx();const wb=XLSX.read(await f.arrayBuffer(),{type:'array'});const ws=wb.Sheets[wb.SheetNames[0]];const rows=XLSX.utils.sheet_to_json(ws,{header:1,defval:''});
     const body=rows.filter(r=>r.filter(c=>String(c).trim()!=='').length>=2);const n=Math.max(0,body.length-1);window.__trnXn=n;
     nt.textContent='قرأت من الملف حوالي '+n+' متدرب (الصفوف المعبّأة بعد العنوان). راجع الرقم قبل ما تعتمد عليه.';nt.style.color='#1b4fa3'}catch(e){nt.textContent='ما قدرتش أقرأ ملف الإكسل. اكتب العدد بنفسك.'}}
   else{nt.textContent=(/pdf$/i.test(f.name)||f.type==='application/pdf')?'الملف PDF بيتخزن كإثبات، لكن عدد المتدربين مش بيتقرأ منه تلقائياً. اكتب العدد بنفسك.':'الصورة بتتخزن كإثبات، لكن عدد المتدربين مش بيتقرأ من الصور تلقائياً. اكتب العدد بنفسك.';nt.style.color='#6b7a99'}};
  document.querySelectorAll('.trn_att').forEach(i=>i.oninput=()=>{let s=0;document.querySelectorAll('.trn_att').forEach(x=>s+=parseInt(x.value)||0);$('#trn_atot').textContent=s});
  $('#trn_ok').onclick=async()=>{
   const er=$('#trn_e');er.textContent='';
   const fac=trnSup()?$('#trn_fac').value:fid;
   const t=$('#trn_t').value.trim();
   if(!t){er.textContent='اكتب الموضوع';return}
   $('#trn_ok').disabled=true;
   try{
    const att={};let atot=0;
    document.querySelectorAll('.trn_att').forEach(i=>{const v=parseInt(i.value)||0;att[i.dataset.k]=v;atot+=v});
    const det={kind:'session',session_date:$('#trn_d').value,trainer:$('#trn_tr').value.trim(),attendees:String(atot),att:att,topic:t};
    if(window.__trnXn>0&&window.__trnXn!==atot){det.file_count=window.__trnXn;det.count_mismatch=true}
    const r=await sb.from('trainings').insert({facility_id:fac,title:t,status:'closed',details:det}).select('id').single();
    if(r.error)throw new Error(r.error.message);
    const pf=$('#trn_p').files[0];
    if(pf){er.textContent='';$('#trn_ok').textContent='جارٍ رفع سجل الحضور…';await trnProofUp(fac,r.data.id,pf,det.session_date.slice(0,7),'attendance')}
    const lf=$('#trn_lec').files[0];
    if(lf){$('#trn_ok').textContent='جارٍ رفع نموذج المحاضرة…';await trnProofUp(fac,r.data.id,lf,det.session_date.slice(0,7),'lecture')}
    closeModal();trnPage();
   }catch(e){er.textContent=e.message||'حدث خطأ';$('#trn_ok').disabled=false;$('#trn_ok').textContent='حفظ'}
  };
 }else if(st.tab==='plan'){
  trnModal('🗓️ بند خطة تدريبية',
   trnFacSel('trn_fac',st.fac!=='all'?st.fac:'')+
   '<div class="f"><label>الشهر</label>'+PSM_DMY.month({id:'trn_pm',value:st.month})+'</div>'+
   '<div class="f"><label>البند / الموضوع</label><input id="trn_t"></div>'+
   '<div class="f"><label>الحالة</label><select id="trn_st">'+Object.entries(TRN_PLAN_ST).map(o=>'<option value="'+o[0]+'">'+o[1]+'</option>').join('')+'</select></div>','trn_ok');
  $('#trn_ok').onclick=async()=>{
   const er=$('#trn_e');er.textContent='';
   const fac=trnSup()?$('#trn_fac').value:fid;
   const t=$('#trn_t').value.trim();
   if(!t){er.textContent='اكتب البند';return}
   $('#trn_ok').disabled=true;
   const det={kind:'plan',month:$('#trn_pm').value};
   const r=await sb.from('trainings').insert({facility_id:fac,title:t,status:$('#trn_st').value,details:det});
   if(r.error){er.textContent=r.error.message;$('#trn_ok').disabled=false;return}
   closeModal();trnPage();
  };
 }else if(st.tab==='program'){
  trnModal('📚 برنامج تدريبي',
   trnFacSel('trn_fac',st.fac!=='all'?st.fac:'')+
   '<div class="f"><label>اسم البرنامج</label><input id="trn_t"></div>'+
   '<div class="f"><label>الموضوع</label><input id="trn_to"></div>'+
   '<div class="f"><label>المدرب</label><input id="trn_tr"></div>'+
   '<div class="f"><label>التاريخ</label>'+PSM_DMY.cell({id:'trn_d',value:''})+'</div>'+
   '<div class="f"><label>الحالة</label><select id="trn_st"><option value="open">قادم</option><option value="in_progress">جارٍ</option><option value="closed">انتهى</option><option value="overdue">مؤجل</option></select></div>','trn_ok');
  $('#trn_ok').onclick=async()=>{
   const er=$('#trn_e');er.textContent='';
   const fac=trnSup()?$('#trn_fac').value:fid;
   const t=$('#trn_t').value.trim();
   if(!t){er.textContent='اكتب اسم البرنامج';return}
   $('#trn_ok').disabled=true;
   const det={kind:'program',topic:$('#trn_to').value.trim(),trainer:$('#trn_tr').value.trim(),session_date:$('#trn_d').value};
   const r=await sb.from('trainings').insert({facility_id:fac,title:t,status:$('#trn_st').value,details:det});
   if(r.error){er.textContent=r.error.message;$('#trn_ok').disabled=false;return}
   closeModal();trnPage();
  };
 }else if(st.tab==='need'){
  trnModal('🧭 احتياج تدريبي جديد',
   trnFacSel('trn_fac',st.fac!=='all'?st.fac:'')+
   '<div class="f"><label>الشهر</label>'+PSM_DMY.month({id:'trn_pm',value:st.month})+'</div>'+
   '<div class="f"><label>الاحتياج التدريبي</label><input id="trn_t"></div>'+
   '<div class="f"><label>الفئة المستهدفة</label><input id="trn_tg" placeholder="مثال: تمريض العناية المركزة"></div>'+
   '<div class="f"><label>الأولوية</label><select id="trn_pr">'+Object.entries(TRN_PRI).map(o=>'<option value="'+o[0]+'">'+o[1][0]+'</option>').join('')+'</select></div>'+
   '<div class="f"><label>مصدر الاحتياج (اختياري)</label><input id="trn_so" placeholder="نتائج تقييم / أحداث / جولات"></div>'+
   '<div class="f"><label>ملاحظات (اختياري)</label><input id="trn_no"></div>','trn_ok');
  $('#trn_ok').onclick=async()=>{
   const er=$('#trn_e');er.textContent='';
   const fac=trnSup()?$('#trn_fac').value:fid;
   const t=$('#trn_t').value.trim();
   if(!t){er.textContent='اكتب الاحتياج التدريبي';return}
   $('#trn_ok').disabled=true;
   const det={kind:'need',month:$('#trn_pm').value,target:$('#trn_tg').value.trim(),priority:$('#trn_pr').value,source:$('#trn_so').value.trim(),notes:$('#trn_no').value.trim()};
   const r=await sb.from('trainings').insert({facility_id:fac,title:t,status:'open',details:det});
   if(r.error){er.textContent=r.error.message;$('#trn_ok').disabled=false;return}
   closeModal();trnPage();
  };
 }else if(st.tab==='eval'){
  trnModal('📊 تقييم قبل / بعد',
   trnFacSel('trn_fac',st.fac!=='all'?st.fac:'')+
   '<div class="f"><label>الموضوع / الجلسة</label><input id="trn_t"></div>'+
   '<div class="f"><label>التاريخ</label>'+PSM_DMY.cell({id:'trn_d',value:PSM_DMY.todayISO()})+'</div>'+
   '<div class="f"><label>متوسط تقييم قبل %</label><input type="number" min="0" max="100" id="trn_pre" dir="ltr"></div>'+
   '<div class="f"><label>متوسط تقييم بعد %</label><input type="number" min="0" max="100" id="trn_post" dir="ltr"></div>'+
   '<div class="f"><label>عدد المشاركين</label><input type="number" min="0" id="trn_c" dir="ltr"></div>','trn_ok');
  $('#trn_ok').onclick=async()=>{
   const er=$('#trn_e');er.textContent='';
   const fac=trnSup()?$('#trn_fac').value:fid;
   const t=$('#trn_t').value.trim();
   if(!t){er.textContent='اكتب الموضوع';return}
   const pre=$('#trn_pre').value.trim(),post=$('#trn_post').value.trim();
   if((pre&&(+pre<0||+pre>100))||(post&&(+post<0||+post>100))){er.textContent='النسب بين 0 و 100';return}
   $('#trn_ok').disabled=true;
   const det={kind:'eval',month:st.month,session_date:$('#trn_d').value,pre:pre,post:post,count:$('#trn_c').value.trim()};
   const r=await sb.from('trainings').insert({facility_id:fac,title:t,status:'closed',details:det});
   if(r.error){er.textContent=r.error.message;$('#trn_ok').disabled=false;return}
   closeModal();trnPage();
  };
 }else if(st.tab==='visit'){
  trnModal('👣 زيارة متابعة ميدانية',
   trnFacSel('trn_fac',st.fac!=='all'?st.fac:'')+
   '<div class="f"><label>التاريخ</label>'+PSM_DMY.cell({id:'trn_d',value:PSM_DMY.todayISO()})+'</div>'+
   '<div class="f"><label>الغرض</label><input id="trn_t" placeholder="مثال: متابعة تطبيق تدريب مكافحة العدوى"></div>'+
   '<div class="f"><label>القسم / المنطقة</label><input id="trn_ar"></div>'+
   '<div class="f"><label>ملاحظات (اختياري)</label><input id="trn_no"></div>'+
   '<div class="f"><label>الحالة</label><select id="trn_st">'+Object.entries(TRN_VISIT_ST).map(o=>'<option value="'+o[0]+'">'+o[1]+'</option>').join('')+'</select></div>','trn_ok');
  $('#trn_ok').onclick=async()=>{
   const er=$('#trn_e');er.textContent='';
   const fac=trnSup()?$('#trn_fac').value:fid;
   const t=$('#trn_t').value.trim();
   if(!t){er.textContent='اكتب الغرض';return}
   $('#trn_ok').disabled=true;
   const det={kind:'visit',month:st.month,visit_date:$('#trn_d').value,area:$('#trn_ar').value.trim(),notes:$('#trn_no').value.trim()};
   const r=await sb.from('trainings').insert({facility_id:fac,title:t,status:$('#trn_st').value,details:det});
   if(r.error){er.textContent=r.error.message;$('#trn_ok').disabled=false;return}
   closeModal();trnPage();
  };
 }
}
function trnReview(sheets,MN){
 const old=document.getElementById('psm-rv');if(old)old.remove();
 const o=document.createElement('div');o.id='psm-rv';o.dir='rtl';
 o.style.cssText='position:fixed;inset:0;z-index:9990;background:#f4f7fc;display:flex;flex-direction:column;font-family:Tahoma,Cairo,sans-serif';
 const close=()=>{o.remove();document.removeEventListener('keydown',kd);window.removeEventListener('hashchange',close)};
 const kd=e=>{if(e.key==='Escape')close()};
 document.addEventListener('keydown',kd);window.addEventListener('hashchange',close);
 const cnt=s=>(s.rows||[]).length;
 let cur=0;
 const draw=()=>{
  const s=sheets[cur];
  o.innerHTML='<div style="background:#0f3270;color:#fff;padding:12px 16px;display:flex;align-items:center;gap:10px"><b style="font-size:17px;flex:1">👁 مراجعة التدريب — '+esc(MN)+'</b><button id="rv_x" style="min-height:40px;padding:0 16px;border:0;border-radius:10px;background:#d4a82a;color:#0f3270;font-weight:700;font-size:15px;cursor:pointer">إغلاق ✕</button></div>'+
  '<div style="display:flex;gap:6px;flex-wrap:wrap;padding:10px 12px;background:#fff;border-bottom:1px solid #dde5f3">'+sheets.map((x,i)=>'<button data-i="'+i+'" style="min-height:40px;padding:0 14px;border-radius:20px;border:1px solid '+(i===cur?'#0f3270':'#c9d5ec')+';background:'+(i===cur?'#0f3270':'#fff')+';color:'+(i===cur?'#fff':'#0f3270')+';font-weight:700;font-size:14px;cursor:pointer">'+esc(x.sheetName)+' ('+cnt(x)+')</button>').join('')+'</div>'+
  '<div style="flex:1;overflow:auto;padding:14px"><div style="font-weight:700;font-size:16px;color:#0f3270;margin-bottom:10px">'+esc(s.title||s.sheetName)+'</div>'+
  (cnt(s)?'<div style="overflow:auto;background:#fff;border-radius:12px;box-shadow:0 2px 10px #0f327018"><table style="width:100%;border-collapse:collapse;font-size:13.5px"><thead><tr>'+s.header.map(h=>'<th style="background:#0f3270;color:#fff;padding:8px 10px;text-align:right;white-space:nowrap">'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+s.rows.map((r,ri)=>'<tr style="background:'+(ri%2?'#f7f9fd':'#fff')+'">'+r.map(c=>'<td style="padding:8px 10px;border-bottom:1px solid #edf2fb">'+esc(c==null||c===''?'—':String(c))+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>':'<div style="padding:30px;text-align:center;color:#6b7a99;background:#fff;border-radius:12px">مفيش بيانات في الشهر ده</div>')+'</div>';
  o.querySelector('#rv_x').onclick=close;
  o.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{cur=+b.dataset.i;draw()});
 };
 o.onclick=e=>{};
 document.body.appendChild(o);draw();
}
async function trnXls(st,d){
 try{
  const PX=window.PSM_XLSX;
  if(!PX||!PX.XB.buildSheets){alert('تعذر تحميل مكتبة التصدير — حدث الصفحة');return}
  const FAC=(!st.fac||st.fac==='all')?(isHQ()?'كل المنشآت':facName(me&&me.facility_id)):facName(st.fac);
  const MN=pdfMTxt(st.month);
  const TTL='سجل التدريب - '+FAC+' - '+MN;
  const tb=await PX.tbx('t',TTL,(!st.fac||st.fac==='all')?(isHQ()?'all':undefined):st.fac);
  const sheets=[
   {sheetName:'الجلسات',title:'سجل جلسات التدريب - '+((!st.fac||st.fac==='all')?'كل المنشآت':facName(st.fac))+' - '+MN,header:['التاريخ','الموضوع','المدرب','المنشأة','أطباء','تمريض','فنيين','إداريين','خدمات معاونة','أخرى','إجمالي الحضور'],widths:[24,28,15,22,8,8,8,8,12,8,15],rows:d.sessions.map(x=>{const dd=x.details||{};const num=k=>dd.att?(parseInt(dd.att[k])||0):'';return [dd.session_date||String(x.created_at).slice(0,10),x.title,dd.trainer||'',facName(x.facility_id),num('dr'),num('nur'),num('tec'),num('adm'),num('sup'),num('oth'),parseInt(dd.attendees)||0]})},
   {sheetName:'الخطة',title:'الخطة التدريبية عن شهر '+MN,header:['الشهر','البند','المنشأة','الحالة'],widths:[24,60,40,20],rows:d.plans.map(x=>{const dd=x.details||{};return [dd.month||st.month,x.title,facName(x.facility_id),TRN_PLAN_ST[x.status]||x.status]})},
   {sheetName:'البرامج',title:'البرامج التدريبية عن شهر '+MN,header:['البرنامج','الموضوع','المدرب','التاريخ','المنشأة'],widths:[24,44,30,14,40],rows:d.programs.map(x=>{const dd=x.details||{};return [x.title,dd.topic||'',dd.trainer||'',dd.session_date||'',facName(x.facility_id)]})},
   {sheetName:'الاحتياجات',title:'الاحتياجات التدريبية عن شهر '+MN,header:['الشهر','الاحتياج التدريبي','الفئة المستهدفة','الأولوية','المصدر','المنشأة','الحالة'],widths:[24,34,22,12,24,26,15],rows:(d.needs||[]).map(x=>{const dd=x.details||{};const pr=TRN_PRI[dd.priority];return [dd.month||st.month,x.title,dd.target||'',pr?pr[0]:'',dd.source||'',facName(x.facility_id),TRN_NEED_ST[x.status]||x.status]})},
   {sheetName:'التقييم',title:'تقييم قبل / بعد عن شهر '+MN,header:['التاريخ','الموضوع','قبل %','بعد %','التحسن','عدد المشاركين','المنشأة'],widths:[24,34,12,12,12,18,34],rows:(d.evals||[]).map(x=>{const dd=x.details||{};const pre=parseFloat(dd.pre),post=parseFloat(dd.post);const diff=(!isNaN(pre)&&!isNaN(post))?Math.round((post-pre)*10)/10:'';return [dd.session_date||String(x.created_at).slice(0,10),x.title,isNaN(pre)?'':pre,isNaN(post)?'':post,diff,dd.count||'',facName(x.facility_id)]})},
   {sheetName:'المتابعة',title:'المتابعة الميدانية عن شهر '+MN,header:['التاريخ','الغرض','القسم / المنطقة','ملاحظات','المنشأة','الحالة'],widths:[24,36,22,34,26,15],rows:(d.visits||[]).map(x=>{const dd=x.details||{};return [dd.visit_date||String(x.created_at).slice(0,10),x.title,dd.area||'',dd.notes||'',facName(x.facility_id),TRN_VISIT_ST[x.status]||x.status]})}
  ];
  if(d.view){if(!trnSup())return;trnReview(sheets,MN);return}
  PX.dlXlsx(PX.XB.buildSheets({titleLines:tb.titleLines,signers:tb.signers,logo:tb.logo,logo2:tb.logo2,hdr:tb.hdr,logoExt:tb.logoExt,colW:14,sheets:sheets}),'تقرير التدريب - '+FAC+' - '+st.month+'.xlsx');
 }catch(e){alert('تعذر تصدير الملف')}
}
window.addEventListener('load',()=>{if(typeof PAGES!=='undefined')PAGES.trn=trnPage});
/* ---------- KPI completeness grid: hospitals x months ---------- */
function kpiGridHook(){
 if(typeof PAGES==='undefined'||!PAGES.psikpi||PAGES._kpgx)return;
 PAGES._kpgx=1;const base=PAGES.psikpi;
 PAGES.psikpi=async function(){
  await base();
  const t=document.querySelector('#main .top');
  if(!t||document.getElementById('kpg_btn'))return;
  const b=document.createElement('button');b.id='kpg_btn';b.className='btn sm ghost';
  b.style.marginInlineStart='8px';b.textContent='اكتمال المؤشرات (مستشفى × شهر)';
  b.onclick=()=>go('kpig');t.appendChild(b);
 };
}
PAGES.kpig=async function(){
 await loadFacs();
 const M=document.getElementById('main');
 M.innerHTML=title('اكتمال المؤشرات — مستشفى × شهر')+'<div class="card">جارٍ التحميل…</div>';
 const now0=new Date();const ms=[];
 for(let i=11;i>=0;i--){const d=new Date(now0.getFullYear(),now0.getMonth()-i,1);ms.push(d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0'))}
 const {data,error}=await sb.from('psikpi_values').select('facility_id,month,kpi,num,den').gte('month',ms[0]).lte('month',ms[ms.length-1]).limit(20000);
 if(error){M.innerHTML=title('اكتمال المؤشرات — مستشفى × شهر')+'<div class="err">تعذر تحميل البيانات</div>';return}
 const cnt={};const sum={};(data||[]).forEach(r=>{const k=r.facility_id+'|'+r.month;cnt[k]=(cnt[k]||0)+1;const p=(r.num===null||r.num===undefined||r.num===''||r.den===null||r.den===undefined||r.den===''||+r.den===0)?null:Math.round((+r.num/+r.den)*1000)/10;if(p!==null){const a=sum[k]=sum[k]||{s:0,n:0};a.s+=p;a.n++}});
 const TOT=24;
 const fl=facs.filter(f=>f.status!=='archived').slice().sort((a,b)=>String(a.name_ar).localeCompare(String(b.name_ar),'ar'));
 const cell=(f,m)=>{
  const n=cnt[f+'|'+m]||0;const ok=n>=TOT;const part=n>0&&n<TOT;
  const bg=ok?'#1a8f4c':(part?'#e0a106':'#d64545');const g=ok?'\u2714':(part?'\u25D0':'\u2716');
  const a=sum[f+'|'+m];const avg=a&&a.n?Math.round(a.s/a.n*10)/10:null;
  return '<td style="text-align:center;padding:6px 3px"><span title="'+n+'/'+TOT+' \u0645\u0624\u0634\u0631 \u0645\u0633\u062c\u0644" style="display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:50%;color:#fff;font-weight:800;font-size:12px;background:'+bg+'">'+g+'</span><div style="font-size:10px;color:#6b7a99">'+(avg===null?'\u2014':avg+'%')+'</div></td>';
 };
 const rows=fl.map(f=>{
  const done=ms.filter(m=>(cnt[f+'|'+m]||0)>=TOT).length;
  return '<tr><td style="text-align:right;padding:8px 6px;font-size:13px;white-space:nowrap"><b>'+esc(f.name_ar)+'</b></td>'+ms.map(m=>cell(f.id,m)).join('')+'<td style="text-align:center;font-weight:800;color:'+(done===ms.length?'#1a8f4c':'var(--ink)')+'">'+done+'/'+ms.length+'</td></tr>';
 }).join('');
 M.innerHTML=title('اكتمال المؤشرات — مستشفى × شهر')+
  '<div class="card" style="overflow-x:auto;padding:8px"><table style="border-collapse:collapse;min-width:820px"><thead><tr><th style="text-align:right;padding:6px">المنشأة</th>'+
  ms.map(m=>'<th style="padding:6px 2px;font-size:11px;text-align:center">'+m.slice(5)+'/'+m.slice(2,4)+'</th>').join('')+
  '<th style="padding:6px;font-size:11px">مكتمل</th></tr></thead><tbody>'+rows+'</tbody></table></div>'+
  '<div style="color:#6b7a99;font-size:12px;margin-top:8px;line-height:1.9">الرقم تحت العلامة = <b>المتوسط الحسابي %</b> لنسب المؤشرات المسجلة للمنشأة في ذلك الشهر (مجموع النسب ÷ عددها).<br>لون العلامة يوضح اكتمال التسجيل: أخضر = كل المؤشرات (24) مسجلة · أصفر = تسجيل جزئي · أحمر = لا يوجد تسجيل.</div>';
};
window.__psmAfterSections=function(){
 try{if(typeof satHook==='function')satHook()}catch(e){}
 try{if(typeof kpiGridHook==='function')kpiGridHook()}catch(e){}
 try{if(typeof trnPage==='function')PAGES.trn=trnPage}catch(e){}
};

PAGES.home=PAGES.home;

/* ---------- wide tables: tell the user they can scroll sideways ---------- */
(function(){
 function hints(root){
  try{
   (root||document).querySelectorAll('.card').forEach(function(c){
    if(c.dataset.psmh)return;
    var ov=getComputedStyle(c).overflowX;
    if((ov==='auto'||ov==='scroll')&&c.scrollWidth>c.clientWidth+2){
     c.dataset.psmh='1';
     var h=document.createElement('div');h.className='psm-hint';h.textContent='اسحب لرؤية باقي الأعمدة';
     if(c.parentNode)c.parentNode.insertBefore(h,c.nextSibling);
    }
   });
  }catch(e){}
 }
 window.psmScrollHints=hints;
 var t=null;
 try{new MutationObserver(function(){clearTimeout(t);t=setTimeout(function(){hints(document.getElementById('main'))},220)}).observe(document.body,{childList:true,subtree:true})}catch(e){}
})();
/* ---------- PWA (Q33): offline shell + friendly install helper ----------
   SW caches only same-origin static shell files - never Supabase/Drive/auth/API.
   Helper is dismissible and remembered (localStorage), no permissions, no notifications,
   and it never blocks or changes login/session behavior. */
if('serviceWorker' in navigator){(function(){var had=!!navigator.serviceWorker.controller;
 function updSeen(){try{return localStorage.getItem('psm_sw_seen')||''}catch(e){return ''}}
 function updMark(v){try{localStorage.setItem('psm_sw_seen',v||'')}catch(e){}}
 function updBar(v){if(document.getElementById('upd_bar'))return;v=v||'';var b=document.createElement('div');b.id='upd_bar';b.setAttribute('data-v',v);b.style.cssText='position:fixed;bottom:calc(14px + env(safe-area-inset-bottom,0px));left:50%;transform:translateX(-50%);z-index:99999;background:#0f3270;color:#fff;padding:6px 10px;display:flex;gap:8px;align-items:center;justify-content:center;font-size:12px;line-height:1.4;border-radius:999px;box-shadow:0 4px 14px #0004;max-width:calc(100% - 20px);white-space:nowrap';b.innerHTML='<span>🔄 فيه تحديث جديد</span><button type="button" id="upd_go" style="background:#d9a521;color:#16294d;border:0;border-radius:999px;padding:4px 10px;font-weight:800;font-size:12px;white-space:nowrap">تحديث</button><button type="button" id="upd_x" aria-label="إغلاق" style="background:transparent;color:#fff;border:1px solid #fff6;border-radius:999px;padding:2px 8px;font-size:12px">×</button>';document.body.appendChild(b);try{document.documentElement.classList.add('psm-updb')}catch(e){};document.getElementById('upd_go').onclick=function(){updMark(v);b.remove();try{document.documentElement.classList.remove('psm-updb')}catch(e){};location.reload()};document.getElementById('upd_x').onclick=function(){updMark(v);b.remove();try{document.documentElement.classList.remove('psm-updb')}catch(e){}}}
navigator.serviceWorker.addEventListener('controllerchange',function(){try{caches.keys().then(function(ks){var mx=0;ks.forEach(function(k){var mm=/psm-shell-v(\d+)/.exec(k);if(mm)mx=Math.max(mx,parseInt(mm[1],10))});if(mx)updMark('v'+mx);var b=document.getElementById('upd_bar');if(b)b.remove();try{document.documentElement.classList.remove('psm-updb')}catch(e){}}).catch(function(){})}catch(e){}});
 window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').then(function(rg){var chk=function(){try{rg.update()}catch(e){}};chk();if(rg.waiting){updBar()}try{fetch('sw.js?u='+Date.now(),{cache:'no-store'}).then(function(r){return r.text()}).then(function(t){var m=/psm-shell-v(\d+)/.exec(t);if(!m)return;caches.keys().then(function(ks){var mx=0;ks.forEach(function(k){var mm=/psm-shell-v(\d+)/.exec(k);if(mm)mx=Math.max(mx,parseInt(mm[1],10))});if(parseInt(m[1],10)>mx){if(updSeen()!=='v'+m[1])updBar('v'+m[1])}})}).catch(function(){})}catch(e){}document.addEventListener('visibilitychange',function(){if(!document.hidden)chk()});setInterval(chk,1800000)}).catch(function(){})})})()}
/* شريط الأدوات السفلي: ارتفاعه الحقيقي هو اللي بيحدد --psmBot (بدل الرقم الثابت 77px) */
(function(){
 function fitBot(){
  try{
   var b=document.getElementById('bot'),de=document.documentElement;
   if(!b)return;
   var h=Math.round(b.getBoundingClientRect().height);
   if(h>0){if(de.style.getPropertyValue('--psmBot')!==h+'px')de.style.setProperty('--psmBot',h+'px')}
   else{de.style.removeProperty('--psmBot')}
  }catch(e){}
 }
 window.psmFitBot=fitBot;
 var t=null;
 function soon(){try{clearTimeout(t)}catch(e){}t=setTimeout(fitBot,180)}
 if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',fitBot)}else{fitBot()}
 window.addEventListener('load',fitBot);
 window.addEventListener('resize',fitBot);
 window.addEventListener('orientationchange',function(){setTimeout(fitBot,150);setTimeout(fitBot,600)});
 document.addEventListener('visibilitychange',function(){if(!document.hidden)fitBot()});
 try{if(document.fonts&&document.fonts.ready){document.fonts.ready.then(fitBot).catch(function(){})}}catch(e){}
 try{
  window.__psmBotMO=new MutationObserver(soon);
  window.__psmBotMO.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['style','class']});
 }catch(e){}
 [0,300,1000,2500].forEach(function(ms){setTimeout(fitBot,ms)});
})();
(function(){
 var deferred=null;
 var SNOOZE_MS=72*60*60*1000; /* إغلاق مؤقت: الشريط يغيب 72 ساعة ويرجع لو التطبيق مش مثبّت */
 var dismissed=function(){try{var v=localStorage.getItem('pwa_off');if(!v)return false;if(v==='1'){localStorage.removeItem('pwa_off');return false}var t=parseInt(v,10)||0;if(!t)return false;if(Date.now()-t<SNOOZE_MS)return true;localStorage.removeItem('pwa_off');return false}catch(e){return false}};
 var dismiss=function(){try{localStorage.setItem('pwa_off',String(Date.now()))}catch(e){};closeAll()};
 var ua=navigator.userAgent||'';
 var isIOS=/iphone|ipad|ipod/i.test(ua);
 var isAndroid=/android/i.test(ua);
 var isSafari=isIOS&&/safari/i.test(ua)&&!/crios|fxios|edgios|opios|mercury|fbav|instagram|whatsapp|telegram|line|twitter/i.test(ua);
 var sim=(location.search.match(/[?&]uasim=([a-z-]+)/)||[])[1]; /* test hook: ?uasim=ios-safari | ios-chrome | android */
 if(sim){isIOS=/^ios/.test(sim);isAndroid=sim==='android';isSafari=sim==='ios-safari'}
 var isStandalone=(window.matchMedia&&(window.matchMedia('(display-mode: standalone)').matches||window.matchMedia('(display-mode: fullscreen)').matches||window.matchMedia('(display-mode: minimal-ui)').matches))||window.navigator.standalone===true;
 var installed=isStandalone;
 if(navigator.getInstalledRelatedApps){navigator.getInstalledRelatedApps().then(function(a){if(a&&a.length){installed=true;closeAll()}}).catch(function(){})}
 if(isStandalone||dismissed())return;
 window.addEventListener('appinstalled',function(){dismiss()});
 window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferred=e});
 [2000,6000,15000].forEach(function(t){setTimeout(show,t)}); /* a few retries cover a slow login; the bar is tiny and stays dismissed once closed */
 function closeAll(){
  var a=document.getElementById('pwa_bar'),b=document.getElementById('pwahelp');
  if(a)a.remove();if(b)b.remove();
  try{document.documentElement.classList.remove('psm-banner');document.documentElement.classList.remove('psm-help')}catch(e){}
  document.body.style.paddingBottom='';
  try{document.documentElement.style.removeProperty('--psmBannerH')}catch(e){}
 }
 function show(){
  if(installed||dismissed())return;
  /* 17: شريط التثبيت للموبايل بس */
  try{var _mobile=(window.matchMedia&&matchMedia('(pointer:coarse)').matches)||/Mobi|Android|iPhone|iPad|iPod|Windows Phone/i.test(navigator.userAgent);if(!_mobile&&window.innerWidth>820)return}catch(e){}
  /* يظهر على شاشة الدخول كمان: الناس بتثبت البرنامج قبل ما تدخل */
  if(!me){var lf=document.getElementById("login");if(!lf||getComputedStyle(lf).display==="none")return}
  if(document.getElementById('pwa_bar')||document.getElementById('pwahelp'))return;
  var b=document.createElement('div');b.id='pwa_bar';
  /* شريط رفيع بعرض الشاشة بيدفع المحتوى لفوق بدل ما يغطيه */
  b.style.cssText='position:fixed;bottom:var(--psmBot,0px);left:0;right:0;width:100%;z-index:240;background:#fff;border-top:1px solid #dbe4f5;box-shadow:0 -4px 14px #0f32701f;padding:7px 12px;display:flex;align-items:center;gap:8px;box-sizing:border-box;font-family:Tahoma;direction:rtl';
  b.innerHTML='<img src="icon-192.png" alt="" style="width:24px;height:24px;border-radius:7px;flex:none">'+
   '<span style="font-size:12.5px;color:#16294d;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">ثبّت التطبيق</span>'+
   '<button type="button" id="pwa_bar_go" style="flex:none;background:linear-gradient(180deg,#d9a521,#c2911a);color:#16294d;border:0;border-radius:999px;padding:5px 11px;font:800 12.5px Tahoma;cursor:pointer">تثبيت</button>'+
   '<button type="button" id="pwa_bar_x" aria-label="إغلاق" style="flex:none;background:transparent;border:0;color:#5a6b8c;font:700 15px Tahoma;cursor:pointer;padding:0 2px">✕</button>';
  document.body.appendChild(b);
  try{var _bh=Math.ceil(b.getBoundingClientRect().height)||0;if(_bh)document.documentElement.style.setProperty('--psmBannerH',(_bh+8)+'px')}catch(e){}
  try{document.documentElement.classList.add('psm-banner')}catch(e){}
  document.getElementById('pwa_bar_x').onclick=function(){dismiss()};
  document.getElementById('pwa_bar_go').onclick=function(){openSheet()};
 }
 function openSheet(){
  var bar=document.getElementById('pwa_bar');if(bar)bar.remove();
  try{document.documentElement.classList.remove('psm-banner');document.documentElement.classList.add('psm-help')}catch(e){}
  try{document.documentElement.style.removeProperty('--psmBannerH')}catch(e){}
  var d=document.getElementById('pwahelp');
  if(!d){
   d=document.createElement('div');d.id='pwahelp';
   d.style.cssText='position:fixed;bottom:0;left:0;right:0;z-index:71;background:#fff;border-radius:18px 18px 0 0;box-shadow:0 -8px 30px #0f327033;padding:14px 16px 12px;max-height:70vh;overflow:auto';
   document.body.appendChild(d);
  }
  document.body.style.paddingBottom='';
  render();
 }
 function step(n,txt,svg){return '<div style="display:flex;align-items:center;gap:10px;padding:9px 0;border-top:1px solid #eef1f8;font-size:14px;line-height:1.8;color:#16294d"><span style="flex:none;width:26px;height:26px;border-radius:50%;background:#0f3270;color:#fff;display:inline-flex;align-items:center;justify-content:center;font-weight:800;font-size:14px">'+n+'</span><span style="flex:1">'+txt+'</span>'+(svg?'<span style="flex:none;width:30px;height:30px;color:#1b4fa3">'+svg+'</span>':'')+'</div>'}
 var svgShare='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V3M12 3L8 7M12 3l4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';
 var svgPlus='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 9v6M9 12h6"/></svg>';
 var svgDots='<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>';
 var svgSafari='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/></svg>';
 function render(){
  var d=document.getElementById('pwahelp');if(!d)return;
  var h='<div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">'+
   '<img src="icon-192.png" style="width:46px;height:46px;border-radius:12px;flex:none" alt="">'+
   '<div style="flex:1"><b style="font-size:16px;color:#16294d">ثبّت تطبيق سلامة المرضى</b><div style="font-size:12.5px;color:#5a6b8c;line-height:1.6">افتحه بضغطة واحدة من الشاشة الرئيسية، ويعمل أسرع حتى مع ضعف الشبكة</div></div>'+
   '<button id="pwa_x" class="btn sm ghost" style="flex:none">لاحقًا</button></div>';
  if(isIOS&&!isSafari){
   h+=step(1,'التثبيت على آيفون يتم من متصفح <b>Safari</b> فقط',svgSafari)+
      step(2,'انسخ رابط الصفحة وافتحه في <b>Safari</b>، ثم اتبع الخطوات هناك',svgShare);
  }else if(isIOS){
   h+=step(1,'اضغط زر <b>مشاركة</b> في شريط Safari أسفل الشاشة',svgShare)+
      step(2,'مرّر لأسفل واختر <b>«إضافة إلى الشاشة الرئيسية»</b>',svgPlus)+
      step(3,'اضغط <b>«إضافة»</b> أعلى الشاشة - سيظهر التطبيق بين تطبيقاتك',null);
  }else if(deferred){
   h+='<button id="pwa_go" class="btn gold" style="width:100%;padding:14px;font-size:16px;border-radius:12px;margin-top:6px">تثبيت التطبيق الآن</button>';
  }else{
   if(isAndroid){
    h+=step(1,'على أندرويد (Chrome): اضغط قائمة <b>⋮</b> أعلى المتصفح',svgDots)+
       step(2,'اختر <b>«تثبيت التطبيق»</b> أو <b>«إضافة إلى الشاشة الرئيسية»</b>',svgPlus);
   }else{
    h+=step(1,'على الكمبيوتر (Chrome أو Edge): اضغط أيقونة <b>التثبيت</b> في نهاية شريط العنوان',svgPlus)+
       step(2,'أو افتح قائمة <b>⋮</b> ثم <b>«حفظ ومشاركة ← تثبيت الصفحة كتطبيق»</b> (في Edge: <b>التطبيقات ← تثبيت هذا الموقع كتطبيق</b>)',svgDots);
   }
  }
  d.innerHTML=h;
  document.getElementById('pwa_x').onclick=function(){d.remove();try{document.documentElement.classList.remove('psm-help')}catch(e){};show()};
  var g=document.getElementById('pwa_go');
  if(g)g.onclick=async function(){if(!deferred)return;deferred.prompt();try{await deferred.userChoice}catch(e){}deferred=null;d.remove()};
 }


})();


function facForm(id){
  const f=facs.find(x=>x.id===id)||{type:'hospital',status:'active'};
  openModal(`<h3>${id?'تعديل منشأة':'إضافة منشأة'}</h3>
  <div class="row2"><div class="f"><label>الاسم (عربي)</label><input id="f_ar" value="${esc(f.name_ar||'')}"></div><div class="f"><label>الاسم (إنجليزي)</label><input id="f_en" dir="ltr" value="${esc(f.name_en||'')}"></div></div>
  <div class="row2"><div class="f"><label>الكود</label><input id="f_code" dir="ltr" value="${esc(f.code||'')}"></div>
  <div class="f"><label>النوع</label><select id="f_type" ${id?'disabled':''}><option value="hospital" ${f.type==='hospital'?'selected':''}>مستشفى</option><option value="phc" ${f.type==='phc'?'selected':''}>وحدة رعاية أولية</option></select></div></div>
  <div class="row2"><div class="f"><label>المدينة أو المركز</label><input id="f_city" value="${esc(f.city||'')}"></div><div class="f"><label>عدد الأسرّة</label><input id="f_beds" type="number" min="0" value="${f.beds??''}"></div></div>
  ${id?`<div class="f"><label>شعار المنشأة (PNG أو JPG، حتى 1 ميجا)</label><div style="display:flex;align-items:center;gap:12px"><img id="f_lp" src="${esc(f.logo_url||'logo.webp')}" style="width:56px;height:56px;border-radius:50%;border:2px solid var(--gold2);object-fit:cover;background:#fff" loading="lazy" decoding="async"><input id="f_lg" type="file" accept="image/png,image/jpeg,image/webp"><button class="btn ghost" type="button" id="f_lx">حذف الشعار</button></div></div>`:''}
  <div class="f"><label>الحالة</label><select id="f_st" ${isMaster()?'':'disabled'}><option value="active" ${f.status==='active'?'selected':''}>نشطة</option><option value="suspended" ${f.status==='suspended'?'selected':''}>موقوفة</option>${f.status==='archived'?'<option value="archived" selected>مؤرشفة</option>':''}</select></div>
  <div class="err" id="fe"></div><div style="display:flex;gap:8px"><button class="btn gold" id="fs">حفظ</button><button class="btn ghost" onclick="closeModal()">إلغاء</button></div>`);
  $('#fs').onclick=async()=>{
    const row={name_ar:$('#f_ar').value.trim(),name_en:$('#f_en').value.trim()||null,code:$('#f_code').value.trim(),city:$('#f_city').value.trim()||null,beds:$('#f_beds').value===''?null:+$('#f_beds').value,status:$('#f_st').value};if(!isMaster()){if(id)delete row.status;else row.status='active'}
    if(!row.name_ar||!row.code){$('#fe').textContent='الاسم والكود مطلوبان';return}
    if(id){const fl=$('#f_lg')&&$('#f_lg').files[0];
      if(fl){if(fl.size>1048576||!/^image\/(png|jpeg|webp)$/.test(fl.type)){$('#fe').textContent='الشعار لازم يكون PNG أو JPG أو WEBP وأقل من 1 ميجا';return}
        const ext=fl.type==='image/png'?'png':fl.type==='image/webp'?'webp':'jpg',path=id+'/logo-'+Date.now()+'.'+ext;
        const up=await sb.storage.from('facility-logos').upload(path,fl,{contentType:fl.type,upsert:true});
        if(up.error){$('#fe').textContent='تعذر رفع الشعار';return}
        row.logo_url=sb.storage.from('facility-logos').getPublicUrl(path).data.publicUrl}
      else if(window._rmLogo)row.logo_url=null}
    let r;if(id)r=await sb.from('facilities').update(row).eq('id',id);else{row.type=$('#f_type').value;r=await sb.from('facilities').insert(row).select('id').single()}
    if(r.error){$('#fe').textContent=r.error.message.includes('duplicate')?'الكود مستخدم من قبل':'تعذر الحفظ';return}
    if(!id&&r.data&&r.data.id){try{const s2=(await sb.auth.getSession()).data.session;if(s2)await fetch('https://script.google.com/macros/s/AKfycbyszAWquKRgFtwdHOP_619TK90cS5T9h2uFgPp6_FHcQGmiElSu5cg56o4ppN4xomZQlA/exec',{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({op:'mkdir',token:s2.access_token,facility_id:r.data.id})}).then(r2=>r2.json()).then(d2=>{if(!d2||!d2.ok)console.warn('mkdir',d2)}).catch(()=>{})}catch(e){}}
    window._rmLogo=false;await loadFacs(true);applyBrand();closeModal();PAGES.fac();
  };
  window._rmLogo=false;const lx=$('#f_lx');if(lx)lx.onclick=()=>{window._rmLogo=true;$('#f_lp').src='logo.webp';$('#f_lg').value=''};
}
function userEdit(id){
  const u=PAGES._us.find(x=>x.id===id);if(!u)return;
  const canEdit=u.id!==me.id&&canAdminFac()&&(isSuper()||(u.facility_id===me.facility_id&&u.role==='patient_safety_officer'));
  const canMail=canEdit||(u.id===me.id&&isSuper());
  const canReset=isSuper();
  const canMod=isMaster();
  const roles=roleChoices();
  const cur=modListOf(u);
  openModal(`<h3>${esc(u.full_name)}</h3><p style="color:var(--mut);margin-bottom:10px">${esc(facName(u.facility_id))} · ${esc(ROLES[u.role]||u.role||'')}</p>
   ${canEdit?`<div class="f"><label>اسم المستخدم</label><input id="u_un" dir="ltr" autocomplete="off" value="${esc(u.username||'')}"></div>`:''}
   ${canMail?`<div class="f"><label>الإيميل الشخصي</label><input id="u_mail" dir="ltr" type="email" autocomplete="off" placeholder="name@gmail.com"><div style="font-size:12px;color:var(--mut);margin-top:4px">عليه هيتبعت رابط استعادة كلمة المرور.</div></div>`:''}
   <div class="f"><label>الدور</label><select id="u_r" ${canEdit?'':'disabled'}>${roles.map(r=>`<option value="${r}" ${r===u.role?'selected':''}>${ROLES[r]}</option>`).join('')}</select></div>
   <div class="f"><label>الحالة</label><select id="u_s" ${canEdit&&isMaster()?'':'disabled'}><option value="active" ${u.status==='active'?'selected':''}>نشط</option><option value="disabled" ${u.status==='disabled'?'selected':''}>معطّل</option></select></div>
   ${canMod?modBox('um',cur,'الوحدات المسموح بها لهذا الحساب'):''}
   ${(canEdit||canReset)?`<hr style="margin:12px 0;border:0;border-top:1px solid #edf2fb">${canReset?`<div class="f"><label>إعادة تعيين كلمة المرور (8 أحرف على الأقل)</label><input id="u_pw" dir="ltr" type="text" autocomplete="off" placeholder="كلمة مرور مؤقتة جديدة"></div><button class="btn ghost" id="urp" type="button">تغيير كلمة المرور</button> `:''}${canEdit?`<button class="btn ghost" id="urn" type="button">حفظ اسم المستخدم</button>`:''}<div class="err" id="upe"></div>`:''}
   ${isMaster()&&u.id!==me.id&&u.role!=='master_admin'?(u.status==='disabled'?`<button class="btn ghost" type="button" onclick="masterRestore('user','${esc(u.id)}')">↩ إعادة تفعيل المستخدم</button> `:'')+`<button class="btn sm" type="button" style="background:#b3261e;color:#fff" onclick="masterRemove('user','${esc(u.id)}')">🗑 إزالة المستخدم</button>`:''}<div class="err" id="ue"></div>
   <div style="display:flex;gap:8px">${canEdit?'<button class="btn gold" id="us">حفظ</button>':(canMail?'<button class="btn gold" id="us">حفظ الإيميل</button>':'')}<button class="btn ghost" onclick="closeModal()">إغلاق</button></div>`);
  const umEl=$('#u_mail');if(umEl){sb.from('profile_emails').select('email').eq('user_id',id).maybeSingle().then(({data:ed})=>{if(ed&&ed.email)umEl.value=ed.email})}
  const rp=$('#urp');if(rp)rp.onclick=async()=>{const pw=$('#u_pw').value;if(pw.length<8){$('#upe').textContent='كلمة المرور 8 أحرف على الأقل';return}
    rp.disabled=true;let rr=await sb.functions.invoke('create-user',{body:{action:'reset_password',user_id:id,password:pw}});if(rr.error){await sb.auth.refreshSession();rr=await sb.functions.invoke('create-user',{body:{action:'reset_password',user_id:id,password:pw}})}const data=rr.data,error=rr.error;rp.disabled=false;
    if(error||data?.error){$('#upe').textContent=(data&&data.error)||'تعذر تغيير كلمة المرور';return}
    $('#upe').innerHTML='<span class="ok">تم تغيير كلمة المرور. هتظهر للمستخدم رسالة إنها مؤقتة عند الدخول.</span>';$('#u_pw').value=''};
  const rn=$('#urn');if(rn)rn.onclick=async()=>{const un=$('#u_un').value.trim().toLowerCase();if(!/^[a-z0-9._-]{3,30}$/.test(un)){$('#upe').textContent='اسم المستخدم 3 إلى 30 حرف إنجليزي أو أرقام أو . _ -';return}
    rn.disabled=true;let rr=await sb.functions.invoke('create-user',{body:{action:'rename',user_id:id,username:un}});if(rr.error){await sb.auth.refreshSession();rr=await sb.functions.invoke('create-user',{body:{action:'rename',user_id:id,username:un}})}rn.disabled=false;
    if(rr.error||rr.data?.error){$('#upe').textContent=(rr.data&&rr.data.error)||'تعذر تغيير اسم المستخدم';return}
    $('#upe').innerHTML='<span class="ok">تم تغيير اسم المستخدم</span>';PAGES.usr()};
  const b=$('#us');if(b)b.onclick=async()=>{if(canEdit){const row={role:$('#u_r').value};if(isMaster())row.status=$('#u_s').value;if(canMod)row.modules=readMods('um');const r=await sb.from('profiles').update(row).eq('id',id);if(r.error){$('#ue').textContent='تعذر الحفظ';return}}
    const um=$('#u_mail');if(um){const mv=um.value.trim().toLowerCase();if(mv&&!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(mv)){$('#ue').textContent='الإيميل مش مظبوط';return}
      if(mv){const r2=await sb.from('profile_emails').upsert({user_id:id,email:mv,updated_at:new Date().toISOString()});if(r2.error){$('#ue').textContent='تعذر حفظ الإيميل';return}}}
    closeModal();PAGES.usr()};
}
function userForm(){
  const fl=isSuper()?facs:facs.filter(f=>f.id===me.facility_id);
  const roles=roleChoices();
  const canMod=isMaster();
  openModal(`<h3>إضافة مستخدم</h3>
  <div class="row2"><div class="f"><label>الاسم</label><input id="n_name"></div><div class="f"><label>رقم الموبايل</label><input id="n_ph" dir="ltr"></div></div>
  <div class="f"><label>اسم المستخدم (إنجليزي، بدون مسافات)</label><input id="n_un" dir="ltr" autocomplete="off" placeholder="اسم المستخدم"></div>
  <div class="f"><label>الإيميل الشخصي</label><input id="n_mail" dir="ltr" type="email" autocomplete="off" placeholder="name@gmail.com"><div style="font-size:12px;color:var(--mut);margin-top:4px">عليه هيتبعت رابط استعادة كلمة المرور لو اتنست.</div></div>
  <div class="row2"><div class="f"><label>الدور</label><select id="n_r">${roles.map(r=>`<option value="${r}" ${r==='patient_safety_officer'?'selected':''}>${ROLES[r]}</option>`).join('')}</select></div>
  <div class="f"><label>المنشأة</label><select id="n_f"><option value="">بدون منشأة (المديرية)</option>${fl.map(f=>`<option value="${f.id}">${esc(f.name_ar)}</option>`).join('')}</select></div></div>
  ${canMod?modBox('nm',OFFICER_DEFAULT,'الوحدات المسموح بها'):''}
  <div class="f"><label>كلمة مرور مؤقتة (8 أحرف على الأقل)</label><input id="n_pw" dir="ltr" type="text" autocomplete="off"></div>
  <div class="err" id="ne"></div><div style="display:flex;gap:8px"><button class="btn gold" id="ns">إضافة</button><button class="btn ghost" onclick="closeModal()">إلغاء</button></div>`);
  $('#ns').onclick=async()=>{
    const rv=$('#n_r').value;const hq=['master_admin','super_admin'].includes(rv);
    const body={full_name:$('#n_name').value.trim(),phone:$('#n_ph').value.trim(),username:$('#n_un').value.trim().toLowerCase(),role:rv,facility_id:hq?null:($('#n_f').value||null),password:$('#n_pw').value};
    if(!/^[a-z0-9._-]{3,30}$/.test(body.username)){$('#ne').textContent='اسم المستخدم 3 إلى 30 حرف إنجليزي أو أرقام أو . _ -';return}
    if(!body.full_name||body.password.length<8){$('#ne').textContent='اكمل الاسم وكلمة مرور 8 أحرف';return}
    if(!hq&&!body.facility_id){$('#ne').textContent='اختر المنشأة';return}
    const mail=$('#n_mail').value.trim().toLowerCase();
    const mailOk=/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(mail);
    if(hq&&!mailOk){$('#ne').textContent='اكتب الإيميل الشخصي للمدير';return}
    if(mail&&!mailOk){$('#ne').textContent='الإيميل مش مظبوط';return}
    $('#ns').disabled=true;
    let r1=await sb.functions.invoke('create-user',{body});let data=r1.data,error=r1.error;
    if(error){await sb.auth.refreshSession();r1=await sb.functions.invoke('create-user',{body});data=r1.data;error=r1.error}
    if(!error&&data&&data.id&&canMod){const r2=await sb.from('profiles').update({modules:readMods('nm')}).eq('id',data.id);if(r2.error)console.warn(r2.error)}
    if(!error&&data&&data.id&&mail){const r3=await sb.from('profile_emails').upsert({user_id:data.id,email:mail,updated_at:new Date().toISOString()});if(r3.error)console.warn(r3.error)}
    $('#ns').disabled=false;
    if(error||data?.error){const st=error&&error.context&&error.context.status;$('#ne').textContent=(data&&data.error)||(st===401?'انتهت الجلسة. اعمل خروج ودخول تاني وحاول':st===403?'مش مسموح لك تعمل الحساب ده':'تعذر إنشاء المستخدم');return}
    closeModal();PAGES.usr();
  };
}
window.addEventListener('hashchange',()=>{if(me&&location.hash.slice(1)!==route)go(location.hash.slice(1)||'home')});
/* ٢٤ ديسمبر ٢٠٢٦ (فادي): الجلسة تخرج بعد ١٥ دقيقة من غير نشاط، والباسورد يفضل محفوظ في المتصفح.
   النشاط بيتشارك بين كل تابات البرنامج عبر localStorage (psm_act) عشان تاب في الخلفية
   ميعتبرش نفسه خامل ويطرد المستخدم وهو شغال في تاب تاني. التحذير قبل الخروج بدقيقتين. */
const IDLE_MIN=15, WARN_MIN=2, CAP_H=8760;
let lastAct=Date.now(), idleTimer=null;
function stampSess(){try{if(!sessionStorage.getItem('psmSessStart'))sessionStorage.setItem('psmSessStart',String(Date.now()))}catch(_){}}
function clearSess(){try{sessionStorage.removeItem('psmSessStart')}catch(_){}try{sessionStorage.removeItem('psmTabAuth')}catch(_){}}
const _actBeat=()=>{lastAct=Date.now();try{const t=Date.now();if(t-(+sessionStorage.getItem('psm_act_w')||0)>5000){sessionStorage.setItem('psm_act_w',String(t));localStorage.setItem('psm_act',String(t))}}catch(_){}};
['click','keydown','touchstart','scroll'].forEach(ev=>addEventListener(ev,_actBeat,{passive:true,capture:true}));
/* أي نشاط في أي تاب بيوقّظ التابات التانية (storage event بيوصل لكل التابات ما عدا الكاتب) */
addEventListener('storage',e=>{if(e&&e.key==='psm_act'){lastAct=Date.now();hideIdleWarn()}});
async function sessEnd(t){try{sessionStorage.setItem('psm_out_msg',t)}catch(_){}
  clearSess();try{await sb.auth.signOut({scope:'local'})}catch(_){}
  me=null;hideIdleWarn();show('login');const le=$('#le');if(le)le.textContent=t}
function showIdleWarn(){
  if(document.getElementById('idleWarn'))return;
  const d=document.createElement('div');d.id='idleWarn';
  d.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px';
  d.innerHTML='<div class="panel" style="padding:18px;max-width:420px;text-align:center"><h3 style="margin-bottom:8px">لسه موجود؟</h3><p style="color:var(--mut);font-size:14px;margin-bottom:12px">هيتم تسجيل خروجك بعد <b id="iwc">5:00</b> لعدم الاستخدام</p><button class="btn gold" id="iwb">أنا لسه موجود</button></div>';
  document.body.appendChild(d);
  d.querySelector('#iwb').onclick=()=>{lastAct=Date.now();hideIdleWarn()};
}
function hideIdleWarn(){const d=document.getElementById('idleWarn');if(d)d.remove()}
function startSessWatch(){
  stampSess();lastAct=Date.now();
  if(idleTimer)clearInterval(idleTimer);
  idleTimer=setInterval(()=>{
    if(!me)return;
    const now=Date.now();
    const st=+(sessionStorage.getItem('psmSessStart')||now);
    if(now-st>CAP_H*3600e3){sessEnd('انتهت صلاحية الجلسة (١٢ ساعة). سجّل الدخول من جديد');return}
    /* أثناء توليد تقرير PDF (html2canvas) الصفحة بتتجمّد ومفيش نشاط بيتسجل — منحسبهاش خمول */
    if(window.__PSM_BUSY){lastAct=now;hideIdleWarn();return}
    const idle=now-lastAct;
    if(idle>=IDLE_MIN*60e3){sessEnd('سجلنا خروجك لعدم الاستخدام');return}
    if(idle>=(IDLE_MIN-WARN_MIN)*60e3){
      showIdleWarn();
      const left=Math.max(0,Math.ceil((IDLE_MIN*60e3-idle)/1000));
      const c=document.getElementById('iwc');if(c)c.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
    }else hideIdleWarn();
  },1000);
}
window.__psmSectionsReady=function(){
 try{if(typeof buildNav==='function'&&me)buildNav()}catch(e){}
 try{if(me&&route==='home')go('home')}catch(e){}
};
sb.auth.onAuthStateChange(ev=>{if(ev==='SIGNED_OUT'){clearSess();me=null;if(botLoaded){location.reload();return}show('login')}});
/* شريط «لا يوجد اتصال»: الشاشات اللي بتقرأ من قاعدة البيانات محتاجة نت */
function offlineBar(){
  let b=document.getElementById('psmOffBar');
  if(navigator.onLine){if(b)b.remove();return}
  if(b)return;
  b=document.createElement('div');b.id='psmOffBar';b.setAttribute('dir','rtl');
  b.style.cssText='position:fixed;inset-inline:0;top:0;z-index:9998;background:#8a3b12;color:#fff;font-family:Cairo,sans-serif;font-weight:700;font-size:12.5px;line-height:1.7;padding:8px 12px;text-align:center;box-shadow:0 3px 10px #0003';
  b.textContent='لا يوجد اتصال بالإنترنت — الشاشات التي تعتمد على البيانات تحتاج اتصالاً. مكتبة المعايير تعمل من زر «تشغيل أوفلاين» في شاشة الدخول.';
  document.body.appendChild(b);
}
window.addEventListener('online',offlineBar);window.addEventListener('offline',offlineBar);
try{offlineBar()}catch(e){}
boot();
