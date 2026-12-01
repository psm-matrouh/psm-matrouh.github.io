/* sections.js - quality modules (OVR, NC, CAPA, KPI, risks, audits, policies, training, files). No patient data. */
(function(){
const DRIVE_URL=window.PSM_DRIVE_URL||'https://script.google.com/macros/s/AKfycbyszAWquKRgFtwdHOP_619TK90cS5T9h2uFgPp6_FHcQGmiElSu5cg56o4ppN4xomZQlA/exec'; // Google Apps Script web app URL, set after deployment
const ST={open:'مفتوح',in_progress:'قيد التنفيذ',closed:'مغلق',overdue:'متأخر'};
const SEV={low:'منخفضة',medium:'متوسطة',high:'عالية',critical:'حرجة'};
const S_OPTS=Object.entries(ST).map(([k,v])=>[k,v]);
const MODS={
 incidents:{r:'inc',icon:'⚠️',name:'الحوادث (OVR)',note:'ممنوع كتابة اسم مريض أو رقم ملف أو أي بيانات تعريفية.',
  fields:[['occurred','date','تاريخ الحدوث'],['type','select','النوع',[['fall','سقوط'],['medication','دواء'],['infection','عدوى'],['equipment','جهاز'],['near_miss','حادث وشيك'],['other','أخرى']]],['severity','select','الخطورة',Object.entries(SEV)],['description','area','وصف الحدث (بدون بيانات مريض)'],['action','area','الإجراء الفوري']]},
 nonconformities:{r:'nc',icon:'🧯',name:'عدم المطابقة',fields:[['source','text','المصدر'],['standard','text','كود المعيار (مثال QPI.01)'],['description','area','الوصف'],['root_cause','area','السبب الجذري']]},
 capa:{r:'capa',icon:'🔄',name:'خطط التحسين CAPA',fields:[['linked','text','مرتبطة بـ (حادث / عدم مطابقة)'],['action','area','الإجراء التصحيحي/الوقائي'],['owner','text','المسؤول'],['due','date','تاريخ الاستحقاق']]},
 kpis:{r:'kpi',icon:'📈',name:'مؤشرات KPI',fields:[['unit','text','وحدة القياس'],['target','text','المستهدف'],['period','select','الدورية',[['monthly','شهري'],['quarterly','ربع سنوي']]],['value','text','القيمة الحالية']]},
 risks:{r:'risk',icon:'🛡️',name:'إدارة المخاطر',fields:[['likelihood','select','الاحتمالية (1-5)',[1,2,3,4,5].map(x=>[x,x])],['impact','select','الأثر (1-5)',[1,2,3,4,5].map(x=>[x,x])],['description','area','الوصف'],['mitigation','area','خطة التخفيف'],['owner','text','المسؤول']]},
 audits:{r:'aud',icon:'✅',name:'التقييم الداخلي',fields:[['audit_date','date','تاريخ التقييم'],['scope','text','النطاق (قسم/فصل)'],['findings','area','الملاحظات'],['score','text','النتيجة %']]},
 policies:{r:'pol',icon:'📄',name:'السياسات والإجراءات',fields:[['code','text','الكود'],['version','text','الإصدار'],['review_date','date','تاريخ المراجعة'],['summary','area','ملخص']]},
 committees:{r:'com',icon:'🏥',name:'اللجان الطبية',note:'ممنوع كتابة اسم مريض أو رقم ملف أو أي بيانات تعريفية.',fields:[['committee','select','اللجنة',[['infection','مكافحة العدوى'],['quality','الجودة وسلامة المرضى'],['pharmacy','الدواء والعلاج'],['mortality','الوفيات والمراجعة'],['blood','نقل الدم'],['ethics','أخلاقيات المهنة'],['safety','السلامة والصحة المهنية'],['other','أخرى']]],['meeting_date','date','تاريخ الاجتماع'],['members','area','الأعضاء الحاضرون'],['agenda','area','جدول الأعمال'],['decisions','area','القرارات والتوصيات'],['followup','area','متابعة التنفيذ (المسؤول والموعد)'],['next_meeting','date','موعد الاجتماع القادم']]},
 trainings:{r:'trn',icon:'🎓',name:'التدريب',fields:[['session_date','date','تاريخ الجلسة'],['trainer','text','المدرب'],['attendees','text','عدد الحضور'],['topic','area','الموضوع']]}
};
const CAN_W=()=>me&&me.role!=='viewer';
function inp(f,v){const [k,t,l,o]=f;v=v??'';
 if(t==='select')return `<div class="f"><label>${l}</label><select id="q_${k}">${o.map(x=>`<option value="${esc(x[0])}" ${String(x[0])===String(v)?'selected':''}>${esc(x[1])}</option>`).join('')}</select></div>`;
 if(t==='area')return `<div class="f"><label>${l}</label><textarea id="q_${k}" rows="3" style="width:100%">${esc(v)}</textarea></div>`;
 return `<div class="f"><label>${l}</label><input id="q_${k}" type="${t}" value="${esc(v)}"></div>`}
function facSel(sel){const list=isHQ()?facs:facs.filter(f=>f.id===me.facility_id);return `<div class="f"><label>المنشأة</label><select id="q_fac">${list.map(f=>`<option value="${f.id}" ${f.id===sel?'selected':''}>${esc(f.name_ar)}</option>`).join('')}</select></div>`}
function mk(table,m){
 PAGES[m.r]=async function(){
  await loadFacs();
  const {data,error}=await sb.from(table).select('*').order('created_at',{ascending:false}).limit(300);
  const rows=data||[];
  $('#main').innerHTML=title(m.icon+' '+m.name,CAN_W()?`<button class="btn gold" id="q_new">+ جديد</button>`:'')+(m.note?`<div class="err" style="margin:0 0 10px">${m.note}</div>`:'')+
  `<div class="card" style="overflow:auto"><table class="t"><thead><tr><th>العنوان</th><th>المنشأة</th><th>الحالة</th><th>التاريخ</th></tr></thead><tbody>${error?'<tr><td colspan=4>تعذر التحميل</td></tr>':rows.length?rows.map(r=>`<tr data-id="${r.id}" style="cursor:pointer"><td>${esc(r.title)}</td><td>${esc(facName(r.facility_id))}</td><td>${ST[r.status]||esc(r.status)}</td><td>${new Date(r.created_at).toLocaleDateString('ar-EG')}</td></tr>`).join(''):'<tr><td colspan=4>لا توجد سجلات</td></tr>'}</tbody></table></div>`;
  const edit=r=>{const d=(r&&r.details)||{};
   openModal(`<h3>${r?'تعديل':'جديد'} - ${m.name}</h3>`+facSel(r&&r.facility_id)+`<div class="f"><label>العنوان</label><input id="q_title" value="${esc(r&&r.title)}"></div>`+m.fields.map(f=>inp(f,d[f[0]])).join('')+`<div class="f"><label>الحالة</label><select id="q_status">${S_OPTS.map(x=>`<option value="${x[0]}" ${r&&r.status===x[0]?'selected':''}>${x[1]}</option>`).join('')}</select></div>`+
   `<div class="err" id="q_err"></div><button class="btn gold" id="q_save">حفظ</button> `+(r&&r.id?`<button class="btn sm ghost" id="q_files">الملفات</button>`:''));
   $('#q_save').onclick=async()=>{const t=$('#q_title').value.trim();if(!t){$('#q_err').textContent='اكتب العنوان';return}
    const det={};m.fields.forEach(f=>det[f[0]]=$('#q_'+f[0]).value);
    const row={facility_id:$('#q_fac').value,title:t,status:$('#q_status').value,details:det,updated_at:new Date().toISOString()};
    const res=r?await sb.from(table).update(row).eq('id',r.id):await sb.from(table).insert(row);
    if(res.error){$('#q_err').textContent='تعذر الحفظ (صلاحية)';return}closeModal();PAGES[m.r]()};
   const bf=$('#q_files');if(bf)bf.onclick=()=>filesFor(table,r);
  };
  const nb=$('#q_new');if(nb)nb.onclick=()=>edit(null);
  document.querySelectorAll('#main tr[data-id]').forEach(tr=>tr.onclick=()=>edit(rows.find(x=>x.id===tr.dataset.id)));
 };
}
Object.entries(MODS).forEach(([t,m])=>mk(t,m));

/* ---- files: bytes go to Google Drive when configured, else Supabase Storage (private bucket) ---- */
const MAXB=20*1024*1024;
const BUCKET='qfiles';
let FLIST=[];
async function filesFor(table,rec){
 const {data}=await sb.from('qfiles').select('*').eq('link_table',table).eq('link_id',rec.id).order('created_at',{ascending:false});
 FLIST=data||[];
 openModal(`<h3>ملفات: ${esc(rec.title)}</h3>`+(FLIST.map((f,i)=>`<div style="padding:6px 0;border-bottom:1px solid #edf2fb"><a href="#" data-i="${i}">${esc(f.file_name||f.title)}</a></div>`).join('')||'<p>لا توجد ملفات</p>')+(CAN_W()?`<div class="f"><label>رفع ملف (حتى 20 ميجا، بدون بيانات مرضى)</label><input type="file" id="q_file"></div><div class="err" id="q_ferr"></div><button class="btn gold" id="q_up">رفع</button>`:''));
 const b=$('#q_up');if(b)b.onclick=()=>upload(table,rec);
 document.querySelectorAll('#mb a[data-i]').forEach(a=>a.onclick=async e=>{e.preventDefault();await dl(FLIST[+a.dataset.i])});
}
async function dl(f){
 try{
  if(f.storage_path){
   const {data,error}=await sb.storage.from(BUCKET).createSignedUrl(f.storage_path,300);
   if(error||!data){alert('تعذر فتح الملف');return}
   const a=document.createElement('a');a.href=data.signedUrl;a.download=f.file_name||'file';a.target='_blank';a.rel='noopener';a.click();return;
  }
  if(f.drive_file_id&&DRIVE_URL){
   const {data:{session}}=await sb.auth.getSession();
   const res=await fetch(DRIVE_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({op:'get',token:session.access_token,fid:f.drive_file_id})});
   const j=await res.json();if(!j.ok){alert('تعذر فتح الملف');return}
   const bin=atob(j.data),u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([u8],{type:j.mime}));a.download=j.name;a.click();return;
  }
  alert('تعذر فتح الملف');
 }catch(e){alert('تعذر فتح الملف')}
}
async function putFile(table,rec,f,msg,cat){
 if(!f){msg('اختر ملفاً');return false}
 if(f.size>MAXB){msg('الحد الأقصى 20 ميجا');return false}
 msg('جارٍ الرفع...');
 const mime=f.type||'application/octet-stream';
 const safe=f.name.replace(/[^\w.\-\u0600-\u06FF]+/g,'_').slice(-80);
 const uid=(crypto.randomUUID?crypto.randomUUID():Date.now()+'-'+Math.random().toString(36).slice(2));
 const path=rec.facility_id+'/'+table+'/'+uid+'_'+safe;
 try{
  let ins;
  if(DRIVE_URL){
   const {data:{session}}=await sb.auth.getSession();
   const b64=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]);r.onerror=no;r.readAsDataURL(f)});
   const res=await fetch(DRIVE_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({token:session.access_token,facility_id:rec.facility_id,section:(table==='committee_scores'?'اللجان الطبية':table==='kpi_files'?'مؤشرات سلامة المرضى':(MODS[table]&&MODS[table].name)||table),layout:(table==='committee_scores'||table==='kpi_files')?'section_first':undefined,path:table==='committee_scores'?[rec.month,CNAME[rec.committee]||rec.committee]:table==='kpi_files'?[rec.month]:undefined,name:f.name,mime,data:b64})});
   const j=await res.json();
   if(!j.ok){msg('تعذر الرفع');return false}
   ins=await sb.from('qfiles').insert({facility_id:rec.facility_id,title:f.name,file_name:f.name,mime,size_bytes:f.size,drive_file_id:j.id,drive_url:j.url,link_table:table,link_id:rec.id,category:cat||table});
  }else{
   const up=await sb.storage.from(BUCKET).upload(path,f,{contentType:mime,upsert:false});
   if(up.error){msg('تعذر الرفع: '+(up.error.message||''));return false}
   ins=await sb.from('qfiles').insert({facility_id:rec.facility_id,title:f.name,file_name:f.name,mime,size_bytes:f.size,storage_path:path,link_table:table,link_id:rec.id,category:cat||table});
   if(ins.error){await sb.storage.from(BUCKET).remove([path]);msg('تعذر تسجيل الملف');return false}
  }
  if(ins&&ins.error){msg('تم الرفع لكن تعذر تسجيله');return false}
  msg('تم رفع المحضر');
  return true;
 }catch(e){msg('تعذر الرفع');return false}
}
async function upload(table,rec){
 const f=$('#q_file').files[0],er=$('#q_ferr');
 if(!f){er.textContent='اختر ملفاً';return}
 if(await putFile(table,rec,f,t=>er.textContent=t))filesFor(table,rec);
}
/* ---- committee performance scorecard (monthly, per hospital, history kept) ---- */
const COMMS=[['patient_safety','لجنة سلامة المرضى'],['drug','لجنة مجلس الدواء'],['mortality','لجنة المراضة والوفيات'],['records','لجنة السجلات الطبية'],['infection','لجنة مكافحة العدوى'],['ohs','لجنة السلامة والصحة المهنية'],['pcc','لجنة الرعاية المتمركزة للمريض']];
const CRIT=['مشاركة مدير وقيادات المنشأة باللجنة شهريا','التزام أعضاء اللجنة بحضور الاجتماعات شهريا','متابعة تطبيق معايير متطلبات سلامة المرضى','عقد الاجتماع في الموعد الشهري','وضع أولويات الوحدة التي تطلب التحسين','مناقشة مؤشرات الأداء شهريا','اتخاذ الإجراءات اللازمة ووضع خطة إجراء تصحيحي'];
const CNAME=Object.fromEntries(COMMS);
const csPct=r=>{const s=r&&r.details&&r.details.scores;if(!s||!s.length)return null;return Math.round(s.reduce((a,b)=>a+(+b||0),0)/(CRIT.length*2)*100)};
const csCol=p=>p===null?'#999':p>=80?'#1a8f4c':p>=50?'#c9a100':'#c0392b';
const csBadge=p=>p===null?'<span style="color:#999">لم يُسجل</span>':`<b style="color:${csCol(p)}">${p}%</b>`;
const csAvg=a=>{a=a.filter(x=>x!==null);return a.length?Math.round(a.reduce((x,y)=>x+y,0)/a.length):null};
PAGES.cs=async function(){
 await loadFacs();
 const hq=isHQ();
 const st=PAGES._cs=PAGES._cs||{month:new Date().toISOString().slice(0,7),fac:hq?'all':me.facility_id};
 if(!hq)st.fac=me.facility_id;
 const {data,error}=await sb.from('committee_scores').select('*').limit(5000);
 const all=data||[];
 const byKey={};all.forEach(r=>byKey[r.facility_id+'|'+r.month+'|'+r.committee]=r);
 const visFacs=hq?facs:facs.filter(f=>f.id===me.facility_id);
 const monthRows=all.filter(r=>r.month===st.month);
 let body='';
 if(error)body='<div class="err">تعذر التحميل</div>';
 else if(st.fac==='all'){
  body=`<div class="card" style="overflow:auto"><table class="t"><thead><tr><th>المنشأة</th>${COMMS.map(c=>`<th>${c[1].replace('لجنة ','')}</th>`).join('')}<th>المتوسط</th></tr></thead><tbody>${visFacs.map(f=>{const ps=COMMS.map(c=>csPct(byKey[f.id+'|'+st.month+'|'+c[0]]));return `<tr data-f="${f.id}" style="cursor:pointer"><td>${esc(f.name_ar)}</td>${ps.map(p=>`<td>${csBadge(p)}</td>`).join('')}<td>${csBadge(csAvg(ps))}</td></tr>`}).join('')}</tbody></table></div><p style="color:#667">اضغط على مستشفى لعرض تقييم لجانه وإدخاله.</p>`;
 }else{
  const f=facs.find(x=>x.id===st.fac);
  const ps=COMMS.map(c=>csPct(byKey[st.fac+'|'+st.month+'|'+c[0]]));
  const months=[...new Set(all.filter(r=>r.facility_id===st.fac).map(r=>r.month))].sort().reverse();
  body=`<div class="card" style="margin-bottom:10px"><b>${esc(f?f.name_ar:'')}</b> - متوسط الشهر: ${csBadge(csAvg(ps))}</div>
  <div class="card" style="overflow:auto"><table class="t"><thead><tr><th>اللجنة</th><th>النسبة</th><th>الاجتماع القادم</th><th>التوصيات المنفذة / الإجمالي</th><th></th></tr></thead><tbody>${COMMS.map((c,i)=>{const r=byKey[st.fac+'|'+st.month+'|'+c[0]],d=(r&&r.details)||{};return `<tr><td>${c[1]}</td><td>${csBadge(ps[i])}</td><td>${esc(d.next_meeting||'-')}</td><td>${r?esc((d.implemented??'-')+' / '+(d.total??'-')):'-'}</td><td>${CAN_W()?`<button class="btn sm ghost" data-c="${c[0]}">${r?'تعديل':'إدخال'}</button>`:''}</td></tr>`}).join('')}</tbody></table></div>
  <div class="card" style="margin-top:10px"><b>التطور الشهري</b>${months.length?months.map(m=>{const p=csAvg(COMMS.map(c=>csPct(byKey[st.fac+'|'+m+'|'+c[0]])));return `<div style="display:flex;align-items:center;gap:8px;margin:6px 0"><span style="width:70px">${m}</span><div style="flex:1;background:#edf2fb;border-radius:6px;height:14px"><div style="width:${p||0}%;background:${csCol(p)};height:14px;border-radius:6px"></div></div><span style="width:45px">${csBadge(p)}</span></div>`}).join(''):'<p>لا توجد بيانات بعد</p>'}</div>`;
 }
 $('#main').innerHTML=title('📋 تقييم أداء اللجان','<button class="btn sm ghost" id="cs_exp">تصدير Excel (CSV) للشهر</button>')+
  `<div class="card" style="margin-bottom:10px;display:flex;gap:12px;flex-wrap:wrap;align-items:end"><div class="f" style="margin:0"><label>الشهر</label><input type="month" id="cs_m" value="${st.month}"></div>${hq?`<div class="f" style="margin:0"><label>المنشأة</label><select id="cs_f"><option value="all" ${st.fac==='all'?'selected':''}>كل المنشآت</option>${facs.map(f=>`<option value="${f.id}" ${f.id===st.fac?'selected':''}>${esc(f.name_ar)}</option>`).join('')}</select></div>`:''}</div>`+
  '<div class="err" style="margin:0 0 10px">ممنوع كتابة أي بيانات مرضى. التقييم: 0 غير مطابق، 1 مطابق جزئيا، 2 مطابق. النسبة 80% فأكثر أخضر، 50% إلى أقل من 80% أصفر، أقل من 50% أحمر.</div>'+body;
 $('#cs_m').onchange=e=>{if(e.target.value){st.month=e.target.value;PAGES.cs()}};
 const sf=$('#cs_f');if(sf)sf.onchange=e=>{st.fac=e.target.value;PAGES.cs()};
 document.querySelectorAll('#main tr[data-f]').forEach(tr=>tr.onclick=()=>{st.fac=tr.dataset.f;PAGES.cs()});
 document.querySelectorAll('#main button[data-c]').forEach(b=>b.onclick=()=>edit(b.dataset.c));
 $('#cs_exp').onclick=()=>{
  const q=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
  const head=['المنشأة','الشهر','اللجنة',...CRIT,'المجموع','النسبة %','الاجتماع القادم','التوصيات المنفذة','إجمالي التوصيات','ملاحظات'];
  const lines=[head.map(q).join(',')];
  monthRows.sort((a,b)=>facName(a.facility_id).localeCompare(facName(b.facility_id),'ar')).forEach(r=>{const d=r.details||{},s=d.scores||[];lines.push([facName(r.facility_id),r.month,CNAME[r.committee]||r.committee,...CRIT.map((_,i)=>s[i]??''),s.reduce((a,b)=>a+(+b||0),0),csPct(r)??'',d.next_meeting||'',d.implemented??'',d.total??'',d.notes||''].map(q).join(','))});
  const blob=new Blob(['\ufeff'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='committees-'+st.month+'.csv';a.click();
 };
 st.edit=edit;
 function edit(cid){
  const r=byKey[st.fac+'|'+st.month+'|'+cid],d=(r&&r.details)||{},s=d.scores||[];
  openModal(`<h3>${CNAME[cid]} - ${st.month}</h3>`+CRIT.map((c,i)=>`<div class="f"><label>${c}</label><select id="cs_s${i}"><option value="">-</option>${[0,1,2].map(v=>`<option value="${v}" ${String(s[i])===String(v)?'selected':''}>${v}</option>`).join('')}</select></div>`).join('')+
   `<div class="f"><label>موعد الاجتماع القادم</label><input type="date" id="cs_nm" value="${esc(d.next_meeting||'')}"></div><div class="f"><label>عدد التوصيات المنفذة من اجتماع الشهر السابق</label><input type="number" min="0" id="cs_im" value="${esc(d.implemented??'')}"></div><div class="f"><label>إجمالي توصيات الاجتماع السابق</label><input type="number" min="0" id="cs_tt" value="${esc(d.total??'')}"></div><div class="f"><label>ملاحظات</label><textarea id="cs_nt" rows="3" style="width:100%">${esc(d.notes||'')}</textarea></div><div class="f"><label>محضر الاجتماع (ملف اختياري، حتى 20 ميجا، بدون بيانات مرضى)</label><input type="file" id="cs_file"></div><div class="err" id="cs_err"></div><button class="btn gold" id="cs_save">حفظ</button> `+(r?`<button class="btn sm ghost" id="cs_files">ملفات اللجنة (تنزيل / رفع إضافي)</button>`:''));
  $('#cs_save').onclick=async()=>{
   const sc=CRIT.map((_,i)=>$('#cs_s'+i).value);
   if(sc.some(x=>x==='')){$('#cs_err').textContent='أكمل كل المعايير (0 أو 1 أو 2)';return}
   const im=$('#cs_im').value,tt=$('#cs_tt').value;
   if(im!==''&&tt!==''&&+im>+tt){$('#cs_err').textContent='المنفذ أكبر من الإجمالي';return}
   const det={scores:sc.map(Number),next_meeting:$('#cs_nm').value,implemented:im===''?null:+im,total:tt===''?null:+tt,notes:$('#cs_nt').value};
   const row={facility_id:st.fac,month:st.month,committee:cid,title:CNAME[cid]+' - '+st.month,status:'open',details:det,updated_at:new Date().toISOString()};
   const res=await sb.from('committee_scores').upsert(row,{onConflict:'facility_id,month,committee'}).select().single();
   if(res.error){$('#cs_err').textContent='تعذر الحفظ (صلاحية)';return}
   const fl=$('#cs_file')&&$('#cs_file').files[0];
   if(fl){const ok=await putFile('committee_scores',res.data,fl,t=>{$('#cs_err').textContent=t});if(!ok)return}
   closeModal();await PAGES.cs();if(!r&&!fl&&PAGES._cs.edit)PAGES._cs.edit(cid);
  };
  const bf=$('#cs_files');if(bf)bf.onclick=()=>filesFor('committee_scores',r);
 }
};
/* ---- patient safety KPI scorecard (24 indicators, monthly, per hospital) ---- */
const KPIS=[
['patient_id','تعريف المريض','عدد المرضى الذين تم تعريفهم بطريقة صحيحه طبقا للسياسة','اجمالي عدد المرضى الذين تم فحص تعريفهم طبقا للسياسة',0],
['verbal','الأوامر الشفهية والتليفونية','عدد مرات اعطاء الاوامر الشفهية بطريقة صحيحة طبقا للسياسة','اجمالي عدد مرات الاوامر الشفهية والتلفونية المعطاة',0],
['critical_results','النتائج الحرجة','عدد مرات تبليغ النتائج الحرجة بطريقة صحيحة طبقا للسياسة','اجمالي عدد مرات تبليغ النتائج الحرجة',0],
['handover','التسليم والتسلم','عدد مرات تسليم والتسلم بطريقة صحيحة','اجمالي عدد المرضى الذين تم فحص ملفاتهم',0],
['falls','حماية المرضى الأكثر عرضة للسقوط','عدد المرضى الذين تم بالفعل اتخاذ اجراءات الحماية من التعرض للسقوط','اجمالي عدد المرضى التي يجب اتخاذ لهم اجراءات الحماية من التعرض للسقوط',0],
['pressure_ulcer','نسبة قرح الفراش','عدد المرضى الذين لا يعانون من قرح فراش عند الدخول وحدث لهم قرح فراش بعد الحجر بالمستشفى','اجمالي عدد مرضى الدخول',1],
['vte','حماية المرضى الأكثر عرضة للجلطات الوريدية','عدد الاجراءات التي تم اتخاذها لحماية المرضى المعرضيين للجلطات الوريدية طبقا لادلة العمل الاكلينيكية','اجمالي عدد الاجراءات التي يجب اتخاذها لحماية المرضى المعرضين للجلطات الوريدية طبقا لادلة العمل الاكلينيكية',0],
['critical_alarms','الإنذارات الحرجة','عدد الايام التي تم فيها اختبار الانذارات الحرجة','إجمالي عدد ايام الشهر',0],
['catheters','التوصيل غير السليم للقساطر والأنابيب','عدد المرضى الذين تم بالفعل اتخاذ اجراءات الحماية من التوصيل الغير سليم للقساطر والانابيب','اجمالي عدد المرضى التي يجب اتخاذ اجراءات الحماية من التوصيل الغير سليم للقساطر والانابيب طبقا للسياسة',0],
['rrt','فريق الاستجابة السريعة','عدد مرات التزام الفريق الطبي بسياسة RRT في حالة طلب الفريق','اجمالي عدد الاجراءات التي من الواجب اتخاذها في حالة طلب الفريق',0],
['cpr','الإنعاش القلبي الرئوي','عدد الحالات التي تم استجابه الفريق الطبي طبقا لسياسه انعاش القلبي الرئوي','عدد حالات الانعاش القلب الرئوي',0],
['radiation','نسبة العاملين المعرضين للإشعاع','جميع العاملين المعرضين للإشعاع والمسجلين ضمن البرنامج الاشعاعي','العاملين الذين تم قياس جرعاتهم فعليا خلال فترة زمنية محددة',0],
['marking','وضع العلامة الجراحية','عدد المرضى الذين تم وضع العلامة لهم وفقا للسياسة','اجمالي عدد المرضى الذين تم عمل اجراءات تداخلية لهم',0],
['doc_check','التحقق من الوثائق والمعدات','عدد مرات التحقق من الوثائق والمعدات قبل الاجراء التداخلي','اجمالي عدد الاجراءات التداخلية التي تم مراجعتها',0],
['timeout','الوقت المستقطع','عدد مرات القيام بالوقت المستقطع قبل الاجراء التداخلي وفقا للسياسة','اجمالي عدد الاجراءات التداخلية التي تم مراجعتها  2',0],
['instrument_count','عد الآلات والأدوات','عدد مرات الالتزام بعد الآلات والادوات قبل الاجراء التداخلي وفقا للسياسة','اجمالي عدد الاجراءات التداخلية التي تم مراجعتها  3',0],
['med_rec','التوافق الدوائي','عدد مرات عمل التوافق الدوائي بطريقة  صحيحة','اجمالي عدد الملفات التي تم مراجعتها',0],
['drug_label','تعريف الأدوية','عدد مرات تعريف الادوية بطريقة صحيحة','اجمالي عدد الادوية التي تم مراجعتها',0],
['high_risk_drugs','الأدوية عالية الخطورة والالكتروليتات المركزة','عدد بنود المطابقة (من واقع قائمة التحقق للتخزين و الفصل و التمييز طبقا للسياسة )','اجمالي عدد البنود (من واقع قائمة التحقق)',0],
['lookalike','الأدوية المتشابهة في الشكل أو النطق','عدد بنود المطابقة (من واقع قائمة التحقق للتخزين و الفصل و التمييز طبقا للسياسة )  2','اجمالي عدد البنود (من واقع قائمة التحقق)  2',0],
['hand_hygiene','غسيل الأيدي','عدد مرات غسل الايدي بطريقة صحيحة طبقا للسياسة','اجمالي عدد الفرص المتاحة لغسل الايدي',0],
['fire_safety','سلامة البيئة والمنشآت','عدد المدربين على مكافحة الحريق','اجمالي عدد العاملين بالمستشفى',0],
['devices','معايير الأجهزة الطبية','عدد الاجهزة الطبية التي تم عمل معايرة لها','اجمالي عدد الاجهزة الطبية',0],
['forbidden_abbrev','الاختصارات الممنوعة','عدد مرات استخدام اختصارات  ممنوعة اثناء كتابة الادوية','اجمالي عدد الوصفات التي تم مراجعتها',1],
];
const KNAME=Object.fromEntries(KPIS.map(k=>[k[0],k[1]]));
const kPct=(n,d)=>(n===null||n===undefined||n===''||d===null||d===undefined||d===''||+d===0)?null:Math.round((+n/+d)*1000)/10;
const kCol=p=>p===null?'#999':p>=80?'#1a8f4c':p>=50?'#c9a100':'#c0392b';
const kBadge=p=>p===null?'<span style="color:#999">لم يُسجل</span>':`<b style="color:${kCol(p)}">${p}%</b>`;
PAGES.psikpi=async function(){
 await loadFacs();
 const hq=isHQ();
 const st=PAGES._kpi=PAGES._kpi||{month:new Date().toISOString().slice(0,7),fac:hq?'all':me.facility_id};
 if(!hq)st.fac=me.facility_id;
 const {data,error}=await sb.from('psikpi_values').select('*').limit(20000);
 const all=data||[];
 const key=(f,m,k)=>f+'|'+m+'|'+k;
 const map={};all.forEach(r=>map[key(r.facility_id,r.month,r.kpi)]=r);
 const visFacs=hq?facs:facs.filter(f=>f.id===me.facility_id);
 const monthRows=all.filter(r=>r.month===st.month);
 const avgFor=f=>{const ps=KPIS.map(k=>{const r=map[key(f,st.month,k[0])];return r?kPct(r.num,r.den):null});const v=ps.filter(x=>x!==null);return {avg:v.length?Math.round(v.reduce((a,b)=>a+b,0)/v.length*10)/10:null,n:v.length}};
 let body='';
 if(error)body='<div class="err">تعذر التحميل</div>';
 else if(st.fac==='all'){
  body=`<div class="card" style="overflow:auto"><table class="t"><thead><tr><th>المنشأة</th><th>المؤشرات المسجلة</th><th>المتوسط العام</th><th>أقل مؤشر</th></tr></thead><tbody>${visFacs.map(f=>{const a=avgFor(f.id);const ps=KPIS.map(k=>{const r=map[key(f.id,st.month,k[0])];return r?kPct(r.num,r.den):null}).filter(x=>x!==null);const min=ps.length?Math.min(...ps):null;return `<tr data-f="${f.id}" style="cursor:pointer"><td>${esc(f.name_ar)}</td><td>${a.n} / ${KPIS.length}</td><td>${kBadge(a.avg)}</td><td>${min===null?'-':kBadge(min)}</td></tr>`}).join('')}</tbody></table></div><p style="color:#667">اضغط على مستشفى لإدخال المؤشرات.</p>`;
 }else{
  const f=facs.find(x=>x.id===st.fac);
  const a=avgFor(st.fac);
  const months=[...new Set(all.filter(r=>r.facility_id===st.fac).map(r=>r.month))].sort().reverse();
  const resp=(monthRows.find(r=>r.facility_id===st.fac&&r.responsible)||{}).responsible||'';
  body=`<div class="card" style="margin-bottom:10px"><b>${esc(f?f.name_ar:'')}</b> - المتوسط العام: ${kBadge(a.avg)} (${a.n} من ${KPIS.length} مؤشر)</div>
  <div class="card" style="overflow:auto"><table class="t"><thead><tr><th>المؤشر</th><th>البسط</th><th>المقام</th><th>النسبة</th></tr></thead><tbody>${KPIS.map(k=>{const r=map[key(st.fac,st.month,k[0])];return `<tr><td><div>${k[1]}</div><div style="font-size:11px;color:#667;line-height:1.5">البسط: ${esc(k[2])}<br>المقام: ${esc(k[3])}</div></td><td><input class="kpi_in" data-k="${k[0]}" data-f="num" type="number" min="0" step="any" style="width:90px" title="البسط: ${esc(k[2])}" value="${r&&r.num!==null?r.num:''}"></td><td><input class="kpi_in" data-k="${k[0]}" data-f="den" type="number" min="0" step="any" style="width:90px" title="المقام: ${esc(k[3])}" value="${r&&r.den!==null?r.den:''}"></td><td id="kp_${k[0]}">${kBadge(r?kPct(r.num,r.den):null)}</td></tr>`}).join('')}</tbody></table></div>
  <div class="card" style="margin-top:10px"><div class="f"><label>مسؤول المؤشرات بالمنشأة</label><input id="kp_resp" value="${esc(resp)}"></div><div class="f"><label>المؤشرات الشهرية معتمدة (ملف)</label><input type="file" id="kp_f1"></div><div class="f"><label>استمارة التطبيق اليومية (ملف)</label><input type="file" id="kp_f2"></div><div class="err" id="kp_err"></div><button class="btn gold" id="kp_save">حفظ المؤشرات</button> <span id="kp_ok" style="color:#1a8f4c"></span></div>
  <div class="card" style="margin-top:10px"><b>التطور الشهري</b>${months.length?months.map(m=>{const ps=KPIS.map(k=>{const r=map[key(st.fac,m,k[0])];return r?kPct(r.num,r.den):null}).filter(x=>x!==null);const p=ps.length?Math.round(ps.reduce((x,y)=>x+y,0)/ps.length*10)/10:null;return `<div style="display:flex;align-items:center;gap:8px;margin:6px 0"><span style="width:70px">${m}</span><div style="flex:1;background:#edf2fb;border-radius:6px;height:14px"><div style="width:${p||0}%;background:${kCol(p)};height:14px;border-radius:6px"></div></div><span style="width:60px">${kBadge(p)}</span></div>`}).join(''):'<p>لا توجد بيانات بعد</p>'}</div>`;
 }
 $('#main').innerHTML=title('📊 مؤشرات سلامة المرضى','<button class="btn sm ghost" id="kp_exp">تصدير Excel (CSV) للشهر</button>')+
  `<div class="card" style="margin-bottom:10px;display:flex;gap:12px;flex-wrap:wrap;align-items:end"><div class="f" style="margin:0"><label>الشهر</label><input type="month" id="kp_m" value="${st.month}"></div>${hq?`<div class="f" style="margin:0"><label>المنشأة</label><select id="kp_f"><option value="all" ${st.fac==='all'?'selected':''}>كل المنشآت</option>${facs.map(f=>`<option value="${f.id}" ${f.id===st.fac?'selected':''}>${esc(f.name_ar)}</option>`).join('')}</select></div>`:''}</div>`+
  '<div class="err" style="margin:0 0 10px">ممنوع كتابة أي بيانات مرضى. النسبة = البسط ÷ المقام. اللون: 80% فأكثر أخضر، 50% إلى أقل من 80% أصفر، أقل من 50% أحمر.</div>'+body;
 $('#kp_m').onchange=e=>{if(e.target.value){st.month=e.target.value;PAGES.psikpi()}};
 const sf=$('#kp_f');if(sf)sf.onchange=e=>{st.fac=e.target.value;PAGES.psikpi()};
 document.querySelectorAll('#main tr[data-f]').forEach(tr=>tr.onclick=()=>{st.fac=tr.dataset.f;PAGES.psikpi()});
 document.querySelectorAll('#main .kpi_in').forEach(i=>i.oninput=()=>{const k=i.dataset.k;const n=document.querySelector(`.kpi_in[data-k="${k}"][data-f="num"]`).value;const d=document.querySelector(`.kpi_in[data-k="${k}"][data-f="den"]`).value;const el=document.getElementById('kp_'+k);if(el)el.innerHTML=kBadge(kPct(n,d))});
 const sb2=$('#kp_save');
 if(sb2)sb2.onclick=async()=>{
  const er=$('#kp_err');er.textContent='جارٍ الحفظ...';
  const resp=$('#kp_resp').value.trim();
  const rows=KPIS.map(k=>{const n=document.querySelector(`.kpi_in[data-k="${k[0]}"][data-f="num"]`).value;const d=document.querySelector(`.kpi_in[data-k="${k[0]}"][data-f="den"]`).value;return {facility_id:st.fac,month:st.month,kpi:k[0],num:n===''?null:+n,den:d===''?null:+d,responsible:resp,updated_at:new Date().toISOString()}}).filter(r=>r.num!==null||r.den!==null);
  if(!rows.length){er.textContent='أدخل رقم واحد على الأقل';return}
  const res=await sb.from('psikpi_values').upsert(rows,{onConflict:'facility_id,month,kpi'});
  if(res.error){er.textContent='تعذر الحفظ (صلاحية)';return}
  er.textContent='';
  const f1=$('#kp_f1').files[0],f2=$('#kp_f2').files[0];
  const rec={facility_id:st.fac,month:st.month,id:st.fac};
  if(f1){const ok=await putFile('kpi_files',rec,f1,t=>{er.textContent='المؤشرات المعتمدة: '+t},st.month);if(!ok)return}
  if(f2){const ok=await putFile('kpi_files',rec,f2,t=>{er.textContent='استمارة التطبيق: '+t},st.month);if(!ok)return}
  $('#kp_ok').textContent='تم الحفظ'+(f1||f2?' ورفع الملفات':'');
  await PAGES.psikpi();
 };
 $('#kp_exp').onclick=()=>{
  const q=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
  const head=['المنشأة','الشهر','المؤشر','البسط','المقام','النسبة %'];
  const lines=[head.map(q).join(',')];
  monthRows.sort((a,b)=>facName(a.facility_id).localeCompare(facName(b.facility_id),'ar')||KPIS.findIndex(k=>k[0]===a.kpi)-KPIS.findIndex(k=>k[0]===b.kpi)).forEach(r=>{lines.push([facName(r.facility_id),r.month,KNAME[r.kpi]||r.kpi,r.num??'',r.den??'',kPct(r.num,r.den)??''].map(q).join(','))});
  const blob=new Blob(['\ufeff'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='kpi-'+st.month+'.csv';a.click();
 };
};
/* ---- nav ---- */
const ins=[['kpi','📈','مؤشرات KPI'],['inc','⚠️','الحوادث (OVR)'],['nc','🧯','عدم المطابقة'],['capa','🔄','خطط التحسين CAPA'],['risk','🛡️','إدارة المخاطر'],['aud','✅','التقييم الداخلي'],['pol','📄','السياسات'],['trn','🎓','التدريب'],['com','🏥','اللجان الطبية'],['cs','📋','تقييم أداء اللجان'],['psikpi','📊','مؤشرات سلامة المرضى']];
const at=NAV.findIndex(n=>n[0]==='audit');
ins.forEach((n,i)=>NAV.splice((at<0?NAV.length:at)+i,0,[n[0],n[1],n[2],()=>true]));
if(typeof me!=='undefined'&&me)buildNav();
})();
