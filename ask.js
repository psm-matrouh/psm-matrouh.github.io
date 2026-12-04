/* اسأل مع جهار — lazy panel. Loaded ONLY when the user opens the panel from the
   GAHAR library side button. Nothing here runs on initial page load. */
(function(){
if(window.__askPanelLoaded)return; window.__askPanelLoaded=true;

/* ---------- Arabic normalization + retrieval (from tested harness) ---------- */
const normAr=s=>String(s||'')
 .replace(/[ً-ْٰـ]/g,'')
 .replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه')
 .replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[^؀-ۿa-zA-Z0-9.\s]/g,' ')
 .replace(/\s+/g,' ').trim().toLowerCase();
const STOP=new Set(('في من علي الي الى عن مع ام او ثم ما ماذا هي هو ايه ايهما ده دي ديه اللي التي الذي كيف لماذا متي اين هل يجب لازم اريد عايز محتاج ايهما انا احنا بناء علي بخصوص حول داخل خارج كل بعض غير ذو ذات بين كان يكون تكون اجراءات متطلبات معايير معيار خطوات قواعد سياسات اساس اهم'.split(' ')).map(normAr));
const MANUAL='1840dcea-feab-4acd-b0d9-a3a76b7229a4'; /* دليل معايير المستشفيات 2025 */
let IDX=null;
async function loadIdx(st){
 if(IDX)return IDX.length;
 st('بيجهز مكتبة جهار…');
 const ch=await sb.from('gahar_chapters').select('id,code,name_ar').eq('manual_id',MANUAL);
 const chs=ch.data||[]; const cmap={}; chs.forEach(c=>cmap[c.id]=c);
 let all=[];
 for(let i=0;i<chs.length;i+=20){
  const r=await sb.from('gahar_standards').select('id,chapter_id,code,text_ar,intent_ar').in('chapter_id',chs.slice(i,i+20).map(c=>c.id));
  all=all.concat(r.data||[]);
 }
 const EL=[];
 for(let i=0;i<all.length;i+=60){
  const er=await sb.from('gahar_measurable_elements').select('standard_id,code,text_ar').in('standard_id',all.slice(i,i+60).map(s=>s.id));
  (er.data||[]).forEach(e=>EL.push(e));
 }
 const byStd={}; EL.forEach(e=>{(byStd[e.standard_id]=byStd[e.standard_id]||[]).push(e)});
 all.forEach(s=>{s._els=byStd[s.id]||[];s._n=normAr((s.code||'')+' '+(cmap[s.chapter_id]?(cmap[s.chapter_id].name_ar||''):'')+' '+(s.text_ar||'')+' '+(s.intent_ar||'')+' '+s._els.map(e=>e.text_ar).join(' '));});
 IDX=all; return all.length;
}
function retrieve(q,k){
 const nq=normAr(q);
 const toks=nq.split(' ').filter(t=>t.length>=2&&!STOP.has(t));
 const codeM=nq.match(/\b[a-z]{2,4}\s?\.?\s?\d{1,2}\b/g)||[];
 const normc=x=>String(x||'').toLowerCase().replace(/[\s.]/g,'');
 return IDX.map(s=>{
  let sc=0;
  for(const t of toks){if(s._n.includes(t))sc+=t.length>=5?3:2;}
  for(const c of codeM){if(normc(s.code)===normc(c))sc+=50;}
  if(nq.length>10&&s._n.includes(nq))sc+=10;
  return{s,sc};
 }).filter(x=>x.sc>0).sort((a,b)=>b.sc-a.sc).slice(0,k||10)
 .map(x=>{
  const mels=(x.s._els||[]).filter(e=>{const ne=normAr(e.text_ar);return toks.some(t=>ne.includes(t))}).slice(0,4);
  const elTxt=mels.length?'\nعناصر القياس:\n'+mels.map(e=>'- '+e.text_ar).join('\n'):'';
  return{code:x.s.code,text:(String(x.s.text_ar||'')+'\nالقصد: '+String(x.s.intent_ar||'')+elTxt).slice(0,1400)};
 });
}

/* ---------- UI ---------- */
const css=`
#askFab{position:fixed;bottom:88px;inset-inline-start:14px;z-index:70;background:linear-gradient(180deg,#1b4fa3,#0f3270);color:#fff;border:0;border-radius:999px;padding:12px 18px;font:700 14px Tahoma;box-shadow:0 6px 18px #0f327055;cursor:pointer}
#askFab:hover{filter:brightness(1.1)}
#askOv{position:fixed;inset:0;background:#0b1f4a88;z-index:75;display:flex;align-items:flex-end;justify-content:center}
#askSheet{background:#f4f7fd;width:100%;max-width:760px;max-height:92vh;border-radius:18px 18px 0 0;display:flex;flex-direction:column;font-family:Tahoma;direction:rtl;box-shadow:0 -8px 30px #0004}
#askSheet .hd{background:linear-gradient(90deg,#0f3270,#1b4fa3);color:#fff;padding:12px 16px;border-radius:18px 18px 0 0;display:flex;align-items:center;justify-content:space-between}
#askSheet .hd b{font-size:16px}
#askSheet .bd{padding:14px 16px;overflow:auto}
#askQ{width:100%;min-height:74px;border:2px solid #d5e0f2;border-radius:12px;padding:10px;font:14px Tahoma;resize:vertical;box-sizing:border-box}
#askFile{display:none}
.askRow{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}
.askBtn{background:linear-gradient(180deg,#d9a521,#b8891a);color:#16294d;border:0;border-radius:10px;padding:10px 18px;font:800 14px Tahoma;cursor:pointer}
.askBtn2{background:#fff;color:#0f3270;border:2px solid #0f3270;border-radius:10px;padding:8px 14px;font:700 13px Tahoma;cursor:pointer}
#askFileLbl{display:inline-flex;align-items:center;gap:6px}
#askFileName{font-size:12px;color:#556;align-self:center}
#askAns{margin-top:14px;display:none}
.askCard{background:#fff;border:1px solid #dfe8f7;border-radius:12px;padding:14px;line-height:1.9;font-size:14.5px;white-space:pre-wrap}
.askBadge{display:inline-block;font-size:12px;font-weight:700;border-radius:999px;padding:3px 10px;margin-bottom:8px}
.askBadge.books{background:#e7f6ec;color:#1e7b3c}
.askBadge.net{background:#fff4d6;color:#8a6414}
.askBadge.none{background:#fde8e8;color:#b03a3a}
.askLinks{font-size:12.5px;margin-top:10px;border-top:1px dashed #ccd6ea;padding-top:8px}
.askLinks a{color:#1b4fa3;word-break:break-all}
#askStat{font-size:13px;color:#667;margin-top:10px}
`;
const st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);

