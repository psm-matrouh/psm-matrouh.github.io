/* استبيان توعية المرضى — تاب جوه قسم «إشراك المرضى» (pe)
   إضافي بالكامل: بيلف على PAGES.pe وبيحط كارت فوق، من غير أي تعديل في التابات الموجودة.
   البيانات من جدول مستقل: pe_survey_submissions (قراءة للماستر/السوبر بس). */
(function(){
"use strict";
var Q=[
 ["ما هو المقصود بسلامة المرضى؟",["سلامة المرضى هي الحد من الضرر الذي يمكن تجنبه المرتبط بالرعاية","سرعة تقديم الخدمة","نظافة المستشفى","لا أعرف"]],
 ["ممارسات سلامة المرضى تشمل من؟",["المريض فقط","المريض و ذويه","المريض و مقدمي الرعاية الصحية","المريض وذويه ومقدمي الرعاية الصحية وجميع العاملين بالمنشأة الصحية"]],
 ["هل سمعت أو عرفت عن حملة 365 يوم سلامة من قبل؟",["نعم","لا","غير متأكد"]],
 ["من المسؤؤل عن سلامة المريض؟",["الفريق الطبي فقط","المريض وأسرته فقط","مسؤولية مشتركة بين الفريق الطبي والمريض وأسرته","لا أعرف"]],
 ["هل تعرف كيف يمكن لك أو لأسرتك المساعدة في منع الأخطاء أثناء الرعاية الصحية؟",["نعم","لا","إلى حد ما"]]
];
var MN=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
var ST={month:null,view:"inbox",rows:null,busy:false};

function $(s){return document.querySelector(s)}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function isHQ(){try{return (typeof isMaster==="function"&&isMaster())||(typeof isSuper==="function"&&isSuper())||(typeof isHQfn==="function"&&isHQfn())}catch(e){return false}}
function isAdmin(){
  try{
    if(typeof me==="undefined"||!me)return false;
    return me.role==="master_admin"||me.role==="super_admin";
  }catch(e){return false}
}
function curMonth(){var d=new Date();var m=d.getMonth()+1;return d.getFullYear()+"-"+(m<10?"0":"")+m}
function mLabel(m){var p=String(m||"").split("-");var i=parseInt(p[1],10);return ((MN[i-1]||p[1]||"")+" "+(p[0]||"")).trim()}
function pct(c,n){if(!n)return 0;return Math.round(c*1000/n)/10}
function fmt(x){var s=String(x);if(s.indexOf(".")>=0)s=s.replace(/\.0$/,"");return s+"٪"}
function typeLbl(t){return t==="unit"?"وحدة صحية":"مستشفى"}
function badge(t){return '<span class="tb '+(t==="unit"?"u":"h")+'">'+typeLbl(t)+'</span>'}
function num(v){var n=parseFloat(v);return isNaN(n)?0:n}
function when(ts){
  if(!ts)return "—";
  try{
    var d=new Date(ts),now=new Date(),diff=(now-d)/3600000;
    var t=("0"+d.getHours()).slice(-2)+":"+("0"+d.getMinutes()).slice(-2);
    var ap=d.getHours()<12?"ص":"م";
    var h=d.getHours()%12;h=h||12;t=h+":"+("0"+d.getMinutes()).slice(-2)+" "+ap;
    if(d.toDateString()===now.toDateString())return "اليوم "+t;
    var y=new Date(now);y.setDate(y.getDate()-1);
    if(d.toDateString()===y.toDateString())return "أمس "+t;
    return d.getDate()+" "+MN[d.getMonth()]+" "+t;
  }catch(e){return "—"}
}
function counts(row){
  var c=row&&row.counts;if(!Array.isArray(c))return Q.map(function(){return []});
  return Q.map(function(q,i){return Array.isArray(c[i])?c[i]:[]});
}
function qSum(row,qi){var c=counts(row)[qi]||[];var s=0;c.forEach(function(v){s+=num(v)});return s}
function tot(row){return num(row.respondents)||0}

async function load(force){
  if(ST.rows&&!force)return ST.rows;
  var r=await sb.from("pe_survey_submissions").select("*").eq("month",ST.month).order("submitted_at",{ascending:false});
  if(r.error)throw new Error(r.error.message||"تعذر تحميل الاستمارات");
  ST.rows=r.data||[];
  return ST.rows;
}

function segbar(){
  var v=ST.view;
  function b(k,t){return '<button type="button" class="btn sm '+(v===k?"":"ghost")+'" data-pesv="'+k+'" style="min-height:40px">'+t+'</button>'}
  return '<div class="card" id="pesv_card" style="margin-bottom:10px">'+
   '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">'+
    '<b style="color:#0f3270;font-size:14px">استبيان توعية المرضى</b>'+
    '<span style="font-size:12px;color:#6b7a99">أعداد من الجهات، والنسب بتتحسب لوحدها</span>'+
    '<span style="flex:1"></span>'+
    '<select id="pesv_m" class="fsel" style="min-height:40px;border:1px solid #cdd8e8;border-radius:10px;padding:6px 10px;font:inherit">'+monthOpts()+'</select>'+
   '</div>'+
   '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">'+
    b("inbox","الاستمارات المستلمة")+b("report","التقرير")+b("compare","المقارنة")+
    '<span style="flex:1"></span>'+
    '<button type="button" class="btn sm ghost" id="pesv_xls" style="min-height:40px">⤓ Excel</button>'+
    '<button type="button" class="btn sm ghost" id="pesv_pdf" style="min-height:40px">⤓ PDF</button>'+
   '</div>'+
   '<div id="pesv_body" style="margin-top:12px"></div>'+
  '</div>';
}
function monthOpts(){
  var out=[],d=new Date();
  for(var i=0;i<6;i++){
    var y=d.getFullYear(),m=d.getMonth()-i;
    while(m<0){m+=12;y--}
    var v=y+"-"+(m<10?"0":"")+(m+1);
    out.push('<option value="'+v+'"'+(v===ST.month?" selected":"")+'>'+MN[m]+" "+y+'</option>');
  }
  return out.join("");
}

function viewInbox(rows){
  if(!rows.length)return '<div style="padding:14px 4px;color:#6b7a99;font-size:13px">مفيش استمارات وصلت عن شهر '+mLabel(ST.month)+' لحد دلوقتي.</div>';
  var tn=0,tt=0;
  rows.forEach(function(r){tn+=tot(r);tt+=num(r.target)});
  var k='<div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px">'+
   kpi("استمارات مستلمة",rows.length,"")+
   kpi("إجمالي المستجيبين",tn,"")+
   kpi("إجمالي المستهدف",tt,"")+
   kpi("نسبة الاستجابة",tt?fmt(pct(tn,tt)):"—","")+'</div>';
  var body=rows.map(function(r){
    var rr=num(r.target)?pct(tot(r),num(r.target)):0;
    return '<tr><td style="font-weight:700">'+esc(r.entity_name)+" "+badge(r.entity_type)+'</td>'+
     '<td>'+esc(mLabel(r.month))+'</td><td style="text-align:center">'+num(r.target)+'</td>'+
     '<td style="text-align:center;font-weight:700">'+tot(r)+'</td>'+
     '<td style="text-align:center">'+fmt(rr)+'</td>'+
     '<td style="color:#5b6b8c;font-size:12px">'+esc(when(r.submitted_at))+'</td></tr>';
  }).join("");
  return k+'<div style="overflow:auto"><table class="itable" style="width:100%"><thead><tr>'+
   '<th>الجهة والنوع</th><th>الشهر</th><th>المستهدف</th><th>المستجيبون</th><th>نسبة الاستجابة</th><th>وقت الإرسال</th>'+
   '</tr></thead><tbody>'+body+'</tbody></table></div>';
}
function kpi(l,v,sub){
  return '<div style="flex:1 1 150px;background:#f7faff;border:1px solid #e4e9f5;border-radius:12px;padding:10px 12px">'+
   '<div style="font-size:11.5px;color:#6b7a99;font-weight:700">'+l+'</div>'+
   '<div style="font-size:19px;font-weight:800;color:#0f3270;margin-top:3px">'+v+' <small style="font-size:11px;color:#8a99ad">'+sub+'</small></div></div>';
}
function matrix(rows){
  var g="",o="";
  Q.forEach(function(q,i){
    g+='<th colspan="'+q[1].length+'" style="background:#1b4fa3;color:#fff;font-size:11px">س'+(i+1)+'</th>';
    q[1].forEach(function(op){o+='<th style="font-size:10px;background:#eef4ff;color:#0f3270">'+esc(op)+'</th>'});
  });
  var body="";
  var totC=Q.map(function(q,i){return q[1].map(function(){return 0})});
  var totN=0;
  rows.forEach(function(r,i){
    var n=tot(r);totN+=n;
    var c=counts(r);
    var r1="",r2="";
    Q.forEach(function(q,qi){
      q[1].forEach(function(op,oi){
        var v=num((c[qi]||[])[oi]);
        totC[qi][oi]+=v;
        r1+='<td style="text-align:center;font-size:11.5px">'+v+'</td>';
        r2+='<td style="text-align:center;font-size:10.5px;color:#1b4fa3">'+fmt(pct(v,n))+'</td>';
      });
    });
    var bg=i%2?"#fbfdff":"#ffffff";
    body+='<tr style="background:'+bg+'"><td rowspan="2" style="font-weight:700;font-size:12px;background:#f4f8ff">'+esc(r.entity_name)+" "+badge(r.entity_type)+'</td>'+
      '<td rowspan="2" style="text-align:center;font-size:11.5px">'+num(r.target)+'</td>'+
      '<td rowspan="2" style="text-align:center;font-weight:700;font-size:11.5px">'+n+'</td>'+r1+'</tr>'+
      '<tr style="background:'+bg+'">'+r2+'</tr>';
  });
  var t1="",t2="";
  Q.forEach(function(q,qi){q[1].forEach(function(op,oi){
    t1+='<td style="text-align:center;font-weight:700;font-size:11.5px">'+totC[qi][oi]+'</td>';
    t2+='<td style="text-align:center;font-size:10.5px;color:#0f3270">'+fmt(pct(totC[qi][oi],totN))+'</td>';
  })});
  body+='<tr style="background:#0f3270;color:#fff"><td rowspan="2" style="font-weight:800">إجمالي مطروح</td>'+
   '<td rowspan="2" style="text-align:center">'+rows.reduce(function(a,r){return a+num(r.target)},0)+'</td>'+
   '<td rowspan="2" style="text-align:center;font-weight:800">'+totN+'</td>'+t1+'</tr><tr style="background:#1b4fa3;color:#fff">'+t2+'</tr>';
  return '<div style="overflow:auto"><table style="width:100%;border-collapse:collapse" border="1"><thead><tr>'+
   '<th rowspan="2" style="font-size:11px;background:#0f3270;color:#fff">الجهة والنوع</th>'+
   '<th rowspan="2" style="font-size:11px;background:#0f3270;color:#fff">المستهدف</th>'+
   '<th rowspan="2" style="font-size:11px;background:#0f3270;color:#fff">المستجيبون</th>'+g+'</tr><tr>'+o+'</tr></thead>'+
   '<tbody>'+body+'</tbody></table></div>';
}
function viewReport(rows){
  if(!rows.length)return '<div style="padding:14px 4px;color:#6b7a99;font-size:13px">مفيش بيانات عن شهر '+mLabel(ST.month)+'.</div>';
  return '<div style="font-size:12px;color:#6b7a99;margin-bottom:8px">نفس شكل استمارة الوزارة: صف أعداد وتحته صف نسب لكل جهة، والأعمدة بنفس ترتيب الأسئلة.</div>'+matrix(rows);
}
function viewCompare(rows){
  if(!rows.length)return '<div style="padding:14px 4px;color:#6b7a99;font-size:13px">مفيش بيانات عن شهر '+mLabel(ST.month)+'.</div>';
  var data=rows.map(function(r){
    var n=tot(r),c=counts(r);
    return {name:r.entity_name,type:r.entity_type,n:n,rr:num(r.target)?pct(n,num(r.target)):0,
      q1:pct(num((c[0]||[])[0]),n),q3:pct(num((c[2]||[])[0]),n),q4:pct(num((c[3]||[])[2]),n)};
  }).sort(function(a,b){return b.q1-a.q1});
  function bar(v){return '<div style="display:flex;align-items:center;gap:6px"><div style="flex:1;height:8px;background:#eef2f8;border-radius:6px;overflow:hidden"><div style="width:'+Math.max(v,2)+'%;height:100%;background:'+(v>=80?"#1f9d63":v>=50?"#d9a521":"#d64545")+'"></div></div><b style="font-size:11px;color:#0f3270;width:42px;text-align:left">'+fmt(v)+'</b></div>'}
  var body=data.map(function(d){
    return '<tr><td style="font-weight:700">'+esc(d.name)+" "+badge(d.type)+'</td><td style="text-align:center">'+d.n+'</td>'+
     '<td>'+bar(d.rr)+'</td><td>'+bar(d.q1)+'</td><td>'+bar(d.q3)+'</td><td>'+bar(d.q4)+'</td></tr>';
  }).join("");
  return '<div style="overflow:auto"><table class="cmp" style="width:100%"><thead><tr><th>الجهة والنوع</th><th>المستجيبون</th>'+
   '<th>نسبة الاستجابة</th><th>الفهم الصحيح لسلامة المرضى<br><small>(س١ – الخيار الأول)</small></th>'+
   '<th>سمعوا عن حملة 365<br><small>(س٣ – نعم)</small></th><th>مسؤولية مشتركة<br><small>(س٤ – الخيار الثالث)</small></th>'+
   '</tr></thead><tbody>'+body+'</tbody></table></div>';
}
function draw(){
  var box=$("#pesv_body");if(!box)return;
  var rows=ST.rows||[];
  if(ST.busy){box.innerHTML='<div style="padding:12px 4px;color:#6b7a99;font-size:13px">جارٍ التحميل…</div>';return}
  if(ST.view==="report")box.innerHTML=viewReport(rows);
  else if(ST.view==="compare")box.innerHTML=viewCompare(rows);
  else box.innerHTML=viewInbox(rows);
}

/* ---- تصدير Excel ---- */
function tableForExport(rows){
  var head=["الجهة","النوع","المستهدف","المستجيبون"];
  Q.forEach(function(q,i){q[1].forEach(function(op){head.push("س"+(i+1)+" - "+op)})});
  var out=[head];
  rows.forEach(function(r){
    var line=[r.entity_name,typeLbl(r.entity_type),num(r.target),tot(r)];
    var c=counts(r);
    Q.forEach(function(q,qi){q[1].forEach(function(op,oi){line.push(num((c[qi]||[])[oi]))})});
    out.push(line);
  });
  return out;
}
async function exportXls(rows){
  var X=window.PSM_XLSX;
  if(!X||!X.XB||!X.dlXlsx){alert("تصدير Excel مش متاح دلوقتي. جرّب تحديث الصفحة.");return}
  var rowsA=tableForExport(rows);
  var o=Object.assign(await X.tbx("k","استبيان توعية المرضى - "+mLabel(ST.month),"all"),
    {pretty:true,headerH:44,sheetName:"الاستبيان",header:rowsA[0],rows:rowsA.slice(1),colW:16});
  X.dlXlsx(X.XB.build(o),"pe-survey-"+ST.month+".xlsx");
}
/* ---- تصدير PDF (طباعة جاهزة) ---- */
function exportPdf(rows){
  var w=window.open("","_blank");
  if(!w){alert("المتصفح منع فتح نافذة الطباعة. اسمح بالنوافذ المنبثقة وجرّب تاني.");return}
  var g="",o="";
  Q.forEach(function(q,i){
    g+='<th colspan="'+q[1].length+'">س'+(i+1)+'</th>';
    q[1].forEach(function(op){o+="<th>"+esc(op)+"</th>"});
  });
  var body="";
  var totC=Q.map(function(q){return q[1].map(function(){return 0})});
  var totN=0;
  rows.forEach(function(r){
    var n=tot(r);totN+=n;var c=counts(r),a="",b2="";
    Q.forEach(function(q,qi){q[1].forEach(function(op,oi){
      var v=num((c[qi]||[])[oi]);totC[qi][oi]+=v;
      a+="<td>"+v+"</td>";b2+="<td class='pc'>"+fmt(pct(v,n))+"</td>";
    })});
    body+="<tr><td rowspan='2' class='ent'>"+esc(r.entity_name)+"<br><span class='tg'>"+typeLbl(r.entity_type)+"</span></td><td rowspan='2'>"+num(r.target)+"</td><td rowspan='2'>"+n+"</td>"+a+"</tr><tr>"+b2+"</tr>";
  });
  var t1="",t2="";
  Q.forEach(function(q,qi){q[1].forEach(function(op,oi){
    t1+="<td>"+totC[qi][oi]+"</td>";t2+="<td class='pc'>"+fmt(pct(totC[qi][oi],totN))+"</td>";
  })});
  body+="<tr class='tot'><td rowspan='2' class='ent'>إجمالي مطروح</td><td rowspan='2'>"+rows.reduce(function(a,r){return a+num(r.target)},0)+"</td><td rowspan='2'>"+totN+"</td>"+t1+"</tr><tr class='tot2'>"+t2+"</tr>";
  var html='<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>استبيان توعية المرضى - '+mLabel(ST.month)+'</title>'+
   '<style>@page{size:A4 landscape;margin:8mm}'+
   'body{font-family:Tahoma,Arial,sans-serif;margin:0;color:#12233d}'+
   '.hd{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #d9a521;padding-bottom:6px;margin-bottom:8px}'+
   '.hd img{height:42px}.hd h1{font-size:15px;margin:0;text-align:center;flex:1}.hd .r{font-size:10px;color:#6b7a99;text-align:left}'+
   'table{width:100%;border-collapse:collapse;font-size:8px}'+
   'th,td{border:1px solid #b9c7de;padding:2px;text-align:center}'+
   'th{background:#1b4fa3;color:#fff;font-size:7.5px}'+
   '.ent{background:#f4f8ff;text-align:right;font-weight:700;width:120px}'+
   '.tg{font-size:7px;color:#1b4fa3}'+
   '.pc{color:#1b4fa3;font-size:7.5px}.tot td{background:#0f3270;color:#fff;font-weight:700}.tot2 td{background:#1b4fa3;color:#fff;font-size:7.5px}'+
   '.sg{display:flex;gap:20px;margin-top:22px;font-size:10px}'+
   '.sg div{flex:1;text-align:center}.sg .l{border-top:1px solid #9aa8c2;margin-bottom:4px;height:22px}'+
   '</style></head><body>'+
   '<div class="hd"><img src="logo.webp" alt=""><h1>استبيان توعية المرضى — حملة «365 يوم سلامة»<br><span style="font-size:10px;font-weight:400">إدارة سلامة المرضى – مديرية الشئون الصحية بمطروح · '+mLabel(ST.month)+'</span></h1><div class="r">عدد الجهات: '+rows.length+'<br>المستجيبون: '+totN+'</div></div>'+
   '<table><thead><tr><th rowspan="2">الجهة (زي ما كتبتها)</th><th rowspan="2">إجمالي<br>المستهدف</th><th rowspan="2">عدد<br>المستجيبين</th>'+g+'</tr><tr>'+o+'</tr></thead><tbody>'+body+'</tbody></table>'+
   '<div class="sg"><div><div class="l"></div>مسئول الاستبيان</div><div><div class="l"></div>مدير إدارة سلامة المرضى</div><div><div class="l"></div>مدير مديرية الشئون الصحية بمطروح</div></div>'+
   '</body></html>';
  w.document.write(html);w.document.close();
  setTimeout(function(){try{w.focus();w.print()}catch(e){}},700);
}

function wire(){
  var card=$("#pesv_card");if(!card)return;
  var sel=$("#pesv_m");
  if(sel)sel.onchange=function(){ST.month=sel.value;ST.rows=null;ST.busy=true;draw();load().then(draw).catch(function(e){ST.busy=false;draw();alert(e.message)})};
  card.querySelectorAll("button[data-pesv]").forEach(function(b){
    b.onclick=function(){
      ST.view=b.dataset.pesv;
      card.querySelectorAll("button[data-pesv]").forEach(function(x){x.className="btn sm "+(x.dataset.pesv===ST.view?"":"ghost")});
      draw();
    };
  });
  var x=$("#pesv_xls"),p=$("#pesv_pdf");
  if(x)x.onclick=function(){exportXls(ST.rows||[]).catch(function(e){alert("تعذر التصدير: "+(e&&e.message||e))})};
  if(p)p.onclick=function(){exportPdf(ST.rows||[])};
}

function mount(){
  if(!isAdmin())return;
  var main=$("#main");if(!main||$("#pesv_card"))return;
  if(!ST.month)ST.month=curMonth();
  var holder=document.createElement("div");
  holder.innerHTML=segbar();
  var top=main.querySelector(".top");
  if(top&&top.parentNode===main&&top.nextSibling)main.insertBefore(holder,top.nextSibling);
  else main.insertBefore(holder,main.firstChild);
  ST.busy=true;draw();wire();
  load().then(function(){ST.busy=false;draw()}).catch(function(e){ST.busy=false;draw();
    var b=$("#pesv_body");if(b)b.innerHTML='<div style="color:#a42222;font-size:13px;padding:8px 4px">'+esc(e.message||"تعذر التحميل")+'</div>'});
}

function attach(){
  if(typeof PAGES==="undefined"||typeof PAGES.pe!=="function")return false;
  if(PAGES.pe.__peSurveyTab)return true;
  var base=PAGES.pe;
  PAGES.pe=async function(){
    await base.apply(this,arguments);
    try{mount()}catch(e){}
  };
  PAGES.pe.__peSurveyTab=1;
  return true;
}
if(!attach()){
  var n=0,t=setInterval(function(){if(attach()||++n>300)clearInterval(t)},120);
}
window.PSM_PE_SURVEY={state:ST,reload:function(){ST.rows=null;return load(true)}};
})();
