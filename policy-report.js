/* policy-report.js - builds the A4 policy review report (approved template) from review data.
   Pure function: renderReport(data) -> full HTML document string. No network, no model calls.
   Score math is done HERE, not by the model: the model only grades each measurable element 0/1/2/null(NA).
   data = {hospital, policy, version, date(ISO), standardsLabel, test:boolean,
           standards:[{code, title, required, found, gap, action, priority:'high'|'med'|'low', owner, due_days,
                       elements:[{code, text, score:0|1|2|null, note}]}]}                                  */
(function(g){
var AR='٠١٢٣٤٥٦٧٨٩';
function n(x){return String(x).replace(/[0-9]/g,function(d){return AR[+d]})}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var MONTHS=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
function dstr(d){return n(d.getDate())+' '+MONTHS[d.getMonth()]+' '+n(d.getFullYear())}
function addDays(d,k){var x=new Date(d.getTime());x.setDate(x.getDate()+k);return x}
function cls(p){return p>=80?'g':p>=50?'y':'r'}
var CL={g:{t:'مطابق',c:'lo',col:'#2e8b57'},y:{t:'مطابق جزئياً',c:'md',col:'#e0a526'},r:{t:'غير مطابق',c:'hi',col:'#c8453b'}};
var PR={high:{t:'عالية',c:'hi',days:30,col:'#c8453b'},med:{t:'متوسطة',c:'md',days:60,col:'#e0a526'},low:{t:'منخفضة',c:'lo',days:90,col:'#2e8b57'}};

function compute(data){
 var out={stds:[],sum:0,app:0,s2:0,s1:0,s0:0,na:0,gc:0,gy:0,gr:0,gna:0};
 (data.standards||[]).forEach(function(s){
  var sum=0,app=0;
  (s.elements||[]).forEach(function(e){
   if(e.score===null||e.score===undefined||e.score===''){out.na++;return}
   var v=+e.score;if(!(v>=0&&v<=2))return;
   app++;sum+=v;if(v===2)out.s2++;else if(v===1)out.s1++;else out.s0++;
  });
  var pct=app?Math.round(sum/(app*2)*100):null;
  var k=pct===null?null:cls(pct);
  if(k==='g')out.gc++;else if(k==='y')out.gy++;else if(k==='r')out.gr++;else out.gna++;
  out.sum+=sum;out.app+=app;
  out.stds.push({s:s,sum:sum,app:app,pct:pct,k:k});
 });
 out.pct=out.app?Math.round(out.sum/(out.app*2)*100):0;
 return out;
}

function renderReport(data){
 var C=compute(data);
 var rd=data.date?new Date(data.date):new Date();
 var tot=C.stds.length;
 var css='@page{size:A4;margin:14mm 12mm 20mm 12mm;@bottom-left{content:"صفحة " counter(page) " من " counter(pages);font:9px Tahoma;color:#566}@bottom-right{content:"تقرير آلي للمراجعة الداخلية، ولا يغني عن قرار لجنة الجودة";font:9px Tahoma;color:#566}}'+
 '*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}'+
 'html,body{margin:0;background:#fff}body{font-family:"Noto Naskh Arabic","Noto Sans Arabic",Tahoma,sans-serif;color:#1c2a39;font-size:12px}'+
 '.hd{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid #14506b;padding-bottom:12px;gap:12px}'+
 '.hd h1{margin:0 0 4px;font-size:21px;color:#14506b}.hd .sub{font-size:10px;color:#566}'+
 '.meta{border:1px solid #c5d2db;border-radius:6px;font-size:11px;width:320px;flex:none}.meta div{display:flex;padding:4px 8px;border-bottom:1px solid #e3eaef}.meta div:last-child{border:0}.meta b{width:95px;flex:none;color:#14506b;font-weight:600}'+
 '.sum{display:flex;gap:14px;margin:14px 0;break-inside:avoid}'+
 '.ring{width:225px;flex:none;border:1px solid #c5d2db;border-radius:8px;padding:10px;text-align:center;background:#f5f9fb}'+
 '.donut{width:112px;height:112px;border-radius:50%;margin:6px auto;display:flex;align-items:center;justify-content:center}'+
 '.donut span{width:80px;height:80px;border-radius:50%;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:25px;font-weight:700;color:#14506b;line-height:1.2}.donut small{font-size:8.5px;font-weight:400;color:#566}'+
 '.cnt{flex:1;display:flex;flex-direction:column;gap:8px}.gt{font-size:12px;font-weight:700;color:#14506b;margin-bottom:4px}.gt span{font-weight:400;color:#566;font-size:11px}.row3,.row4{display:flex;gap:6px}'+
 '.e{flex:1;border:1px solid #c5d2db;border-radius:6px;padding:6px 3px;text-align:center;font-size:10.5px;line-height:1.5}.e b{font-size:17px}.e.g{border-top:3px solid #2e8b57}.e.y{border-top:3px solid #e0a526}.e.r{border-top:3px solid #c8453b}.e.n0{border-top:3px solid #8a99a6}'+
 '.c{flex:1;border-radius:8px;padding:8px 6px;text-align:center;border:1px solid #c5d2db}.c .n{font-size:28px;font-weight:700;line-height:1.3}.c .l{font-size:13px;font-weight:600}.c .o{font-size:10.5px;color:#566;margin-top:4px}'+
 '.g{border-top:4px solid #2e8b57}.g .n{color:#2e8b57}.y{border-top:4px solid #e0a526}.y .n{color:#b9831a}.r{border-top:4px solid #c8453b}.r .n{color:#c8453b}'+
 'h2{font-size:14px;color:#14506b;margin:14px 0 6px;border-right:4px solid #14506b;padding-right:7px;break-after:avoid}'+
 'table{width:100%;border-collapse:collapse;font-size:10.5px;line-height:1.6}thead{display:table-header-group}th{background:#14506b;color:#fff;padding:5px 3px;font-weight:600;border:1px solid #14506b}td{border:1px solid #c5d2db;padding:5px 4px;vertical-align:top}tr{break-inside:avoid}tr:nth-child(even) td{background:#f7fafc}'+
 '.tag{white-space:nowrap;display:inline-block;padding:0 6px;border-radius:9px;color:#fff;font-weight:600;font-size:10px}.hi{background:#c8453b}.md{background:#e0a526}.lo{background:#2e8b57}.na{background:#8a99a6}'+
 '.plan{display:flex;gap:8px;break-inside:avoid}.pl{flex:1;border:1px solid #c5d2db;border-radius:6px;padding:8px 10px;font-size:11px;line-height:1.7}.pl h3{margin:0 0 3px;font-size:12px}.pl ul{margin:0;padding-right:14px}'+
 '.note{font-size:10px;color:#778;margin-top:6px}.sig{display:flex;gap:30px;margin-top:26px;break-inside:avoid}.sig div{width:170px;text-align:center;font-size:10px;color:#566}.sig i{display:block;border-bottom:1px solid #333;height:30px;margin-bottom:4px}'+
 '.test{background:#fdeaea;border:2px solid #c8453b;color:#a42222;font-weight:700;text-align:center;padding:6px;margin-bottom:10px;border-radius:6px}'+
 'bdi{unicode-bidi:isolate}';
 var MM={};(data.standards||[]).forEach(function(s){if(s.manual)MM[s.manual]=1});var MIX=Object.keys(MM).length>1;
 function mn(s){return MIX&&s.manual?'<br><span style="font-size:9px;color:#6b7280;font-weight:400">'+esc(s.manual)+'</span>':''}
 var h='<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>تقرير مراجعة السياسة</title><style>'+css+'</style></head><body>';
 if(data.test)h+='<div class="test">نموذج تجريبي ببيانات وهمية - ليس تقريراً حقيقياً</div>';
 h+='<div class="hd"><div><h1>تقرير مراجعة السياسة مقابل معايير <bdi>GAHAR ٢٠٢٥</bdi></h1><div class="sub">مقارنة تلقائية بين نص السياسة والمعايير ذات الصلة، مع خطة تصحيحية مقترحة</div></div>'+
  '<div class="meta"><div><b>اسم المستشفى</b><span>'+esc(data.hospital||'—')+'</span></div><div><b>اسم السياسة</b><span>'+esc(data.policy||'—')+'</span></div><div><b>الإصدار</b><span>'+esc(data.version?n(data.version):'—')+'</span></div><div><b>تاريخ المراجعة</b><span>'+dstr(rd)+'</span></div><div><b>المعايير المستخدمة</b><span>'+esc(data.standardsLabel||'')+'</span></div></div></div>';
 var deg=Math.round(C.pct*3.6);
 h+='<div class="sum"><div class="ring"><b style="color:#14506b;font-size:12px">نسبة التطابق الكلية</b><div class="donut" style="background:conic-gradient('+CL[cls(C.pct)].col+' 0 '+C.pct+'%,#dfe6ec '+C.pct+'% 100%)"><span><bdi>'+n(C.pct)+'٪</bdi><small>تطابق</small></span></div>'+
  '<div style="font-size:10px;color:#334;line-height:1.5;background:#fff;border:1px dashed #9fb4c2;border-radius:5px;padding:3px 4px">مجموع درجات العناصر ÷ (العناصر المطبقة × ٢)<br><span style="color:#667">'+n(C.sum)+' ÷ '+n(C.app*2)+(C.na?' (بعد استبعاد '+n(C.na)+' عناصر غير منطبقة)':'')+'</span></div></div>'+
  '<div class="cnt"><div><div class="gt">على مستوى المعايير <span>('+n(tot)+' معياراً)</span></div><div class="row3">'+
  '<div class="c g"><div class="n">'+n(C.gc)+'</div><div class="l">مطابق</div><div class="o">٨٠٪ فأكثر</div></div>'+
  '<div class="c y"><div class="n">'+n(C.gy)+'</div><div class="l">مطابق جزئياً</div><div class="o">٥٠٪ حتى أقل من ٨٠٪</div></div>'+
  '<div class="c r"><div class="n">'+n(C.gr)+'</div><div class="l">غير مطابق</div><div class="o">أقل من ٥٠٪</div></div></div></div>'+
  '<div><div class="gt">على مستوى العناصر <span>('+n(C.app+C.na)+' عنصراً)</span></div><div class="row4">'+
  '<div class="e g"><b>'+n(C.s2)+'</b> درجة ٢<br>مطابق</div><div class="e y"><b>'+n(C.s1)+'</b> درجة ١<br>مطابق جزئياً</div><div class="e r"><b>'+n(C.s0)+'</b> درجة ٠<br>غير مطابق</div><div class="e n0"><b>'+n(C.na)+'</b> NA<br>غير منطبق</div></div></div></div></div>';
 h+='<h2>نتائج المقارنة التفصيلية</h2><table><thead><tr><th style="width:70px">كود المعيار</th><th>المطلوب في المعيار</th><th>ما ورد في السياسة</th><th>الفرق</th><th>الإجراء التصحيحي المقترح</th><th style="width:44px">الأولوية</th><th style="width:56px">المسؤول</th><th style="width:52px">الموعد</th></tr></thead><tbody>';
 C.stds.forEach(function(r){
  var s=r.s,p=PR[s.priority]||PR.med;
  var tag=s.skipped?'<span class="tag na">لم تتم المراجعة</span>':r.k?'<span class="tag '+CL[r.k].c+'">'+(r.k==='y'?'جزئي':CL[r.k].t)+' <bdi>'+n(r.pct)+'٪</bdi></span>':'<span class="tag na">غير منطبق</span>';
  var due=(r.k==='g'||!r.k)?'—':dstr(addDays(rd,s.due_days||p.days));
  var pri=(r.k==='g'||!r.k)?'<span class="tag lo">منخفضة</span>':'<span class="tag '+p.c+'">'+p.t+'</span>';
  h+='<tr><td><b><bdi>'+esc(s.code)+'</bdi></b>'+mn(s)+'<br>'+tag+'</td><td>'+esc(s.required||s.title||'')+'</td><td>'+esc(s.found||'')+'</td><td>'+esc(s.gap||'')+'</td><td>'+esc(s.action||'')+'</td><td>'+pri+'</td><td>'+esc(s.owner||'')+'</td><td><span style="white-space:nowrap">'+due+'</span></td></tr>';
 });
 h+='</tbody></table><div class="note">نسبة كل معيار = مجموع درجات عناصره ÷ (العناصر المطبقة × ٢). المعيار الذي كل عناصره غير منطبقة لا يدخل في النسبة.</div>';
 // plan
 var G={high:[],med:[],low:[]};
 C.stds.forEach(function(r){if(!r.k||r.k==='g'||!r.s.action)return;var pk=PR[r.s.priority]?r.s.priority:'med';G[pk].push('<bdi>'+esc(r.s.code)+'</bdi> '+esc(r.s.action))});
 h+='<h2>الخطة التصحيحية حسب الأولوية</h2><div class="plan">';
 ['high','med','low'].forEach(function(k){
  var p=PR[k],L=G[k];
  h+='<div class="pl" style="border-top:4px solid '+p.col+'"><h3>أولوية '+p.t+' ('+n(L.length)+' إجراءات)</h3>'+(L.length?'<ul>'+L.slice(0,8).map(function(x){return '<li>'+x+'</li>'}).join('')+'</ul>'+(L.length>8?'<div style="color:#667">و '+n(L.length-8)+' إجراءات أخرى في الجدول</div>':''):'<div style="color:#667">لا توجد إجراءات</div>')+'<b>المدة: خلال '+n(p.days)+' يوماً</b></div>';
 });
 h+='</div>';
 // element appendix
 h+='<h2>درجات العناصر القابلة للقياس</h2><table><thead><tr><th style="width:80px">الكود</th><th>العنصر</th><th style="width:48px">الدرجة</th><th style="width:34%">ملاحظة</th></tr></thead><tbody>';
 C.stds.forEach(function(r){(r.s.elements||[]).forEach(function(e){
  var sc=(e.score===null||e.score===undefined||e.score==='')?'NA':String(e.score);
  var t=sc==='2'?'lo':sc==='1'?'md':sc==='0'?'hi':'na';
  h+='<tr><td><bdi>'+esc(e.code||r.s.code)+'</bdi>'+mn(r.s)+'</td><td>'+esc(e.text||'')+'</td><td style="text-align:center"><span class="tag '+t+'">'+(sc==='NA'?'NA':n(sc))+'</span></td><td>'+esc(e.note||'')+'</td></tr>';
 })});
 h+='</tbody></table><div class="sig"><div><i></i>إعداد: مسؤول سلامة المرضى</div><div><i></i>اعتماد: رئيس لجنة الجودة</div></div></body></html>';
 return h;
}
g.PSM_renderReport=renderReport;g.PSM_computeReport=compute;
})(typeof window!=='undefined'?window:globalThis);