let fab=document.getElementById('askFab');
if(!fab){fab=document.createElement('button');fab.id='askFab';document.body.appendChild(fab);}
fab.textContent='📚 اسأل مع جهار';

let ov=null;
function openPanel(){
 if(ov){ov.style.display='flex';return;}
 ov=document.createElement('div'); ov.id='askOv';
 ov.innerHTML=`<div id="askSheet">
  <div class="hd"><b>📚 اسأل مع جهار</b><button type="button" class="askBtn2" id="askClose" style="border-color:#fff;color:#fff;background:transparent">✕</button></div>
  <div class="bd">
   <textarea id="askQ" placeholder="اكتب سؤالك عن معايير جهار هنا… مثال: ما هو المعيار IMT.06؟"></textarea>
   <div class="askRow">
    <button type="button" class="askBtn" id="askGo">اسأل</button>
    <label class="askBtn2" id="askFileLbl">📎 صورة / PDF للسؤال<input type="file" id="askFile" accept="image/*,application/pdf"></label>
    <span id="askFileName"></span>
   </div>
   <div id="askStat"></div>
   <div id="askAns">
    <div id="askBadge"></div>
    <div class="askCard" id="askText"></div>
    <div class="askLinks" id="askLinks" style="display:none"></div>
    <div class="askRow">
     <button type="button" class="askBtn2" id="askPdf">⬇ تحميل PDF</button>
     <button type="button" class="askBtn2" id="askPng">⬇ تحميل صورة</button>
    </div>
   </div>
  </div>
 </div>`;
 document.body.appendChild(ov);
 ov.addEventListener('click',e=>{if(e.target===ov)ov.style.display='none'});
 ov.querySelector('#askClose').onclick=()=>ov.style.display='none';
 ov.querySelector('#askGo').onclick=ask;
 ov.querySelector('#askFile').onchange=e=>{
  const f=e.target.files[0];
  ov.querySelector('#askFileName').textContent=f?f.name:'';
  window.__askFile=null;
  if(!f)return;
  if(f.size>4*1024*1024){ov.querySelector('#askStat').textContent='الملف كبير — الحد 4 ميجا';e.target.value='';return;}
  const rd=new FileReader();
  rd.onload=()=>{window.__askFile={b64:String(rd.result).split(',')[1],mime:f.type||( /\.pdf$/i.test(f.name)?'application/pdf':'image/jpeg')};ov.querySelector('#askStat').textContent='الملف اتجهز ✅';};
  rd.readAsDataURL(f);
 };
 ov.querySelector('#askPdf').onclick=exportPdf;
 ov.querySelector('#askPng').onclick=exportPng;
}
fab.onclick=openPanel;
window.__askOpen=openPanel;

const stat=t=>{if(ov)ov.querySelector('#askStat').textContent=t};
const ASK_URL='https://script.google.com/macros/s/AKfycbyvL3XAqWdLwaBfKJbCjlBo4wbNRIcjnD_CrujhDC8gAZgWZ4oqjBmUJMH57gGCGbU2GQ/exec';

async function ask(){
 const q=ov.querySelector('#askQ').value.trim();
 const file=window.__askFile||null;
 if(!q&&!file){stat('اكتب سؤال أو ارفع ملف الأول');return;}
 const ans=ov.querySelector('#askAns'); ans.style.display='none';
 try{
  await loadIdx(stat);
  stat('بدور في الكتب…');
   GAHAR library side button. Nothing here runs on initial page load. */
(function(){
if(window.__askPanelLoaded)return; window.__askPanelLoaded=true;

/* ---------- Arabic normalization + retrieval (from tested harness) ---------- */
const normAr=s=>String(s||'')
 .replace(/[ً-ْٰـ]/g,'')
 .replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه')
 .replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[^؀-ۿa-zA-Z0-9.\s]/g,' ')
 .replace(/\s+/g,' ').trim().toLowerCase();
const STOP=new Set(('في من علي الي الى عن مع ام او ثم ما ماذا هي هو ايه ايهما ده دي ديه اللي التي الذي كيف لماذا متي اين هل يجب لازم اريد عايز محتاج ايهما انا احنا بناء علي بخصوص حول داخل خارج كل بعض غير ذو ذات بين كان يكون تكون اجراءات متطلبات معايير معيار خطوات قواعد سياسات اساس اهم'.split(' ')).map(normAr));
const MANUAL='1840dcea-feab-4acd-b0d9-a3a76b7229a4'; /* دليل معايير المستشفيات 2025 */
let IDX=null;
async function loadIdx(st){
 if(IDX)return IDX.length;
 st('بيجهز مكتبة جهار…');
 const ch=await sb.from('gahar_chapters').select('id,code,name_ar').eq('manual_id',MANUAL);
 const chs=ch.data||[]; const cmap={}; chs.forEach(c=>cmap[c.id]=c);
 let all=[];
 for(let i=0;i<chs.length;i+=20){
  const r=await sb.from('gahar_standards').select('id,chapter_id,code,text_ar,intent_ar').in('chapter_id',chs.slice(i,i+20).map(c=>c.id));
  all=all.concat(r.data||[]);
 }
 const EL=[];
 for(let i=0;i<all.length;i+=60){
  const er=await sb.from('gahar_measurable_elements').select('standard_id,code,text_ar').in('standard_id',all.slice(i,i+60).map(s=>s.id));
  (er.data||[]).forEach(e=>EL.push(e));
 }
 const byStd={}; EL.forEach(e=>{(byStd[e.standard_id]=byStd[e.standard_id]||[]).push(e)});
 all.forEach(s=>{s._els=byStd[s.id]||[];s._n=normAr((s.code||'')+' '+(cmap[s.chapter_id]?(cmap[s.chapter_id].name_ar||''):'')+' '+(s.text_ar||'')+' '+(s.intent_ar||'')+' '+s._els.map(e=>e.text_ar).join(' '));});
 IDX=all; return all.length;
}
function retrieve(q,k){
 const nq=normAr(q);
 const toks=nq.split(' ').filter(t=>t.length>=2&&!STOP.has(t));
 const codeM=nq.match(/\b[a-z]{2,4}\s?\.?\s?\d{1,2}\b/g)||[];
 const normc=x=>String(x||'').toLowerCase().replace(/[\s.]/g,'');
 return IDX.map(s=>{
  let sc=0;
  for(const t of toks){if(s._n.includes(t))sc+=t.length>=5?3:2;}
  for(const c of codeM){if(normc(s.code)===normc(c))sc+=50;}
  if(nq.length>10&&s._n.includes(nq))sc+=10;
  return{s,sc};
 }).filter(x=>x.sc>0).sort((a,b)=>b.sc-a.sc).slice(0,k||10)
 .map(x=>{
  const mels=(x.s._els||[]).filter(e=>{const ne=normAr(e.text_ar);return toks.some(t=>ne.includes(t))}).slice(0,4);
  const elTxt=mels.length?'\nعناصر القياس:\n'+mels.map(e=>'- '+e.text_ar).join('\n'):'';
  return{code:x.s.code,text:(String(x.s.text_ar||'')+'\nالقصد: '+String(x.s.intent_ar||'')+elTxt).slice(0,1400)};
 });
}

/* ---------- UI ---------- */
const css=`
#askFab{position:fixed;bottom:88px;inset-inline-start:14px;z-index:70;background:linear-gradient(180deg,#1b4fa3,#0f3270);color:#fff;border:0;border-radius:999px;padding:12px 18px;font:700 14px Tahoma;box-shadow:0 6px 18px #0f327055;cursor:pointer}
#askFab:hover{filter:brightness(1.1)}
#askOv{position:fixed;inset:0;background:#0b1f4a88;z-index:75;display:flex;align-items:flex-end;justify-content:center}
#askSheet{background:#f4f7fd;width:100%;max-width:760px;max-height:92vh;border-radius:18px 18px 0 0;display:flex;flex-direction:column;font-family:Tahoma;direction:rtl;box-shadow:0 -8px 30px #0004}
#askSheet .hd{background:linear-gradient(90deg,#0f3270,#1b4fa3);color:#fff;padding:12px 16px;border-radius:18px 18px 0 0;display:flex;align-items:center;justify-content:space-between}
#askSheet .hd b{font-size:16px}
#askSheet .bd{padding:14px 16px;overflow:auto}
#askQ{width:100%;min-height:74px;border:2px solid #d5e0f2;border-radius:12px;padding:10px;font:14px Tahoma;resize:vertical;box-sizing:border-box}
#askFile{display:none}
.askRow{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}
.askBtn{background:linear-gradient(180deg,#d9a521,#b8891a);color:#16294d;border:0;border-radius:10px;padding:10px 18px;font:800 14px Tahoma;cursor:pointer}
.askBtn2{background:#fff;color:#0f3270;border:2px solid #0f3270;border-radius:10px;padding:8px 14px;font:700 13px Tahoma;cursor:pointer}
#askFileLbl{display:inline-flex;align-items:center;gap:6px}
#askFileName{font-size:12px;color:#556;align-self:center}
#askAns{margin-top:14px;display:none}
.askCard{background:#fff;border:1px solid #dfe8f7;border-radius:12px;padding:14px;line-height:1.9;font-size:14.5px;white-space:pre-wrap}
.askBadge{display:inline-block;font-size:12px;font-weight:700;border-radius:999px;padding:3px 10px;margin-bottom:8px}
.askBadge.books{background:#e7f6ec;color:#1e7b3c}
.askBadge.net{background:#fff4d6;color:#8a6414}
.askBadge.none{background:#fde8e8;color:#b03a3a}
.askLinks{font-size:12.5px;margin-top:10px;border-top:1px dashed #ccd6ea;padding-top:8px}
.askLinks a{color:#1b4fa3;word-break:break-all}
#askStat{font-size:13px;color:#667;margin-top:10px}
`;
const st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);

let fab=document.getElementById('askFab');
if(!fab){fab=document.createElement('button');fab.id='askFab';document.body.appendChild(fab);}
fab.textContent='📚 اسأل مع جهار';

let ov=null;
function openPanel(){
 if(ov){ov.style.display='flex';return;}
 ov=document.createElement('div'); ov.id='askOv';
 ov.innerHTML=`<div id="askSheet">
  <div class="hd"><b>📚 اسأل مع جهار</b><button type="button" class="askBtn2" id="askClose" style="border-color:#fff;color:#fff;background:transparent">✕</button></div>
  <div class="bd">
   <textarea id="askQ" placeholder="اكتب سؤالك عن معايير جهار هنا… مثال: ما هو المعيار IMT.06؟"></textarea>
   <div class="askRow">
    <button type="button" class="askBtn" id="askGo">اسأل</button>
    <label class="askBtn2" id="askFileLbl">📎 صورة / PDF للسؤال<input type="file" id="askFile" accept="image/*,application/pdf"></label>
    <span id="askFileName"></span>
   </div>
   <div id="askStat"></div>
   <div id="askAns">
    <div id="askBadge"></div>
    <div class="askCard" id="askText"></div>
    <div class="askLinks" id="askLinks" style="display:none"></div>
    <div class="askRow">
     <button type="button" class="askBtn2" id="askPdf">⬇ تحميل PDF</button>
     <button type="button" class="askBtn2" id="askPng">⬇ تحميل صورة</button>
    </div>
   </div>
  </div>
 </div>`;
 document.body.appendChild(ov);
 ov.addEventListener('click',e=>{if(e.target===ov)ov.style.display='none'});
 ov.querySelector('#askClose').onclick=()=>ov.style.display='none';
 ov.querySelector('#askGo').onclick=ask;
 ov.querySelector('#askFile').onchange=e=>{
  const f=e.target.files[0];
  ov.querySelector('#askFileName').textContent=f?f.name:'';
  window.__askFile=null;
  if(!f)return;
  if(f.size>4*1024*1024){ov.querySelector('#askStat').textContent='الملف كبير — الحد 4 ميجا';e.target.value='';return;}
  const rd=new FileReader();
  rd.onload=()=>{window.__askFile={b64:String(rd.result).split(',')[1],mime:f.type||( /\.pdf$/i.test(f.name)?'application/pdf':'image/jpeg')};ov.querySelector('#askStat').textContent='الملف اتجهز ✅';};
  rd.readAsDataURL(f);
 };
 ov.querySelector('#askPdf').onclick=exportPdf;
 ov.querySelector('#askPng').onclick=exportPng;
}
fab.onclick=openPanel;
window.__askOpen=openPanel;

const stat=t=>{if(ov)ov.querySelector('#askStat').textContent=t};
const ASK_URL='https://script.google.com/macros/s/AKfycbyvL3XAqWdLwaBfKJbCjlBo4wbNRIcjnD_CrujhDC8gAZgWZ4oqjBmUJMH57gGCGbU2GQ/exec';

async function ask(){
 const q=ov.querySelector('#askQ').value.trim();
 const file=window.__askFile||null;
 if(!q&&!file){stat('اكتب سؤال أو ارفع ملف الأول');return;}
 const ans=ov.querySelector('#askAns'); ans.style.display='none';
 try{
  await loadIdx(stat);
  stat('بدور في الكتب…');
  const ctx=q?retrieve(q):[];
  stat('بسأل جهار…');
  const tok=(JSON.parse(sessionStorage.getItem('sb-xqmkrqonnjvspljbupbs-auth-token'))||{}).access_token;
  const r=await fetch(ASK_URL,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({action:'ask',token:tok,q,ctx,file})});
  const j=await r.json();
  stat('');
  if(!j.ok){stat(j.e==='auth'?'سجل دخول تاني من فضلك':'حصلت مشكلة — جرب تاني');return;}
  const badge=ov.querySelector('#askBadge'),txt=ov.querySelector('#askText'),links=ov.querySelector('#askLinks');
  txt.textContent=j.answer||'';
  links.style.display='none'; links.innerHTML='';
  if(j.source==='books'){badge.className='askBadge books';badge.textContent='من كتب جهار 📚';}
  else if(j.source==='internet'){
   badge.className='askBadge net';badge.textContent='من الإنترنت 🌐';
   if(j.links&&j.links.length){links.style.display='block';links.innerHTML='<b>المصادر:</b><br>'+j.links.map((l,i)=>`${i+1}. <a href="${l.url}" target="_blank" rel="noopener">${l.title||l.url}</a>`).join('<br>');}
  }else{
   badge.className='askBadge none';badge.textContent='ملقتش إجابة';
   txt.textContent='للأسف ملقيتش إجابة كافية لا في الكتب ولا على الإنترنت دلوقتي. لو الحصة الشهرية خلصت، جرّب الشهر الجاي 🙏';
  }
  ans.style.display='block';
 }catch(e){stat('حصلت مشكلة في الاتصال — جرب تاني');}
}

/* ---------- exports ---------- */
function exportPdf(){
 const w=window.open('','_blank');
 const badge=ov.querySelector('#askBadge').textContent;
 const body=ov.querySelector('#askText').textContent;
 const links=ov.querySelector('#askLinks').innerHTML;
 w.document.write(`<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>اسأل مع جهار</title>
 <style>body{font-family:Tahoma;margin:24px;color:#16294d;line-height:2}h1{font-size:17px;color:#0f3270;border-bottom:3px solid #d9a521;padding-bottom:8px}.b{font-size:12px;color:#667;margin-bottom:10px}.a{white-space:pre-wrap;font-size:14px}.l{font-size:12px;margin-top:14px;border-top:1px dashed #bbb;padding-top:8px}</style></head>
 <body><h1>📚 اسأل مع جهار — إدارة سلامة المرضى بمطروح</h1><div class="b">${badge} — ${new Date().toLocaleString('ar-EG')}</div><div class="a"></div>${links?'<div class="l">'+links+'</div>':''}</body></html>`);
 w.document.close();
 w.document.querySelector('.a').textContent=body;
 w.focus(); w.print();
}
function exportPng(){
 const body=ov.querySelector('#askText').textContent;
 const badge=ov.querySelector('#askBadge').textContent;
 const W=900,pad=36,lineH=30;
 const cv=document.createElement('canvas');
 const meas=cv.getContext('2d'); meas.font='16px Tahoma';
 const words=body.split(/\s+/); const lines=[]; let cur='';
 for(const wd of words){const t=cur?cur+' '+wd:wd; if(meas.measureText(t).width>W-2*pad){lines.push(cur);cur=wd;}else cur=t;}
 if(cur)lines.push(cur);
 const H=pad+50+30+lines.length*lineH+pad+40;
 cv.width=W; cv.height=H;
 const c=cv.getContext('2d');
 c.fillStyle='#fff'; c.fillRect(0,0,W,H);
 c.fillStyle='#0f3270'; c.fillRect(0,0,W,64);
 c.fillStyle='#d9a521'; c.fillRect(0,64,W,5);
 c.fillStyle='#fff'; c.font='bold 20px Tahoma'; c.direction='rtl'; c.textAlign='right';
 c.fillText('📚 اسأل مع جهار — إدارة سلامة المرضى بمطروح',W-pad,40);
 c.fillStyle='#667'; c.font='13px Tahoma';
 c.fillText(badge+' — '+new Date().toLocaleString('ar-EG'),W-pad,100);
 c.fillStyle='#16294d'; c.font='16px Tahoma';
 lines.forEach((l,i)=>c.fillText(l,W-pad,100+30+(i+1)*lineH));
 c.fillStyle='#99a'; c.font='11px Tahoma'; c.textAlign='left';
 c.fillText('psm-matrouh.github.io',pad,H-14);
 cv.toBlob(b=>{
  const a=document.createElement('a');
  a.href=URL.createObjectURL(b); a.download='ask-gahar.png'; a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),4000);
 });
}
})();
