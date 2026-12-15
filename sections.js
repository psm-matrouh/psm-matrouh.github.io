/* sections.js - quality modules (OVR, NC, CAPA, KPI, risks, audits, policies, training, files). No patient data. */
(function(){
const DRIVE_URL=window.PSM_DRIVE_URL||'https://script.google.com/macros/s/AKfycbyszAWquKRgFtwdHOP_619TK90cS5T9h2uFgPp6_FHcQGmiElSu5cg56o4ppN4xomZQlA/exec'; // Google Apps Script web app URL, set after deployment
const ST={open:'مفتوح',in_progress:'قيد التنفيذ',closed:'مغلق',overdue:'متأخر',unspecified:'غير محدد'};
const SEV={low:'منخفضة',medium:'متوسطة',high:'عالية',critical:'حرجة'};
const S_OPTS=Object.entries(ST).map(([k,v])=>[k,v]);
const MODS={
 incidents:{r:'inc',icon:'⚠️',name:'الإبلاغ عن الأحداث العارضة (OVR)',note:'ممنوع كتابة اسم مريض أو رقم ملف أو أي بيانات تعريفية.',
  fields:[['occurred','date','تاريخ الحدوث'],['occurred_time','time','وقت الحدوث'],['type','select','النوع',[['fall','سقوط'],['medication','دواء'],['infection','عدوى'],['equipment','جهاز'],['near_miss','حادث وشيك'],['other','أخرى']]],['severity','select','الخطورة',Object.entries(SEV)],['description','area','وصف الحدث (بدون بيانات مريض)'],['action','area','الإجراء الفوري']]},
 nonconformities:{r:'nc',icon:'🧯',name:'عدم المطابقة',fields:[['source','text','المصدر'],['standard','text','كود المعيار (مثال QPI.01)'],['description','area','الوصف'],['root_cause','area','السبب الجذري']]},
 capa:{r:'capa',icon:'🔄',name:'خطط التحسين',fields:[['linked','text','مرتبطة بـ (حادث / عدم مطابقة)'],['action','area','الإجراء التصحيحي/الوقائي'],['owner','text','المسؤول'],['due','date','تاريخ الاستحقاق']]},
 kpis:{r:'kpi',icon:'📈',name:'مؤشرات KPI',fields:[['unit','text','وحدة القياس'],['target','text','المستهدف'],['period','select','الدورية',[['monthly','شهري'],['quarterly','ربع سنوي']]],['value','text','القيمة الحالية']]},
 risks:{r:'risk',icon:'🛡️',name:'إدارة المخاطر',fields:[['likelihood','select','الاحتمالية (1-5)',[1,2,3,4,5].map(x=>[x,x])],['impact','select','الأثر (1-5)',[1,2,3,4,5].map(x=>[x,x])],['description','area','الوصف'],['mitigation','area','خطة التخفيف'],['owner','text','المسؤول']]},
 audits:{r:'aud',icon:'✅',name:'التقييم الذاتي (SAT)',fields:[['audit_date','date','تاريخ التقييم'],['scope','text','النطاق (قسم/فصل)'],['findings','area','الملاحظات'],['score','text','النتيجة %']]},
 policies:{r:'pol',icon:'📄',name:'السياسات والإجراءات',fields:[['code','text','الكود'],['version','text','الإصدار'],['review_date','date','تاريخ المراجعة'],['summary','area','ملخص']]},
 committees:{r:'com',icon:'🏥',name:'اللجان الطبية',note:'ممنوع كتابة اسم مريض أو رقم ملف أو أي بيانات تعريفية.',fields:[['committee','select','اللجنة',[['infection','مكافحة العدوى'],['quality','الجودة وسلامة المرضى'],['pharmacy','الدواء والعلاج'],['mortality','الوفيات والمراجعة'],['blood','نقل الدم'],['ethics','أخلاقيات المهنة'],['safety','السلامة والصحة المهنية'],['other','أخرى']]],['meeting_date','date','تاريخ الاجتماع'],['members','area','الأعضاء الحاضرون'],['agenda','area','جدول الأعمال'],['decisions','area','القرارات والتوصيات'],['followup','area','متابعة التنفيذ (المسؤول والموعد)'],['next_meeting','date','موعد الاجتماع القادم']]},
 trainings:{r:'trn',icon:'🎓',name:'التدريب',fields:[['session_date','date','تاريخ الجلسة'],['session_time','time','وقت الجلسة'],['trainer','text','المدرب'],['attendees','text','عدد الحضور'],['topic','area','الموضوع']]}
};
const CAN_W=()=>me&&me.role!=='viewer';
(function(){if(document.getElementById('dlb_css'))return;const st=document.createElement('style');st.id='dlb_css';st.textContent='.dlb{display:inline-flex;align-items:center;justify-content:center;gap:6px;border:0;cursor:pointer;border-radius:12px;padding:7px 14px;font:inherit;font-weight:700;font-size:13px;background:linear-gradient(180deg,var(--blue2),var(--blue));color:#fff;box-shadow:0 3px 0 var(--navy),0 6px 12px #0f32703a;transition:.1s;white-space:nowrap;text-decoration:none}.dlb:active{transform:translateY(2px);box-shadow:0 1px 0 var(--navy)}.dlb svg{width:16px;height:16px;flex:none}.dlb[disabled]{opacity:.55;pointer-events:none}@media(max-width:640px){.dlb{width:100%;padding:12px 14px;font-size:15px}}';document.head.appendChild(st)})();
const DLI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m0 0l-5-5m5 5l5-5M5 21h14"/></svg>';
const dlb=(label,attrs)=>`<button type="button" class="dlb" ${attrs||''}>${DLI}<span>${label}</span></button>`;
const CAN_MIN=()=>me&&(me.role==='master_admin'||me.role==='super_admin');
function inp(f,v){const [k,t,l,o]=f;v=v??'';
 if(t==='select')return `<div class="f"><label>${l}</label><select id="q_${k}">${o.map(x=>`<option value="${esc(x[0])}" ${String(x[0])===String(v)?'selected':''}>${esc(x[1])}</option>`).join('')}</select></div>`;
 if(t==='area')return `<div class="f"><label>${l}</label><textarea id="q_${k}" rows="3" style="width:100%">${esc(v)}</textarea></div>`;
 if(t==='date')return `<div class="f"><label>${l}</label>${PSM_DMY.cell({id:'q_'+k,value:v})}</div>`;
 return `<div class="f"><label>${l}</label><input id="q_${k}" type="${t}" value="${esc(v)}"></div>`}
function fileIn(id){return `<input type="file" id="${id}" accept="image/*,application/pdf,.doc,.docx">`}
function pickFile(id){const a=document.getElementById(id);return (a&&a.files[0])||undefined}
function saveErr(e){return (e&&(e.code==='42501'||/row-level security|permission/i.test(e.message||'')))?'لا تملك صلاحية الحفظ لهذه المنشأة':'تعذر الحفظ، حاول مرة أخرى'}
function facSel(sel,blank){const list=isHQ()?facs:facs.filter(f=>f.id===me.facility_id);return `<div class="f"><label>المنشأة</label><select id="q_fac">${(blank&&isHQ()&&!sel)?'<option value="" selected>اختر المنشأة…</option>':''}${list.map(f=>`<option value="${f.id}" ${f.id===sel?'selected':''}>${esc(f.name_ar)}</option>`).join('')}</select></div>`}
/* ---- xlsx writer (no deps) ---- */

  var CRC = (function () {
    var t = new Uint32Array(256);
    for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
    return t;
  })();
  function crc32(buf) { var c = 0xFFFFFFFF; for (var i = 0; i < buf.length; i++) c = CRC[(c ^ buf[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function enc(s) { return new TextEncoder().encode(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function zip(files) {
    var parts = [], central = [], offset = 0;
    files.forEach(function (f) {
      var name = enc(f.name), data = typeof f.data === 'string' ? enc(f.data) : f.data, crc = crc32(data);
      var lh = new DataView(new ArrayBuffer(30));
      lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true);
      lh.setUint16(8, 0, true); lh.setUint16(10, 0, true); lh.setUint16(12, 0, true);
      lh.setUint32(14, crc, true); lh.setUint32(18, data.length, true); lh.setUint32(22, data.length, true);
      lh.setUint16(26, name.length, true); lh.setUint16(28, 0, true);
      parts.push(new Uint8Array(lh.buffer), name, data);
      var ch = new DataView(new ArrayBuffer(46));
      ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true);
      ch.setUint16(8, 0x0800, true); ch.setUint16(10, 0, true); ch.setUint16(12, 0, true); ch.setUint16(14, 0, true);
      ch.setUint32(16, crc, true); ch.setUint32(20, data.length, true); ch.setUint32(24, data.length, true);
      ch.setUint16(28, name.length, true); ch.setUint16(30, 0, true); ch.setUint16(32, 0, true);
      ch.setUint16(34, 0, true); ch.setUint16(36, 0, true); ch.setUint32(38, 0, true); ch.setUint32(42, offset, true);
      central.push(new Uint8Array(ch.buffer), name);
      offset += 30 + name.length + data.length;
    });
    var cdSize = central.reduce(function (a, b) { return a + b.length; }, 0);
    var eocd = new DataView(new ArrayBuffer(22));
    eocd.setUint32(0, 0x06054b50, true); eocd.setUint16(8, files.length, true); eocd.setUint16(10, files.length, true);
    eocd.setUint32(12, cdSize, true); eocd.setUint32(16, offset, true);
    var all = parts.concat(central, [new Uint8Array(eocd.buffer)]);
    var total = all.reduce(function (a, b) { return a + b.length; }, 0), out = new Uint8Array(total), p = 0;
    all.forEach(function (b) { out.set(b, p); p += b.length; });
    return out;
  }
  function colName(i) { var s = ''; i = i + 1; while (i > 0) { var m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; }
  function cell(ref, v, style) {
    var st = style ? ' s="' + style + '"' : '';
    if (v === null || v === undefined || v === '') return '<c r="' + ref + '"' + st + '/>';
    if (typeof v === 'number' && isFinite(v)) return '<c r="' + ref + '"' + st + ' t="n"><v>' + v + '</v></c>';
    return '<c r="' + ref + '"' + st + ' t="inlineStr"><is><t xml:space="preserve">' + esc(v) + '</t></is></c>';
  }
  function sheetXml(o, hasDrawing) {
    var pretty = !!o.pretty;
    var header = o.header, rows = o.rows, nc = header.length, tb = !!o.titleBlock, T = tb ? 5 : 1;
    var last = T + rows.length;
    var sigRow = last + 3;
    var endRow = tb && o.signers ? sigRow + (pretty && nc <= 4 ? 4 : 2) : last;
    var xml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
      '<sheetPr><outlinePr summaryBelow="1" summaryRight="1"/><pageSetUpPr fitToPage="1"/></sheetPr>' +
      '<dimension ref="A1:' + colName(nc - 1) + endRow + '"/>' +
      '<sheetViews><sheetView workbookViewId="0" rightToLeft="1"/></sheetViews>' +
      '<sheetFormatPr defaultRowHeight="15"/><cols>' + (o.widths ? o.widths.map(function (w, wi) { return '<col min="' + (wi + 1) + '" max="' + (wi + 1) + '" width="' + w + '" customWidth="1"/>'; }).join('') : '<col min="1" max="1" width="' + (o.col1W || 24) + '" customWidth="1"/><col min="2" max="' + Math.max(2, nc) + '" width="' + (o.colW || 14) + '" customWidth="1"/>') + '</cols>' +
      '<sheetData>';
    var colWs = []; for (var cwi = 0; cwi < nc; cwi++) colWs.push(o.widths ? o.widths[cwi] : (cwi === 0 ? (o.col1W || 24) : (o.colW || 14)));
    var fitH = function (arr, minH) { var mx = 1; arr.forEach(function (v, ci) { var t = String(v == null ? '' : v); var per = Math.max(3, Math.floor(colWs[ci] * 0.95)); var ln = 0; t.split('\n').forEach(function (p) { ln += Math.max(1, Math.ceil(p.length / per)); }); if (ln > mx) mx = ln; }); return Math.max(minH, mx * 16 + 8); };
    var merges = [];
    if (tb) {
      var lines = o.titleLines || [];
      var lEnd = o.hdr ? nc - 1 : (pretty ? (nc >= 6 ? 2 : (nc >= 3 ? 1 : 0)) : 0);
      var tStart = lEnd + 1;
      var tEnd = hasDrawing ? nc - 2 : nc - 1;
      if (tEnd < tStart) tStart = -1;
      for (var i = 0; i < 3; i++) {
        xml += '<row r="' + (i + 1) + '" ht="' + (pretty && i === 1 && !o.hdr ? 58 : 24) + '" customHeight="1">';
        var cs = '';
        for (var lc = 0; lc <= lEnd; lc++) cs += cell(colName(lc) + (i + 1), lc === 0 ? (lines[i] || '') : '', 4);
        if (lEnd > 0) merges.push('A' + (i + 1) + ':' + colName(lEnd) + (i + 1));
        if (i === 1 && tStart >= 0) {
          for (var c = tStart; c <= tEnd; c++) cs += cell(colName(c) + '2', c === tStart ? '\u200f' + (o.title || '') : '', 2);
          if (tEnd > tStart) merges.push(colName(tStart) + '2:' + colName(tEnd) + '2');
        }
        xml += cs + '</row>';
      }
      if (tStart < 0) {
        var r4 = '';
        for (var c4 = 0; c4 < nc; c4++) r4 += cell(colName(c4) + '4', c4 === 0 ? '\u200f' + (o.title || '') : '', 2);
        xml += '<row r="4" ht="40" customHeight="1">' + r4 + '</row>';
        if (nc > 1) merges.push('A4:' + colName(nc - 1) + '4');
      } else xml += '<row r="4"/>';
    }
    xml += '<row r="' + T + '"' + (tb ? (pretty ? ' ht="' + (pretty ? fitH(header, o.headerH || 34) : (o.headerH || 34)) + '" customHeight="1"' : ' ht="62" customHeight="1"') : '') + '>' + header.map(function (h, i) { return cell(colName(i) + T, h, pretty ? 7 : 1); }).join('') + '</row>';
    rows.forEach(function (r, ri) {
      var cs = pretty ? (ri % 2 === 1 ? 8 : 9) : 3;
      xml += '<row r="' + (T + 1 + ri) + '"' + (pretty ? ' ht="' + fitH(r, 30) + '" customHeight="1"' : '') + '>' + r.map(function (v, ci) { return cell(colName(ci) + (T + 1 + ri), v, cs); }).join('') + '</row>';
    });
    if (tb && o.signers && pretty && nc <= 4) {
      for (var sk = 0; sk < 3; sk++) {
        var sr = sigRow + sk, sc = '';
        for (var scol = 0; scol < nc; scol++) sc += cell(colName(scol) + sr, scol === 0 ? o.signers[sk] : '', 5);
        xml += '<row r="' + sr + '" ht="24" customHeight="1">' + sc + '</row>';
        if (nc > 1) merges.push('A' + sr + ':' + colName(nc - 1) + sr);
      }
      var sl = '';
      for (var slc = 0; slc < nc; slc++) sl += cell(colName(slc) + (sigRow + 4), '', 6);
      xml += '<row r="' + (sigRow + 3) + '"/><row r="' + (sigRow + 4) + '" ht="28" customHeight="1">' + sl + '</row>';
    }
    if (tb && o.signers && pretty && nc > 4) {
      var a1 = Math.max(1, Math.round(nc / 3)), a2 = Math.max(a1 + 1, Math.round(2 * nc / 3));
      if (a2 >= nc) a2 = nc - 1;
      var grps = [[0, a1], [a1, a2], [a2, nc]];
      var p1 = '', p2 = '';
      for (var k = 0; k < 3; k++) {
        var gs = grps[k][0], ge = grps[k][1];
        for (var c3 = gs; c3 < ge && c3 < nc; c3++) {
          p1 += cell(colName(c3) + sigRow, c3 === gs ? o.signers[k] : '', 5);
          p2 += cell(colName(c3) + (sigRow + 2), '', 6);
        }
        if (ge - 1 > gs && ge - 1 < nc) merges.push(colName(gs) + sigRow + ':' + colName(ge - 1) + sigRow);
      }
      xml += '<row r="' + sigRow + '" ht="32" customHeight="1">' + p1 + '</row><row r="' + (sigRow + 1) + '"/><row r="' + (sigRow + 2) + '" ht="28" customHeight="1">' + p2 + '</row>';
    }
    if (tb && o.signers && !pretty) {
      var span = Math.max(1, Math.floor(nc / 3));
      var starts = [0, span, 2 * span];
      var l1 = '', l2 = '';
      for (var k = 0; k < 3; k++) {
        for (var c2 = 0; c2 < span; c2++) {
          var ci2 = starts[k] + c2; if (ci2 >= nc) continue;
          l1 += cell(colName(ci2) + sigRow, c2 === 0 ? o.signers[k] : '', 5);
          l2 += cell(colName(ci2) + (sigRow + 2), '', (span > 1 && c2 === span - 1) ? 0 : 6);
        }
        if (span > 1 && starts[k] + span - 1 < nc) { merges.push(colName(starts[k]) + sigRow + ':' + colName(starts[k] + span - 1) + sigRow); }
      }
      xml += '<row r="' + sigRow + '" ht="24" customHeight="1">' + l1 + '</row><row r="' + (sigRow + 1) + '"/><row r="' + (sigRow + 2) + '" ht="28" customHeight="1">' + l2 + '</row>';
    }
    xml += '</sheetData>';
    if (merges.length) xml += '<mergeCells count="' + merges.length + '">' + merges.map(function (m) { return '<mergeCell ref="' + m + '"/>'; }).join('') + '</mergeCells>';
    xml += '<pageMargins left="0.3" right="0.3" top="0.4" bottom="0.4" header="0.2" footer="0.2"/><pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="' + (tb && rows.length <= 24 ? 1 : 0) + '"/>' + (pretty ? '<headerFooter><oddFooter>&amp;C&amp;&quot;Calibri&amp;quot;&amp;9صفحة &amp;P من &amp;N</oddFooter></headerFooter>' : '') + (hasDrawing ? '<drawing r:id="rId1"/>' : '') + '</worksheet>';
    return xml;
  }
  function shiftRefs(xml, d) {
    if (!d) return xml;
    return xml.replace(/<c:f>([^<]*)<\/c:f>/g, function (m, f) {
      return '<c:f>' + f.replace(/\$([A-Z]+)\$?(\d+)/g, function (mm, c, r) { return '$' + c + '$' + (parseInt(r, 10) + d); }) + '</c:f>';
    });
  }
  function chartXml(o) {
    // o: {title, sheet, catRange, valRange, valTitle, colors:[], yMax, yMin}
    var n = o.colors.length;
    var dPts = o.colors.map(function (c, i) {
      return '<c:dPt><c:idx val="' + i + '"/><c:bubble3D val="0"/><c:spPr><a:solidFill><a:srgbClr val="' + c + '"/></a:solidFill><a:ln><a:prstDash val="solid"/></a:ln></c:spPr></c:dPt>';
    }).join('');
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
      '<c:roundedCorners val="0"/><c:chart>' +
      '<c:title><c:tx><c:rich><a:bodyPr/><a:lstStyle/><a:p><a:pPr><a:defRPr/></a:pPr><a:r><a:rPr lang="ar-SA" sz="1200" b="1"/><a:t>' + esc(o.title) + '</a:t></a:r></a:p></c:rich></c:tx><c:overlay val="0"/></c:title>' +
      '<c:autoTitleDeleted val="0"/><c:plotArea><c:layout/>' +
      '<c:barChart><c:barDir val="col"/><c:grouping val="clustered"/><c:varyColors val="0"/>' +
      '<c:ser><c:idx val="0"/><c:order val="0"/>' +
      '<c:tx><c:strRef><c:f>' + "'" + esc(o.sheet) + "'!$" + o.valCol + '$1</c:f><c:strCache><c:ptCount val="1"/><c:pt idx="0"><c:v>' + esc(o.valTitle) + '</c:v></c:pt></c:strCache></c:strRef></c:tx>' +
      '<c:spPr><a:solidFill><a:srgbClr val="1A8F4C"/></a:solidFill><a:ln><a:prstDash val="solid"/></a:ln></c:spPr>' +
      '<c:invertIfNegative val="0"/>' + dPts +
      '<c:cat><c:strRef><c:f>' + "'" + esc(o.sheet) + "'!" + o.catRange + '</c:f></c:strRef></c:cat>' +
      '<c:val><c:numRef><c:f>' + "'" + esc(o.sheet) + "'!" + o.valRange + '</c:f></c:numRef></c:val>' +
      '<c:shape val="box"/></c:ser>' +
      '<c:dLbls><c:numFmt formatCode="0&quot;%&quot;" sourceLinked="0"/><c:showLegendKey val="0"/><c:showVal val="1"/><c:showCatName val="0"/><c:showSerName val="0"/><c:showPercent val="0"/><c:showBubbleSize val="0"/></c:dLbls>' +
      '<c:gapWidth val="60"/><c:axId val="10"/><c:axId val="100"/></c:barChart>' +
      '<c:catAx><c:axId val="10"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:delete val="0"/><c:axPos val="b"/>' +
      '<c:numFmt formatCode="General" sourceLinked="1"/><c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="nextTo"/>' +
      '<c:txPr><a:bodyPr/><a:lstStyle/><a:p><a:pPr><a:defRPr sz="800"/></a:pPr><a:endParaRPr lang="ar-SA"/></a:p></c:txPr>' +
      '<c:crossAx val="100"/><c:crosses val="autoZero"/><c:auto val="1"/><c:lblAlgn val="ctr"/><c:lblOffset val="100"/><c:noMultiLvlLbl val="0"/></c:catAx>' +
      '<c:valAx><c:axId val="100"/><c:scaling><c:orientation val="minMax"/><c:max val="' + (o.yMax || 100) + '"/><c:min val="' + (o.yMin || 0) + '"/></c:scaling>' +
      '<c:delete val="0"/><c:axPos val="l"/><c:majorGridlines/>' +
      '<c:title><c:tx><c:rich><a:bodyPr/><a:lstStyle/><a:p><a:pPr><a:defRPr/></a:pPr><a:r><a:rPr lang="ar-SA"/><a:t>%</a:t></a:r></a:p></c:rich></c:tx><c:overlay val="0"/></c:title>' +
      '<c:numFmt formatCode="0" sourceLinked="0"/><c:majorTickMark val="out"/><c:minorTickMark val="none"/><c:tickLblPos val="nextTo"/>' +
      '<c:crossAx val="10"/><c:crosses val="autoZero"/><c:crossBetween val="between"/><c:majorUnit val="' + (o.majorUnit || 25) + '"/></c:valAx>' +
      '<c:spPr><a:noFill/><a:ln><a:noFill/></a:ln></c:spPr></c:plotArea>' +
      '<c:legend><c:legendPos val="b"/><c:overlay val="0"/></c:legend><c:plotVisOnly val="1"/><c:dispBlanksAs val="gap"/></c:chart></c:chartSpace>';
  }

  function chartXmlMulti(o) {
    var sers = o.series.map(function (sr, i) {
      return '<c:ser><c:idx val="' + i + '"/><c:order val="' + i + '"/>' +
        '<c:tx><c:strRef><c:f>' + "'" + esc(o.sheet) + "'!$" + sr.col + '$1</c:f><c:strCache><c:ptCount val="1"/><c:pt idx="0"><c:v>' + esc(sr.name) + '</c:v></c:pt></c:strCache></c:strRef></c:tx>' +
        '<c:spPr><a:solidFill><a:srgbClr val="' + sr.color + '"/></a:solidFill><a:ln><a:prstDash val="solid"/></a:ln></c:spPr>' +
        '<c:invertIfNegative val="0"/>' +
        '<c:cat><c:strRef><c:f>' + "'" + esc(o.sheet) + "'!" + o.catsRange + '</c:f></c:strRef></c:cat>' +
        '<c:val><c:numRef><c:f>' + "'" + esc(o.sheet) + "'!$" + sr.col + '$2:$' + sr.col + '$' + (o.rows + 1) + '</c:f></c:numRef></c:val>' +
        '<c:shape val="box"/></c:ser>';
    }).join('');
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
      '<c:roundedCorners val="0"/><c:chart>' +
      '<c:title><c:tx><c:rich><a:bodyPr/><a:lstStyle/><a:p><a:pPr><a:defRPr/></a:pPr><a:r><a:rPr lang="ar-SA" sz="1200" b="1"/><a:t>' + esc(o.title) + '</a:t></a:r></a:p></c:rich></c:tx><c:overlay val="0"/></c:title>' +
      '<c:autoTitleDeleted val="0"/><c:plotArea><c:layout/>' +
      '<c:barChart><c:barDir val="col"/><c:grouping val="clustered"/><c:varyColors val="0"/>' + sers +
      '<c:dLbls><c:numFmt formatCode="0&quot;%&quot;" sourceLinked="0"/><c:spPr><a:noFill/></c:spPr><c:txPr><a:bodyPr/><a:lstStyle/><a:p><a:pPr><a:defRPr sz="600"/></a:pPr><a:endParaRPr lang="ar-SA"/></a:p></c:txPr><c:dLblPos val="outEnd"/><c:showLegendKey val="0"/><c:showVal val="1"/><c:showCatName val="0"/><c:showSerName val="0"/><c:showPercent val="0"/><c:showBubbleSize val="0"/></c:dLbls><c:gapWidth val="60"/><c:overlap val="-10"/><c:axId val="10"/><c:axId val="100"/></c:barChart>' +
      '<c:catAx><c:axId val="10"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:delete val="0"/><c:axPos val="b"/>' +
      '<c:numFmt formatCode="General" sourceLinked="1"/><c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="low"/>' +
      '<c:txPr><a:bodyPr/><a:lstStyle/><a:p><a:pPr><a:defRPr sz="800"/></a:pPr><a:endParaRPr lang="ar-SA"/></a:p></c:txPr>' +
      '<c:crossAx val="100"/><c:crosses val="autoZero"/><c:auto val="1"/><c:lblAlgn val="ctr"/><c:lblOffset val="100"/><c:noMultiLvlLbl val="0"/></c:catAx>' +
      '<c:valAx><c:axId val="100"/><c:scaling><c:orientation val="minMax"/><c:max val="' + (o.yMax || 100) + '"/><c:min val="0"/></c:scaling>' +
      '<c:delete val="0"/><c:axPos val="l"/><c:majorGridlines/>' +
      '<c:numFmt formatCode="0&quot;%&quot;" sourceLinked="0"/><c:majorTickMark val="out"/><c:minorTickMark val="none"/><c:tickLblPos val="nextTo"/>' +
      '<c:crossAx val="10"/><c:crosses val="autoZero"/><c:crossBetween val="between"/><c:majorUnit val="' + (o.majorUnit || 25) + '"/></c:valAx>' +
      '<c:spPr><a:noFill/><a:ln><a:noFill/></a:ln></c:spPr></c:plotArea>' +
      '<c:legend><c:legendPos val="t"/><c:overlay val="0"/></c:legend><c:plotVisOnly val="1"/><c:dispBlanksAs val="gap"/></c:chart></c:chartSpace>';
  }
  var XB_STYLES_XML='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="3"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="16"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="3"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"><color auto="1"/></left><right style="thin"><color auto="1"/></right><top style="thin"><color auto="1"/></top><bottom style="thin"><color auto="1"/></bottom><diagonal/></border><border><left/><right/><top/><bottom style="thin"><color auto="1"/></bottom><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="7"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="2" xfId="0" applyBorder="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
  function build(o) {
    if (window.__PRN) { window.__PRN.o = o; return new Uint8Array(0); }
    var S = o.sheetName || 'البيانات';
    var charts = o.charts || (o.chart ? [o.chart] : []);
    var chartParts = charts.map(function (c) {
      if (c.kind === 'multi') {
        return chartXmlMulti({ title: c.title, sheet: S, catsRange: c.catsRange || ('$A$2:$A$' + ((c.nrows || o.rows.length) + 1)), series: c.series, rows: (c.nrows || o.rows.length), yMax: c.yMax, majorUnit: c.majorUnit });
      }
      return chartXml({
        title: c.title, sheet: S, valCol: c.valCol, valTitle: c.valTitle || o.header[c.valCol.charCodeAt(0) - 65],
        catRange: '$' + c.catCol + '$2:$' + c.catCol + ((c.nrows || o.rows.length) + 1),
        valRange: '$' + c.valCol + '$2:$' + c.valCol + ((c.nrows || o.rows.length) + 1),
        colors: c.colors, yMax: c.yMax, yMin: c.yMin
      });
    });
    var T0 = o.titleBlock ? 5 : 1;
    chartParts = chartParts.map(function (x, ci) {
      var c = charts[ci];
      if (c && c.rows && c.rows.length) {
        var li = function (L) { return String(L).charCodeAt(0) - 65; };
        var multi = c.kind === 'multi';
        var cc = multi ? 0 : li(c.catCol || 'A');
        var lit = function (colIdx) { var p = ''; c.rows.forEach(function (r, i) { var v = r[colIdx]; if (v === null || v === undefined || v === '' || isNaN(Number(v))) return; p += '<c:pt idx="' + i + '"><c:v>' + Number(v) + '</c:v></c:pt>'; }); return '<c:numLit><c:formatCode>General</c:formatCode><c:ptCount val="' + c.rows.length + '"/>' + p + '</c:numLit>'; };
        var cats = '<c:strLit><c:ptCount val="' + c.rows.length + '"/>' + c.rows.map(function (r, i) { return '<c:pt idx="' + i + '"><c:v>' + esc(String(r[cc] == null ? '' : r[cc])) + '</c:v></c:pt>'; }).join('') + '</c:strLit>';
        var k = 0;
        x = x.replace(/<c:tx><c:strRef>[\s\S]*?<\/c:strRef><\/c:tx>/g, function (m) { var nm = multi ? (c.series[k] && c.series[k].name) : c.valTitle; k++; return '<c:tx><c:v>' + esc(String(nm == null ? '' : nm)) + '</c:v></c:tx>'; });
        x = x.replace(/<c:cat>[\s\S]*?<\/c:cat>/g, '<c:cat>' + cats + '</c:cat>');
        k = 0;
        x = x.replace(/<c:val>[\s\S]*?<\/c:val>/g, function (m) { var col = multi ? li(c.series[k].col) : li(c.valCol); k++; return '<c:val>' + lit(col) + '</c:val>'; });
        return x;
      }
      return shiftRefs(x, T0 - 1);
    });
    var dn = '';
    if (o.titleBlock && charts.length) { var Tn = 5, lastR = Tn + o.rows.length + (o.signers ? 5 : 0); dn = '<definedNames><definedName name="_xlnm.Print_Area" localSheetId="1">\'' + esc(S) + '\'!$A$1:$' + colName(o.header.length - 1) + '$' + lastR + '</definedName><definedName name="_xlnm.Print_Titles" localSheetId="1">\'' + esc(S) + '\'!$5:$5</definedName></definedNames>'; }
    var files = [];
    var ct = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpeg" ContentType="image/jpeg"/><Default Extension="png" ContentType="image/png"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' + (charts.length ? '<Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' : '') + (o.detail && charts.length ? '<Override PartName="/xl/worksheets/sheet3.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' : '') + '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>';
    if (chartParts.length) {
      if (o.logo) ct += '<Override PartName="/xl/drawings/drawing2.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>';
      if (o.logo && o.detail && o.pretty) ct += '<Override PartName="/xl/drawings/drawing3.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>';
      ct += '<Override PartName="/xl/drawings/drawing1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>';
      chartParts.forEach(function (_, i) { ct += '<Override PartName="/xl/charts/chart' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.drawingml.chart+xml"/>'; });
    }
    ct += '</Types>';
    files.push({ name: '[Content_Types].xml', data: ct });
    files.push({ name: '_rels/.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml" Id="rId1"/></Relationships>' });
    files.push({ name: 'xl/workbook.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><workbookPr/><bookViews><workbookView/></bookViews><sheets>' + (charts.length ? '<sheet name="' + esc(o.chartSheetName || 'الرسم البياني') + '" sheetId="1" r:id="rId1"/><sheet name="' + esc(S) + '" sheetId="2" r:id="rId2"/>' + (o.detail ? '<sheet name="' + esc(o.detail.sheetName) + '" sheetId="3" r:id="rId4"/>' : '') : '<sheet name="' + esc(S) + '" sheetId="1" r:id="rId1"/>') + '</sheets>' + dn + '<calcPr calcId="124519"/></workbook>' });
    files.push({ name: 'xl/_rels/workbook.xml.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml" Id="rId1"/>' + (charts.length ? '<Relationship Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml" Id="rId2"/>' + (o.detail ? '<Relationship Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet3.xml" Id="rId4"/>' : '') + '<Relationship Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml" Id="rId3"/>' : '<Relationship Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml" Id="rId2"/>') + '</Relationships>' });
    files.push({ name: 'xl/styles.xml', data: o.pretty ? XB_STYLES_PRETTY : XB_STYLES_XML });
    if (chartParts.length) {
      files.push({ name: 'xl/worksheets/sheet1.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><dimension ref="A1"/><sheetViews><sheetView showGridLines="0" workbookViewId="0" rightToLeft="1"/></sheetViews><sheetFormatPr defaultRowHeight="15"/><sheetData/><pageMargins left="0.3" right="0.3" top="0.4" bottom="0.4" header="0.2" footer="0.2"/><pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="1"/><drawing r:id="rId1"/></worksheet>' });
      files.push({ name: 'xl/worksheets/sheet2.xml', data: sheetXml(o, !!o.logo) });
      if (o.detail) files.push({ name: 'xl/worksheets/sheet3.xml', data: sheetXml(o.pretty ? { header: o.detail.header, rows: o.detail.rows, titleBlock: o.titleBlock, titleLines: o.titleLines, hdr: o.hdr, title: o.title, signers: o.signers, pretty: true, widths: o.detail.widths, col1W: o.detail.col1W, colW: o.detail.colW || o.colW, headerH: o.detail.headerH || o.headerH } : { header: o.detail.header, rows: o.detail.rows, sheetName: o.detail.sheetName }, !!(o.logo && o.pretty)) });
      if (o.detail && o.logo && o.pretty) {
        var ncd = o.detail.header.length;
        files.push({ name: 'xl/worksheets/_rels/sheet3.xml.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing3.xml" Id="rId1"/></Relationships>' });
        files.push({ name: 'xl/drawings/drawing3.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><xdr:oneCellAnchor><xdr:from><xdr:col>' + (ncd - 1) + '</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>0</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from><xdr:ext cx="860000" cy="860000"/><xdr:pic><xdr:nvPicPr><xdr:cNvPr id="2" name="Logo"/><xdr:cNvPicPr><a:picLocks noChangeAspect="1"/></xdr:cNvPicPr></xdr:nvPicPr><xdr:blipFill><a:blip xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:embed="'+(o.logo2?'rId2':'rId1')+'"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill><xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="860000" cy="860000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:oneCellAnchor>'+(o.logo2?'<xdr:oneCellAnchor><xdr:from><xdr:col>'+0+'</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>0</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from><xdr:ext cx="860000" cy="860000"/><xdr:pic><xdr:nvPicPr><xdr:cNvPr id="3" name="Logo3"/><xdr:cNvPicPr><a:picLocks noChangeAspect="1"/></xdr:cNvPicPr></xdr:nvPicPr><xdr:blipFill><a:blip xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:embed="rId1"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill><xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="860000" cy="860000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:oneCellAnchor>':'')+'</xdr:wsDr>' });
        files.push({ name: 'xl/drawings/_rels/drawing3.xml.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/image1.' + (o.logoExt || 'jpeg') + '" Id="rId1"/>'+(o.logo2?'<Relationship Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/image2.jpeg" Id="rId2"/>':'')+'</Relationships>' });
      }
      if (o.logo2) files.push({ name: 'xl/media/image2.jpeg', data: o.logo2 });
      if (o.logo) {
        var nc = o.header.length;
        files.push({ name: 'xl/worksheets/_rels/sheet2.xml.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing2.xml" Id="rId1"/></Relationships>' });
        files.push({ name: 'xl/drawings/drawing2.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><xdr:oneCellAnchor><xdr:from><xdr:col>' + (nc - 1) + '</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>0</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from><xdr:ext cx="860000" cy="860000"/><xdr:pic><xdr:nvPicPr><xdr:cNvPr id="2" name="Logo"/><xdr:cNvPicPr><a:picLocks noChangeAspect="1"/></xdr:cNvPicPr></xdr:nvPicPr><xdr:blipFill><a:blip xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:embed="'+(o.logo2?'rId2':'rId1')+'"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill><xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="860000" cy="860000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:oneCellAnchor>'+(o.logo2?'<xdr:oneCellAnchor><xdr:from><xdr:col>'+0+'</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>0</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from><xdr:ext cx="860000" cy="860000"/><xdr:pic><xdr:nvPicPr><xdr:cNvPr id="3" name="Logo3"/><xdr:cNvPicPr><a:picLocks noChangeAspect="1"/></xdr:cNvPicPr></xdr:nvPicPr><xdr:blipFill><a:blip xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:embed="rId1"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill><xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="860000" cy="860000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:oneCellAnchor>':'')+'</xdr:wsDr>' });
        files.push({ name: 'xl/drawings/_rels/drawing2.xml.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/image1.' + (o.logoExt || 'jpeg') + '" Id="rId1"/>'+(o.logo2?'<Relationship Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/image2.jpeg" Id="rId2"/>':'')+'</Relationships>' });
        files.push({ name: 'xl/media/image1.' + (o.logoExt || 'jpeg'), data: o.logo });
      }
    } else {
      files.push({ name: 'xl/worksheets/sheet1.xml', data: sheetXml(o, false) });
    }
    if (chartParts.length) {
      files.push({ name: 'xl/worksheets/_rels/sheet1.xml.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing1.xml" Id="rId1"/></Relationships>' });
      var anchors = charts.map(function (c, i) {
        var row = 0;
        var col = 0;
        var cy = 5600000;
        return '<xdr:oneCellAnchor><xdr:from><xdr:col>' + col + '</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>' + row + '</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from><xdr:ext cx="10000000" cy="' + cy + '"/><xdr:graphicFrame macro=""><xdr:nvGraphicFramePr><xdr:cNvPr id="' + (i + 2) + '" name="Chart ' + (i + 1) + '"/><xdr:cNvGraphicFramePr/></xdr:nvGraphicFramePr><xdr:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/></xdr:xfrm><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/chart"><c:chart xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:id="rId' + (i + 1) + '"/></a:graphicData></a:graphic></xdr:graphicFrame><xdr:clientData/></xdr:oneCellAnchor>';
      }).join('');
      files.push({ name: 'xl/drawings/drawing1.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">' + anchors + '</xdr:wsDr>' });
      files.push({ name: 'xl/drawings/_rels/drawing1.xml.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + chartParts.map(function (_, i) { return '<Relationship Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/chart" Target="../charts/chart' + (i + 1) + '.xml" Id="rId' + (i + 1) + '"/>'; }).join('') + '</Relationships>' });
      chartParts.forEach(function (p, i) { files.push({ name: 'xl/charts/chart' + (i + 1) + '.xml', data: p }); });
    }
    return zip(files);
  }

  var XB_STYLES_PRETTY = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="4"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="14"/><name val="Calibri"/><color rgb="FF0F3270"/></font><font><b/><sz val="11"/><name val="Calibri"/><color rgb="FFFFFFFF"/></font></fonts><fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF0F3270"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFEFF3FB"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="3"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"><color auto="1"/></left><right style="thin"><color auto="1"/></right><top style="thin"><color auto="1"/></top><bottom style="thin"><color auto="1"/></bottom><diagonal/></border><border><left/><right/><top/><bottom style="thin"><color auto="1"/></bottom><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="10"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="2" xfId="0" applyBorder="1"/><xf numFmtId="0" fontId="3" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="0" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
  function buildSheets(o) {
    if (window.__PRN) { window.__PRN.o = o; return new Uint8Array(0); }
    var sheets = o.sheets, n = sheets.length, files = [], i;
    var ct = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpeg" ContentType="image/jpeg"/><Default Extension="png" ContentType="image/png"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>';
    for (i = 0; i < n; i++) ct += '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>';
    ct += '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>';
    if (o.logo) for (i = 0; i < n; i++) ct += '<Override PartName="/xl/drawings/drawing' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>';
    ct += '</Types>';
    files.push({ name: '[Content_Types].xml', data: ct });
    files.push({ name: '_rels/.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml" Id="rId1"/></Relationships>' });
    var sh = '', rl = '', dn = '';
    for (i = 0; i < n; i++) {
      var so = sheets[i];
      sh += '<sheet name="' + esc(so.sheetName) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>';
      rl += '<Relationship Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml" Id="rId' + (i + 1) + '"/>';
      var lastR = 5 + so.rows.length + (o.signers ? (so.header.length <= 4 ? 7 : 5) : 0);
      dn += '<definedName name="_xlnm.Print_Area" localSheetId="' + i + '">\'' + esc(so.sheetName) + '\'!$A$1:$' + colName(so.header.length - 1) + '$' + lastR + '</definedName><definedName name="_xlnm.Print_Titles" localSheetId="' + i + '">\'' + esc(so.sheetName) + '\'!$5:$5</definedName>';
    }
    rl += '<Relationship Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml" Id="rId' + (n + 1) + '"/>';
    files.push({ name: 'xl/workbook.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><workbookPr/><bookViews><workbookView/></bookViews><sheets>' + sh + '</sheets>' + (dn ? '<definedNames>' + dn + '</definedNames>' : '') + '<calcPr calcId="124519"/></workbook>' });
    files.push({ name: 'xl/_rels/workbook.xml.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + rl + '</Relationships>' });
    files.push({ name: 'xl/styles.xml', data: XB_STYLES_PRETTY });
    for (i = 0; i < n; i++) {
      var so2 = sheets[i];
      files.push({ name: 'xl/worksheets/sheet' + (i + 1) + '.xml', data: sheetXml({ header: so2.header, rows: so2.rows, titleBlock: true, titleLines: o.titleLines, hdr: o.hdr, title: so2.title, signers: o.signers, col1W: so2.col1W, colW: so2.colW || o.colW, widths: so2.widths, pretty: true }, !!o.logo) });
      if (o.logo) {
        var nc = so2.header.length;
        var logoCol = nc - 1;
        files.push({ name: 'xl/worksheets/_rels/sheet' + (i + 1) + '.xml.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing' + (i + 1) + '.xml" Id="rId1"/></Relationships>' });
        files.push({ name: 'xl/drawings/drawing' + (i + 1) + '.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><xdr:oneCellAnchor><xdr:from><xdr:col>' + logoCol + '</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>0</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from><xdr:ext cx="860000" cy="860000"/><xdr:pic><xdr:nvPicPr><xdr:cNvPr id="2" name="Logo"/><xdr:cNvPicPr><a:picLocks noChangeAspect="1"/></xdr:cNvPicPr></xdr:nvPicPr><xdr:blipFill><a:blip xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:embed="'+(o.logo2?'rId2':'rId1')+'"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill><xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="860000" cy="860000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:oneCellAnchor>'+(o.logo2?'<xdr:oneCellAnchor><xdr:from><xdr:col>'+0+'</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>0</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from><xdr:ext cx="860000" cy="860000"/><xdr:pic><xdr:nvPicPr><xdr:cNvPr id="3" name="Logo3"/><xdr:cNvPicPr><a:picLocks noChangeAspect="1"/></xdr:cNvPicPr></xdr:nvPicPr><xdr:blipFill><a:blip xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:embed="rId1"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill><xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="860000" cy="860000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:oneCellAnchor>':'')+'</xdr:wsDr>' });
        files.push({ name: 'xl/drawings/_rels/drawing' + (i + 1) + '.xml.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/image1.' + (o.logoExt || 'jpeg') + '" Id="rId1"/>'+(o.logo2?'<Relationship Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/image2.jpeg" Id="rId2"/>':'')+'</Relationships>' });
      }
    }
    if (o.logo) files.push({ name: 'xl/media/image1.' + (o.logoExt || 'jpeg'), data: o.logo });
    if (o.logo && o.logo2) files.push({ name: 'xl/media/image2.jpeg', data: o.logo2 });
    return zip(files);
  }
const XB={build:build,buildSheets:buildSheets};
const AM=['يناير','فبراير','مارس','ابريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const mTxt=m=>AM[+String(m).slice(5,7)-1]+' '+String(m).slice(0,4);
const rangeMonths=(a,b)=>{const ms=[];let [y,m]=a.split('-').map(Number);const [y2,m2]=b.split('-').map(Number);while(y*12+m<=y2*12+m2&&ms.length<60){ms.push(y+'-'+String(m).padStart(2,'0'));m++;if(m>12){m=1;y++}}return ms};
const avgArr=(a,d)=>{a=a.filter(x=>x!==null&&x!==undefined);return a.length?Math.round(a.reduce((x,y)=>x+y,0)/a.length*(d?10:1))/(d?10:1):null};
const DIR_LOGO_B64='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';
function dirLogoBytes(){try{return Uint8Array.from(atob(DIR_LOGO_B64),c=>c.charCodeAt(0))}catch(e){return null}}
async function tbx(kind,title,fid){let logo=null;try{logo=new Uint8Array(await (await fetch('logo.jpg')).arrayBuffer())}catch(e){}let logo2=null;try{fid=fid||(typeof me!=='undefined'&&me&&me.facility_id)||null;const f=(typeof facs!=='undefined'&&fid&&fid!=='all')?facs.find(x=>x.id===fid):null;if(f&&f.logo_url){const im=new Image();im.crossOrigin='anonymous';await new Promise((ok,no)=>{im.onload=ok;im.onerror=no;im.src=f.logo_url});const c=document.createElement('canvas');c.width=im.naturalWidth||200;c.height=im.naturalHeight||200;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0);const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.92));logo2=new Uint8Array(await b.arrayBuffer())}}catch(e){logo2=null}if(!logo2)logo2=(fid==='all'?dirLogoBytes():null)||logo;return {hdr:true,logo2:logo2,titleBlock:true,titleLines:['محافظة مطروح','مديرية الشئون الصحية','إدارة سلامة المرضى'],title:title,signers:[kind==='c'?'مسؤول اللجان':kind==='t'?'مسؤول التدريب':'مسؤول المؤشرات','مدير إدارة سلامة المرضى','مدير مديرية مطروح'],logo:logo,logoExt:'jpeg',colW:kind==='c'?18:14}}

function dlXlsx(bytes,name){if(window.__PRN){const P=window.__PRN;window.__PRN=null;prnRender(P);return}const blob=new Blob([bytes],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;a.click();}
function prnB2U(b){if(!b)return '';let s='';const n=b.length;for(let i=0;i<n;i+=8192)s+=String.fromCharCode.apply(null,b.subarray(i,Math.min(n,i+8192)));return 'data:image/jpeg;base64,'+btoa(s)}
function prnChart(c,x){
 const li=l=>String(l).split('').reduce((a,ch)=>a*26+ch.charCodeAt(0)-64,0)-1;
 const rows=(c.rows||x.rows||[]).slice(0,c.nrows||(c.rows||x.rows||[]).length);
 const num=v=>{if(v==null||v==='')return null;const n=typeof v==='number'?v:parseFloat(String(v));return isNaN(n)?null:n};
 const hx=h=>{h=String(h||'999999').replace('#','');if(h.length===3)h=h.split('').map(z=>z+z).join('');return '#'+h};
 const wrap=(t,m)=>{const w=String(t).split(/\s+/),l=[];let cur='';w.forEach(k=>{if((cur+' '+k).trim().length>m&&cur){l.push(cur);cur=k}else cur=(cur+' '+k).trim()});if(cur)l.push(cur);return l.slice(0,3)};
 let cats,series,multi=c.kind==='multi';
 if(multi){
  cats=rows.map(r=>String(r[0]==null?'':r[0]));
  series=(c.series||[]).map(se=>({name:se.name,color:hx(se.color),vals:rows.map(r=>num(r[li(se.col)]))}));
 }else{
  const ci=li(c.catCol||'A'),vi=li(c.valCol);
  cats=rows.map(r=>String(r[ci]==null?'':r[ci]));
  const cols=(c.colors||[]);
  series=[{name:c.valTitle||'',color:'#1b4fa3',vals:rows.map(r=>num(r[vi])),cols:cols.map(hx)}];
 }
 const ymax=c.yMax||100,n=cats.length;if(!n)return '';
 const F='font-family="Tahoma,Arial"',NAVY='#16294d';
 let o,leg='';
 if(multi){
  const S=series.length,W=1000,H=335,L=50,R=990,T=18,B=H-62,gw=(R-L)/n,bw=Math.min(24,(gw*0.82)/S);
  const sy=v=>B-(Math.max(0,Math.min(v,ymax))/ymax)*(B-T);
  o='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+H+'" width="100%" style="direction:ltr;display:block">';
  for(let t=0;t<=5;t++){const v=ymax*t/5,y=sy(v);o+='<line x1="'+L+'" y1="'+y+'" x2="'+R+'" y2="'+y+'" stroke="'+(t?'#e1e6f0':'#9aa6c0')+'" stroke-width="1"/><text x="'+(L-6)+'" y="'+(y+4)+'" font-size="12" '+F+' text-anchor="end" fill="#556">'+Math.round(v)+'%</text>'}
  cats.forEach((cat,i)=>{const cx=R-(i+0.5)*gw,x0=cx-(S*bw)/2;
   series.forEach((se,si)=>{const v=se.vals[i];if(v==null)return;const xx=x0+si*bw,y=sy(v);
    o+='<rect x="'+xx.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+(bw-1.5).toFixed(1)+'" height="'+Math.max(1,B-y).toFixed(1)+'" fill="'+se.color+'" rx="2"/><text x="'+(xx+(bw-1.5)/2).toFixed(1)+'" y="'+(y-4).toFixed(1)+'" font-size="9.5" '+F+' text-anchor="middle" fill="'+NAVY+'">'+Math.round(v)+'</text>'});
   wrap(cat.replace(/^مستشفى\s*/,''),15).forEach((ln,k)=>{o+='<text x="'+cx.toFixed(1)+'" y="'+(B+20+k*16)+'" font-size="12.5" '+F+' font-weight="bold" text-anchor="middle" fill="'+NAVY+'">'+esc(ln)+'</text>'})});
  o+='</svg>';
  leg='<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:6px 18px;margin:2px 0 10px;font-size:12.5px;color:'+NAVY+'">'+series.map(se=>'<span><span style="display:inline-block;width:12px;height:12px;border-radius:3px;margin-left:6px;vertical-align:middle;background:'+se.color+'"></span>'+esc(se.name)+'</span>').join('')+'</div>';
 }else{
  const rh=c.rh||(n<=10?44:(n<=16?32:26)),bh=Math.round(rh*0.62),top=34,W=1000,labW=300,bx0=60,bx1=W-labW-10,H=top+n*rh+8;
  const sx=v=>bx1-(Math.max(0,Math.min(v,ymax))/ymax)*(bx1-bx0);
  o='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+H+'" width="100%" style="direction:ltr;display:block">';
  for(let t=0;t<=5;t++){const v=ymax*t/5,xx=sx(v);o+='<line x1="'+xx+'" y1="'+(top-8)+'" x2="'+xx+'" y2="'+(H-6)+'" stroke="'+(t?'#e1e6f0':'#9aa6c0')+'" stroke-width="1"/><text x="'+xx+'" y="'+(top-14)+'" font-size="12" '+F+' text-anchor="middle" fill="#556">'+Math.round(v)+'%</text>'}
  const se=series[0];
  cats.forEach((cat,i)=>{const y0=top+i*rh+(rh-bh)/2;
   const ls=wrap(cat,n>16?52:40).slice(0,2);
   ls.forEach((ln,k)=>{o+='<text x="'+(W-4)+'" y="'+(y0+bh/2+4-(ls.length-1)*7+k*14)+'" font-size="'+(n>16?11:12.5)+'" '+F+' text-anchor="end" fill="'+NAVY+'">'+esc(ln)+'</text>'});
   const v=se.vals[i];if(v==null)return;const col=se.cols&&se.cols[i]?se.cols[i]:se.color,xx=sx(v);
   o+='<rect x="'+xx.toFixed(1)+'" y="'+y0+'" width="'+Math.max(1,bx1-xx).toFixed(1)+'" height="'+bh+'" fill="'+col+'" rx="3"/><text x="'+(xx-5).toFixed(1)+'" y="'+(y0+bh/2+4)+'" font-size="12" '+F+' font-weight="bold" text-anchor="end" fill="'+NAVY+'">'+(Math.round(v*10)/10)+'%</text>'});
  o+='</svg>';
 }
 return '<div class="chart" style="page-break-before:always;page-break-inside:avoid;break-before:page;break-inside:avoid;margin-top:0"><div class="sh" style="page-break-after:avoid">'+esc(c.title||'')+'</div><div style="border:1px solid #d5dbe8;border-radius:8px;padding:14px 12px 10px;margin-top:8px;background:#fff">'+leg+o+'</div></div>';
}
function prnRender(P){
 if(P.rv){rvRender(P);return}
 const o=P.o||{},_w0=P.w;const w=(_w0&&!_w0.closed)?_w0:(window.open('','_blank')||null);
 const sheets=o.sheets?o.sheets.map(x=>Object.assign({},x,{title:x.title||x.sheetName})):[Object.assign({},o,{title:o.title||o.sheetName})].concat(o.detail?[Object.assign({},o.detail,{title:o.detail.title||o.detail.sheetName})]:[]);
 const cell=c=>c==null?'':(typeof c==='object'?String(c.v!=null?c.v:(c.t!=null?c.t:'')):String(c));
 const maxc=Math.max.apply(null,sheets.map(x=>(x.header||[]).length));
 const fs=maxc>20?11.5:maxc>12?10:11;const _wide=maxc>20;const _land=o.landscape===true||maxc>5;
 const tbl=x=>'<table class="d"><thead><tr>'+(x.header||[]).map(h=>'<th>'+esc(cell(h))+'</th>').join('')+'</tr></thead><tbody>'+((x.rows||[]).length?x.rows.map(r=>'<tr>'+r.map(c=>'<td>'+esc(cell(c))+'</td>').join('')+'</tr>').join(''):'<tr><td colspan="'+Math.max(1,(x.header||[]).length)+'">لا توجد بيانات</td></tr>')+'</tbody></table>';
 const head='<div class="hd"><img src="'+prnB2U(o.logo)+'" alt=""><div class="ht">'+(o.titleLines||[]).map(esc).join('<br>')+'</div><img src="'+prnB2U(o.logo2)+'" alt=""></div>';
 const sg=(o.signers&&o.signers.length)?'<div class="sg">'+o.signers.map(x=>'<div><b>'+esc(x)+'</b><div class="ln">التوقيع: ....................</div></div>').join('')+'</div>':'';
 const body=sheets.map((x,i)=>'<div class="sec'+(i?' pb':'')+'"><div class="sh">'+esc(x.title||'')+'</div>'+tbl(x)+(i===sheets.length-1?sg:'')+'</div>'+(i===0?((o.charts||(o.chart?[o.chart]:[])).map(c=>'<div class="sec pb chartsec">'+prnChart(c,x)+'</div>').join('')):'')).join('');
 const html='<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">'+(_wide?'<meta name="psm-w" content="1300">':'')+'<title>'+esc(o.title||sheets[0].title||'تقرير')+'</title><style>@page{size:A4 '+(_land?'landscape':'portrait')+';margin:8mm}'+(_wide?'.d{table-layout:fixed}.d th,.d td{padding:2px 3px;word-break:break-word}.d tr>*:first-child{width:150px;min-width:150px}':'.chart,.chartsec{page-break-inside:avoid;break-inside:avoid}')+'*{box-sizing:border-box}body{font-family:Tahoma,Arial,sans-serif;font-size:'+fs+'px;color:#111;margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}.hd{display:flex;align-items:center;justify-content:space-between;border-bottom:4px double #d9a521;padding-bottom:8px;margin-bottom:10px}.hd img{height:78px;max-width:120px;object-fit:contain}.ht{text-align:center;font-weight:700;line-height:1.7;font-size:12px}h1{text-align:center;font-size:17px;color:#fff;background:linear-gradient(90deg,#0f3270,#1b4fa3);border-radius:8px;padding:8px;margin:4px 0 10px;border-bottom:3px solid #d9a521}.sec.pb{page-break-before:always}.sh{background:#0f3270;color:#fff;padding:5px 10px;font-weight:700;border-radius:4px;margin-bottom:4px;page-break-after:avoid;font-size:13px}table.d{width:100%;max-width:100%;border-collapse:collapse;margin:3px 0;table-layout:auto}table.d th,table.d td{border:1px solid #556;padding:3px 4px;text-align:center;vertical-align:middle;white-space:pre-line;word-break:break-word;overflow-wrap:anywhere}table.d th{background:#dfe8f7}tr{page-break-inside:avoid}table.d tbody tr:nth-child(even){background:#f6f8fc}.sg{display:flex;justify-content:space-around;gap:10px;margin-top:26px;text-align:center;page-break-inside:avoid;font-size:12px}.sg>div{flex:1}.ln{margin-top:26px;color:#555}table.pg{width:100%;border:0}table.pg>thead{display:table-header-group}table.pg td.pc{border:0;padding:0}</style></head><body><table class="pg"><thead><tr><td class="pc">'+head+'</td></tr></thead><tbody><tr><td class="pc">'+(o.title?'<h1>'+esc(o.title)+'</h1>':'')+body+'</td></tr></tbody></table><script>window.onload=function(){setTimeout(function(){window.print()},500)}<\/script></body></html>';
 if(window.htmlToPdf){try{w.close()}catch(e){};try{window.htmlToPdf(html,(o.title||(sheets[0]&&sheets[0].title)||'تقرير')+'.pdf');return}catch(e){}}
 if(!w){var _fr=document.createElement('iframe');_fr.setAttribute('aria-hidden','true');_fr.style.cssText='position:fixed;left:-12000px;top:0;border:0;width:1123px;height:800px';document.body.appendChild(_fr);_fr.srcdoc=html;_fr.onload=function(){try{_fr.contentWindow.focus();_fr.contentWindow.print()}catch(e){}};return}w.document.write(html);w.document.close();
}
function rvRender(P){
 const o=P.o||{};
 const sheets=o.sheets?o.sheets.map(x=>Object.assign({},x,{title:x.title||x.sheetName})):[Object.assign({},o,{title:o.title||o.sheetName})].concat(o.detail?[Object.assign({},o.detail,{title:o.detail.title||o.detail.sheetName})]:[]);
 const cell=c=>c==null||c===''?'—':(typeof c==='object'?String(c.v!=null?c.v:(c.t!=null?c.t:'—')):String(c));
 const old=document.getElementById('psm-rv');if(old)old.remove();
 const d=document.createElement('div');d.id='psm-rv';d.dir='rtl';
 d.style.cssText='position:fixed;inset:0;z-index:9990;background:#f4f7fc;display:flex;flex-direction:column;font-family:Tahoma,Cairo,sans-serif';
 const close=()=>{d.remove();document.removeEventListener('keydown',kd);window.removeEventListener('hashchange',close)};
 const kd=e=>{if(e.key==='Escape')close()};
 document.addEventListener('keydown',kd);window.addEventListener('hashchange',close);
 let cur=0;
 const ttl=(o.titleLines||[]).filter(Boolean).slice(-1)[0]||o.title||sheets[0].title||'';
 const draw=()=>{
  const s=sheets[cur];
  d.innerHTML='<div style="background:#0f3270;color:#fff;padding:12px 16px;display:flex;align-items:center;gap:10px"><b style="font-size:16px;flex:1">👁 مراجعة — '+esc(ttl)+'</b><button id="rv_x" style="min-height:40px;padding:0 16px;border:0;border-radius:10px;background:#d4a82a;color:#0f3270;font-weight:700;font-size:15px;cursor:pointer">إغلاق ✕</button></div>'+
  (sheets.length>1?'<div style="display:flex;gap:6px;flex-wrap:wrap;padding:10px 12px;background:#fff;border-bottom:1px solid #dde5f3">'+sheets.map((x,i)=>'<button data-i="'+i+'" style="min-height:40px;padding:0 14px;border-radius:20px;border:1px solid '+(i===cur?'#0f3270':'#c9d5ec')+';background:'+(i===cur?'#0f3270':'#fff')+';color:'+(i===cur?'#fff':'#0f3270')+';font-weight:700;font-size:14px;cursor:pointer">'+esc(x.sheetName||x.title||('جدول '+(i+1)))+' ('+(x.rows||[]).length+')</button>').join('')+'</div>':'')+
  '<div style="flex:1;overflow:auto;padding:14px"><div style="font-weight:700;font-size:16px;color:#0f3270;margin-bottom:10px">'+esc(s.title||s.sheetName||'')+'</div>'+
  ((s.rows||[]).length?'<div style="overflow:auto;background:#fff;border-radius:12px;box-shadow:0 2px 10px #0f327018"><table style="width:100%;border-collapse:collapse;font-size:13.5px"><thead><tr>'+(s.header||[]).map(h=>'<th style="background:#0f3270;color:#fff;padding:8px 10px;text-align:right;white-space:nowrap">'+esc(cell(h))+'</th>').join('')+'</tr></thead><tbody>'+s.rows.map((r,ri)=>'<tr style="background:'+(ri%2?'#f7f9fd':'#fff')+'">'+r.map(c=>'<td style="padding:8px 10px;border-bottom:1px solid #edf2fb">'+esc(cell(c))+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>':'<div style="padding:30px;text-align:center;color:#6b7a99;background:#fff;border-radius:12px">لا توجد بيانات</div>')+'</div>';
  d.querySelector('#rv_x').onclick=close;
  d.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{cur=+b.dataset.i;draw()});
 };
 document.body.appendChild(d);draw();
}
async function prnRun(fn){
 const rv=!!window.__RVNEXT;window.__RVNEXT=false;
 if(rv&&!(typeof isSuper==='function'&&isSuper()))return;
 const w=rv?null:window.open('','_blank');
 window.__PRN={w:w,o:null,rv:rv};
 try{await fn()}
 catch(e){
  /* 15: لو التقرير فشل، نقفل التاب الفاضي و نقول للمستخدم بدل ما يفضل about:blank */
  try{w&&w.close()}catch(_){}
  window.__PRN=null;
  var _m='تعذر توليد التقرير'+((e&&e.message)?(': '+e.message):'، حاول مرة أخرى');
  try{ if(window.PSM_UI&&PSM_UI.alert){PSM_UI.alert(_m)} else {alert(_m)} }catch(_){ try{alert(_m)}catch(__){} }
  return;
 }
 if(window.__PRN){window.__PRN=null;try{w&&w.close()}catch(e){}}
}
window.PSM_XLSX={XB:XB,tbx:tbx,dlXlsx:dlXlsx,prnRun:prnRun};
const INC_TYPES=[['fall','سقوط'],['medication','دواء'],['infection','عدوى'],['equipment','جهاز'],['near_miss','حادث وشيك'],['other','أخرى']];
const PIE_COLORS=['#1b4fa3','#d9a521','#1a8f4c','#c0392b','#7b3fa0','#16a2b8','#e67e22','#6c757d','#e84393','#2d3436'];
function pieSvg(items,size){
 const tot=items.reduce((a,x)=>a+x.n,0);if(!tot)return '';
 const r=size/2-4,cx=size/2,cy=size/2;let a0=-Math.PI/2;
 let o='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+size+' '+size+'" width="'+size+'" height="'+size+'" style="max-width:100%;height:auto">';
 items.forEach((x,i)=>{if(!x.n)return;const col=PIE_COLORS[i%PIE_COLORS.length],fr=x.n/tot;
  if(fr>=0.9999){o+='<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+col+'"/><text x="'+cx+'" y="'+(cy+6)+'" text-anchor="middle" font-size="18" font-weight="700" fill="#fff" font-family="Tahoma,Arial">100%</text>';return}
  const a1=a0+fr*2*Math.PI,x0=cx+r*Math.cos(a0),y0=cy+r*Math.sin(a0),x1=cx+r*Math.cos(a1),y1=cy+r*Math.sin(a1);
  o+='<path d="M'+cx+' '+cy+' L'+x0.toFixed(2)+' '+y0.toFixed(2)+' A'+r+' '+r+' 0 '+(fr>.5?1:0)+' 1 '+x1.toFixed(2)+' '+y1.toFixed(2)+' Z" fill="'+col+'" stroke="#fff" stroke-width="2"/>';
  if(fr>=0.05){const am=(a0+a1)/2;o+='<text x="'+(cx+r*.64*Math.cos(am)).toFixed(1)+'" y="'+(cy+r*.64*Math.sin(am)+5).toFixed(1)+'" text-anchor="middle" font-size="14" font-weight="700" fill="#fff" font-family="Tahoma,Arial">'+(Math.round(fr*1000)/10)+'%</text>'}
  a0=a1});
 return o+'</svg>';
}
function pieLegend(items){
 const tot=items.reduce((a,x)=>a+x.n,0);
 return '<table style="border-collapse:collapse;min-width:260px"><thead><tr><th style="padding:5px 8px;text-align:right">المستشفى</th><th style="padding:5px 8px">العدد</th><th style="padding:5px 8px">النسبة</th></tr></thead><tbody>'+items.map((x,i)=>'<tr><td style="padding:5px 8px;text-align:right"><span style="display:inline-block;width:12px;height:12px;border-radius:3px;margin-left:6px;vertical-align:middle;background:'+PIE_COLORS[i%PIE_COLORS.length]+';-webkit-print-color-adjust:exact;print-color-adjust:exact"></span>'+esc(x.name)+'</td><td style="padding:5px 8px;text-align:center;font-weight:700">'+x.n+'</td><td style="padding:5px 8px;text-align:center">'+(tot?Math.round(x.n/tot*1000)/10:0)+'%</td></tr>').join('')+'<tr style="font-weight:700"><td style="padding:5px 8px;text-align:right">الإجمالي</td><td style="padding:5px 8px;text-align:center">'+tot+'</td><td style="padding:5px 8px;text-align:center">100%</td></tr></tbody></table>';
}
async function incPieFill(){
 const box=$('#inc_pie');if(!box)return;
 try{
  const act=facs.filter(f=>f.status!=='archived');
  const cs=await Promise.all(act.map(async f=>{const r=await sb.from('incidents').select('*',{count:'exact',head:true}).eq('facility_id',f.id);return {name:f.name_ar,n:r.count||0}}));
  const items=cs.filter(x=>x.n>0).sort((a,b)=>b.n-a.n);
  if(!$('#inc_pie'))return;
  const tot=items.reduce((a,x)=>a+x.n,0);
  box.innerHTML=items.length?'<div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap;margin-bottom:10px"><div style="font-weight:800;color:#0f3270;font-size:17px">حصة كل مستشفى من الأحداث العارضة</div><div style="color:#6b7a99;font-size:13px">الإجمالي: <b style="color:#0f3270">'+tot+'</b> حدث · '+items.length+' مستشفى</div></div><div style="display:flex;gap:26px;align-items:center;flex-wrap:wrap;justify-content:center"><div style="width:300px;max-width:100%">'+pieSvg(items,300)+'</div><div style="overflow:auto;flex:1;min-width:260px">'+pieLegend(items)+'</div></div><div style="text-align:center;color:#6b7a99;font-size:12.5px;margin-top:8px">استخدم السهمين حول اسم المنشأة لعرض مستشفى واحد في الجدول · ٥٠ حدثًا في الصفحة</div>':'<div style="color:#6b7a99">لا توجد أحداث مسجلة</div>';
 }catch(e){box.innerHTML='<div style="color:#c0392b">تعذر تحميل الرسم</div>'}
}
async function incAggXls(mode){
 let pw=null;if(mode==='print'){pw=window.open('','_blank');if(!pw){alert('اسمح بالنوافذ المنبثقة');return}}
 const btn=$(mode==='print'?'#inc_prn':'#inc_exp');const _t=btn&&btn.textContent;if(btn){btn.disabled=true;btn.textContent='جاري التصدير...'}
 try{
  let all=[];const STEP=1000;let off=0;
  for(;;){const {data,error}=await sb.from('incidents').select('facility_id,status,created_at,details').order('created_at',{ascending:true}).range(off,off+STEP-1);if(error){alert('تعذر التحميل');return}all=all.concat(data||[]);if(!data||data.length<STEP)break;off+=STEP;if(off>20000)break}
  const facRows={};
  facs.forEach(f=>{facRows[f.id]={name:f.name_ar,types:{},open:0,in_progress:0,closed:0,overdue:0,unspecified:0,total:0}});
  const byMonth={},byType={};
  all.forEach(r=>{const d=r.details||{};const t=INC_TYPES.some(x=>x[0]===d.type)?d.type:'other';
   const fr=facRows[r.facility_id]||(facRows[r.facility_id]={name:facName(r.facility_id),types:{},open:0,in_progress:0,closed:0,overdue:0,unspecified:0,total:0});
   fr.types[t]=(fr.types[t]||0)+1;fr.total++;if(fr[r.status]!==undefined)fr[r.status]++;
   const m=String(r.created_at).slice(0,7);const mr=byMonth[m]||(byMonth[m]={types:{},total:0});mr.types[t]=(mr.types[t]||0)+1;mr.total++;
   byType[t]=(byType[t]||0)+1});
  const thead=['المنشأة',...INC_TYPES.map(x=>x[1]),'الإجمالي','مفتوح','قيد التنفيذ','مغلق','متأخر','غير محدد'];
  const frows=Object.values(facRows).filter(f=>f.total>0).sort((a,b)=>b.total-a.total).map(f=>[f.name,...INC_TYPES.map(x=>f.types[x[0]]||0),f.total,f.open,f.in_progress,f.closed,f.overdue,f.unspecified]);
  const tot=['الإجمالي',...INC_TYPES.map(x=>byType[x[0]]||0),all.length,all.filter(r=>r.status==='open').length,all.filter(r=>r.status==='in_progress').length,all.filter(r=>r.status==='closed').length,all.filter(r=>r.status==='overdue').length,all.filter(r=>r.status==='unspecified').length];
  const shareItems=Object.values(facRows).filter(f=>f.total>0).sort((a,b)=>b.total-a.total).map(f=>({name:f.name,n:f.total}));
  frows.push(tot);
  const mrows=Object.keys(byMonth).sort().reverse().map(m=>[mTxt(m),...INC_TYPES.map(x=>byMonth[m].types[x[0]]||0),byMonth[m].total]);
  mrows.push(['الإجمالي',...INC_TYPES.map(x=>byType[x[0]]||0),all.length]);
  const trows=INC_TYPES.map(x=>[x[1],byType[x[0]]||0,all.length?Math.round((byType[x[0]]||0)/all.length*100):0]);
  if(mode==='print'){
   const base=location.origin+location.pathname.replace(/[^\/]*$/,'');
   const tbl=(h,rows)=>'<table><thead><tr>'+h.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map((r,i)=>'<tr'+(i===rows.length-1?' class="tt"':'')+'>'+r.map(c=>'<td>'+esc(String(c))+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
   const sec=(t,h,rows,pb)=>'<div class="sec'+(pb?' pb':'')+'"><div class="sh">'+t+'</div>'+tbl(h,rows)+'</div>';
   const sg='<div class="sg"><div><b>مسؤول سلامة المرضى</b><div class="ln">التوقيع: ....................</div></div><div><b>مدير إدارة سلامة المرضى</b><div class="ln">التوقيع: ....................</div></div><div><b>مدير مديرية مطروح</b><div class="ln">التوقيع: ....................</div></div></div>';
   const head='<div class="hd"><img src="'+base+'logo.webp" alt=""><div class="ht">محافظة مطروح<br>مديرية الشئون الصحية<br>إدارة سلامة المرضى</div><img src="data:image/jpeg;base64,'+DIR_LOGO_B64+'" alt=""></div>';
   const html='<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>تقرير OVR مجمع - كل المنشآت</title><style>@page{size:A4 landscape;margin:10mm}*{box-sizing:border-box}body{font-family:Tahoma,Arial,sans-serif;font-size:11.5px;color:#111;margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}.hd{display:flex;align-items:center;justify-content:space-between;border-bottom:4px double #d9a521;padding-bottom:8px;margin-bottom:10px}.hd img{height:78px;max-width:120px;object-fit:contain}.ht{text-align:center;font-weight:700;line-height:1.7}h1{text-align:center;font-size:18px;color:#fff;background:linear-gradient(90deg,#0f3270,#1b4fa3);border-radius:8px;padding:8px;margin:4px 0 10px;border-bottom:3px solid #d9a521}.sec{margin:10px 0}.sec.pb{page-break-before:always}.sh{background:#0f3270;color:#fff;padding:5px 10px;font-weight:700;border-radius:4px;margin-bottom:4px;page-break-after:avoid}table{width:100%;max-width:100%;border-collapse:collapse;margin:3px 0;table-layout:auto}th,td{border:1px solid #556;padding:3px 4px;text-align:center;word-break:break-word;overflow-wrap:anywhere}th{background:#dfe8f7}tr{page-break-inside:avoid}tbody tr:nth-child(even){background:#f6f8fc}tr.tt td{font-weight:700;background:#e9eefb}.sg{display:flex;justify-content:space-around;gap:10px;margin-top:26px;text-align:center;page-break-inside:avoid}.sg>div{flex:1}.ln{margin-top:26px;color:#555}</style></head><body>'+
    '<table style="border:0;width:100%"><thead><tr><td style="border:0;padding:0;background:none">'+head+'</td></tr></thead><tbody><tr><td style="border:0;padding:0;background:none"><h1>تقرير مجمع للأحداث العارضة (OVR) بجميع المنشآت</h1>'+
    '<div class="sec" style="page-break-inside:avoid"><div class="sh">حصة كل مستشفى من الأحداث العارضة</div><div style="display:flex;gap:30px;align-items:center;justify-content:center;margin:10px 0"><div style="width:260px">'+pieSvg(shareItems,260)+'</div><div style="font-size:12.5px">'+pieLegend(shareItems)+'</div></div></div>'+sec('الأحداث العارضة مجمعة بالمنشأة',thead,frows,true)+sec('الأحداث العارضة مجمعة بالشهر - جميع المنشآت',['الشهر',...INC_TYPES.map(x=>x[1]),'الإجمالي'],mrows,true)+sec('الأحداث العارضة مجمعة بالنوع - جميع المنشآت',['النوع','العدد','النسبة %'],trows.map(r=>[r[0],r[1],r[2]+'%']),true)+sg+
    '</td></tr></tbody></table><script>window.onload=function(){setTimeout(function(){window.print()},500)}<\/script></body></html>';
   if(window.htmlToPdf){try{window.htmlToPdf(html,'تقرير مجمع للأحداث العارضة - كل المنشآت.pdf').catch(()=>{});return}catch(e){}}
   pw.document.write(html);pw.document.close();return;
  }
  const PX=window.PSM_XLSX;
  const tb=await PX.tbx('c','تقرير مجمع للأحداث العارضة (OVR) بجميع المنشآت','all');
  tb.signers=['مسؤول سلامة المرضى','مدير إدارة سلامة المرضى','مدير مديرية مطروح'];
  PX.dlXlsx(PX.XB.buildSheets({titleLines:tb.titleLines,signers:tb.signers,logo:tb.logo,logo2:tb.logo2,hdr:tb.hdr,logoExt:tb.logoExt,colW:12,sheets:[
   {sheetName:'حصة المنشآت',title:'حصة كل مستشفى من الأحداث العارضة',header:['المنشأة','عدد الأحداث','النسبة %'],rows:[...shareItems.map(x=>[x.name,x.n,all.length?Math.round(x.n/all.length*1000)/10:0]),['الإجمالي',all.length,100]],col1W:30,colW:16},
   {sheetName:'بالمنشأة',title:'الأحداث العارضة مجمعة بالمنشأة',header:thead,rows:frows,col1W:26,colW:9},
   {sheetName:'بالشهر',title:'الأحداث العارضة مجمعة بالشهر - جميع المنشآت',header:['الشهر',...INC_TYPES.map(x=>x[1]),'الإجمالي'],rows:mrows,col1W:18,colW:11},
   {sheetName:'بالنوع',title:'الأحداث العارضة مجمعة بالنوع - جميع المنشآت',header:['النوع','العدد','النسبة %'],rows:trows,col1W:22,colW:14}
  ]}),'تقرير OVR مجمع - كل المنشآت.xlsx');
 }finally{if(btn){btn.disabled=false;btn.textContent=_t}}
}
function mk(table,m){
 PAGES[m.r]=async function(){
  await loadFacs();
  const hq=isHQ();
  const st=PAGES['_st_'+m.r]=PAGES['_st_'+m.r]||{fac:(table==='incidents'&&hq)?'':((me&&me.facility_id)||'all')};
  let data=[],error=null;
  if(table==='incidents'){
   st.ps=st.ps||50;st.pg=st.pg||0;
   if(!st.fac){data=[];st.total=0}
   else{
   let qq=sb.from(table).select('*',{count:'exact'}).order('created_at',{ascending:false}).range(st.pg*st.ps,st.pg*st.ps+st.ps-1);
   if(st.fac&&st.fac!=='all')qq=qq.eq('facility_id',st.fac);
   const r=await qq;data=r.data||[];error=r.error;st.total=(r&&typeof r.count==='number')?r.count:data.length;
   }
  }else{
   const r=await sb.from(table).select('*').order('created_at',{ascending:false}).limit(300);
   data=r.data;error=r.error;
  }
  const rows=data||[];
  const incHead=table==='incidents'&&hq?`<div class="card" id="inc_pie" style="margin:0 0 12px"><span style="color:#6b7a99">جارٍ تحميل الرسم…</span></div><div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin:0 0 10px"><label style="font-weight:700;display:flex;gap:6px;align-items:center">المنشأة: <button class="btn sm ghost" id="inc_prevf" title="السابق">▶</button><select id="inc_f"><option value="" ${st.fac?'':'selected'}>اختر مستشفى…</option>${facs.filter(f=>f.status!=='archived').map(f=>`<option value="${f.id}" ${f.id===st.fac?'selected':''}>${esc(f.name_ar)}</option>`).join('')}</select><button class="btn sm ghost" id="inc_nextf" title="التالي">◀</button></label><button class="btn sm gold" id="inc_exp">تصدير Excel مجمع لكل المنشآت</button><button class="btn sm" id="inc_prn">طباعة / PDF</button></div>`:'';
  $('#main').innerHTML=title(m.icon+' '+m.name,CAN_W()?`<button class="btn gold" id="q_new">+ جديد</button>`:'')+(m.note?`<div class="err" style="margin:0 0 10px">${m.note}</div>`:'')+incHead+
  (table==='incidents'&&!st.fac?`<div class="card" style="padding:24px;text-align:center;color:#6b7a99"><div style="font-size:15px;font-weight:800;color:#0f3270;margin-bottom:6px">اختر مستشفى لعرض الحوادث</div><div style="font-size:13px">استخدم السهمين ▶ ◀ حول اسم المنشأة أو القائمة المنسدلة. الرسم أعلاه يوضح حصة كل مستشفى من الأحداث.</div></div>`:`<div class="card" style="overflow:auto"><table class="t"><thead><tr><th>العنوان</th><th>المنشأة</th><th>الحالة</th><th>التاريخ</th></tr></thead><tbody>${error?'<tr><td colspan=4>تعذر التحميل</td></tr>':rows.length?rows.map(r=>`<tr data-id="${r.id}" style="cursor:pointer"><td>${esc(r.title)}</td><td>${esc(facName(r.facility_id))}</td><td>${ST[r.status]||esc(r.status)}</td><td>${PSM_DMY.disp(r.created_at)}</td></tr>`).join(''):'<tr><td colspan=4>لا توجد سجلات</td></tr>'}</tbody></table></div>`)+(table==='incidents'&&(st.total||0)>(st.ps||50)?`<div style="display:flex;gap:10px;justify-content:center;align-items:center;margin:10px 0"><button class="btn sm ghost" id="inc_prev" ${st.pg<=0?'disabled':''}>السابق</button><span style="font-size:13px;color:#445">صفحة ${st.pg+1} من ${Math.max(1,Math.ceil((st.total||0)/(st.ps||50)))} · ${st.total} حدث</span><button class="btn sm ghost" id="inc_next" ${((st.pg+1)*(st.ps||50))>=(st.total||0)?'disabled':''}>التالي</button></div>`:'');
  const edit=r=>{const d=(r&&r.details)||{};
   openModal(`<h3>${r?'تعديل':'جديد'} - ${m.name}</h3>`+facSel(r&&r.facility_id,table==='incidents'&&!r)+`<div class="f"><label>العنوان</label><input id="q_title" value="${esc(r&&r.title)}"></div>`+m.fields.map(f=>inp(f,d[f[0]])).join('')+`<div class="f"><label>الحالة</label><select id="q_status">${S_OPTS.map(x=>`<option value="${x[0]}" ${r&&r.status===x[0]?'selected':''}>${x[1]}</option>`).join('')}</select></div>`+
   `<div class="mfoot${table==='incidents'?' mfoot-in':''}"><div class="err" id="q_err" style="margin:0;flex:1 1 130px"></div><button class="btn gold" id="q_save">حفظ</button> `+(r&&r.id?`<button class="btn sm ghost" id="q_files">الملفات</button>`:'')+`</div>`);
   $('#q_save').onclick=async()=>{const t=$('#q_title').value.trim();if(!t){$('#q_err').textContent='اكتب العنوان';return}
    if(!$('#q_fac').value){$('#q_err').textContent='اختر المنشأة';return}
    const det={};m.fields.forEach(f=>det[f[0]]=$('#q_'+f[0]).value);
    const row={facility_id:$('#q_fac').value,title:t,status:$('#q_status').value,details:det,updated_at:new Date().toISOString()};
    const res=r?await sb.from(table).update(row).eq('id',r.id):await sb.from(table).insert(row);
    if(res.error){$('#q_err').textContent=saveErr(res.error);return}closeModal();PAGES[m.r]()};
   const bf=$('#q_files');if(bf)bf.onclick=()=>filesFor(table,r);
  };
  const nb=$('#q_new');if(nb)nb.onclick=()=>edit(null);
  const incF=$('#inc_f');if(incF)incF.onchange=e=>{st.fac=e.target.value;st.pg=0;PAGES[m.r]()};
  const incPg=$('#inc_prev');if(incPg)incPg.onclick=()=>{if(st.pg>0){st.pg--;PAGES[m.r]()}};
  const incN=$('#inc_next');if(incN)incN.onclick=()=>{st.pg++;PAGES[m.r]()};
  const stepF=d=>{const act=facs.filter(f=>f.status!=='archived');let i=act.findIndex(f=>f.id===st.fac);if(i<0)i=d>0?-1:0;i=(i+d+act.length)%act.length;st.fac=act[i].id;st.pg=0;PAGES[m.r]()};
  const incPF=$('#inc_prevf');if(incPF)incPF.onclick=()=>stepF(-1);
  const incNF=$('#inc_nextf');if(incNF)incNF.onclick=()=>stepF(1);
  const incX=$('#inc_exp');if(incX)incX.onclick=()=>incAggXls();const incP=$('#inc_prn');if(incP)incP.onclick=()=>incAggXls('print');if($('#inc_pie'))incPieFill();
  document.querySelectorAll('#main tr[data-id]').forEach(tr=>tr.onclick=()=>edit(rows.find(x=>x.id===tr.dataset.id)));
 };
}
Object.entries(MODS).forEach(([t,m])=>mk(t,m));

/* ---- files: bytes go to Google Drive when configured, else Supabase Storage (private bucket) ---- */
const MAXB=20*1024*1024;
const BUCKET='qfiles';
let FLIST=[];
function qfAsk(mo,hosp){
 return new Promise(res=>{
  const e2=v=>String(v==null?'':v).replace(/[<>&]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;'}[c]));
  const d=document.createElement('div');
  d.style.cssText='position:fixed;inset:0;background:rgba(15,25,45,.55);z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px';
  d.innerHTML='<div style="background:#fff;border-radius:14px;max-width:430px;width:100%;padding:18px;box-shadow:0 10px 30px rgba(0,0,0,.25)"><div style="text-align:center;margin-bottom:8px"><img src="ico-oh.png?v=20261206ao" alt="" style="width:104px;height:104px;display:inline-block;object-fit:contain"></div><div style="font-size:15px;line-height:1.9;color:#223">تحذير: هتحذف الملف نهائيًا. متأكد؟</div><div style="display:flex;gap:10px;margin-top:16px"><button id="qf_ok" type="button" style="background:#c0392b;color:#fff;border:0;border-radius:10px;padding:10px 16px;font-weight:700">تأكيد الحذف</button><button id="qf_no" type="button" style="background:#eef2f8;color:#223;border:0;border-radius:10px;padding:10px 16px;font-weight:700">إلغاء</button></div></div>';
  document.body.appendChild(d);
  const done=v=>{try{d.remove()}catch(e){};res(v)};
  d.querySelector('#qf_ok').onclick=()=>done(true);
  d.querySelector('#qf_no').onclick=()=>done(false);
  d.onclick=ev=>{if(ev.target===d)done(false)};
 });
}
async function qfDel(id){
 const g=await sb.from('qfiles').select('id,facility_id,details,created_at,drive_file_id,file_name,category').eq('id',id).maybeSingle();
 const row=g.data||{};
 const mo=mLabelOf((row.details&&row.details.month)||(row.created_at?String(row.created_at).slice(0,7):''));
 const hosp=typeof facName==='function'?facName(row.facility_id):'';
 if(!await qfAsk(mo,hosp))return false;
 let tr='',rec=false;
 if(row.drive_file_id){
  try{
   const {data:{session}}=await sb.auth.getSession();
   const res=await fetch(DRIVE_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({op:'sp_trash_files',token:session.access_token,ids:[row.drive_file_id]})});
   const jr=await res.json();
   if(!jr||!jr.ok){alert('تعذر حذف الملف من سلة المحذوفات ('+((jr&&jr.e)||'')+') — لم يُحذف السجل');return false}
   tr=jr.files>0?'الملف اتحذف نهائيًا':'الملف مش موجود أصلًا';
   rec=!!(jr.records||jr.audits);
  }catch(e){alert('تعذر حذف الملف — لم يُحذف السجل');return false}
 }else{tr='مفيش ملف محفوظ'}
 const r=await sb.from('qfiles').delete().eq('id',id);
 if(r.error){alert('اتحذف الملف لكن تعذر حذف السجل: '+r.error.message);return false}
 const out=[tr];if(rec)out.push('واتشال السجل المرتبط');out.push('واتشال سجل الملف');
 alert('تم: '+out.join(' · '));
 return true
}
window.PSM_QF_DEL=qfDel;
async function filesFor(table,rec){
 const {data}=await sb.from('qfiles').select('*').eq('link_table',table).eq('link_id',rec.id).order('created_at',{ascending:false});
 FLIST=data||[];
 openModal(`<h3>ملفات: ${esc(rec.title)}</h3>`+(FLIST.map((f,i)=>`<div style="padding:6px 0;border-bottom:1px solid #edf2fb">${!CAN_MIN()?'<span>✔ ملف مرفوع</span>':`<div style="display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap"><span style="word-break:break-all">${esc(f.file_name||f.title)}</span>${dlb('تحميل','data-i="'+i+'"')}${canDlPlan()?dlb('حذف','data-d="'+f.id+'"'):''}</div>`}</div>`).join('')||'<p>لا توجد ملفات</p>')+(CAN_W()?`<div class="f"><label>رفع ملف (حتى 20 ميجا، بدون بيانات مرضى)</label>${fileIn('q_file')}</div><div class="err" id="q_ferr"></div><button class="btn gold" id="q_up">رفع</button>`:''));
 const b=$('#q_up');if(b)b.onclick=()=>upload(table,rec);
 document.querySelectorAll('#mb button[data-i]').forEach(a=>a.onclick=async e=>{e.preventDefault();await dl(FLIST[+a.dataset.i])});
 document.querySelectorAll('#mb button[data-d]').forEach(a=>a.onclick=async e=>{e.preventDefault();if(await qfDel(a.dataset.d)){await filesFor(table,rec)}});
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
   const j=await res.json();if(!j.ok){alert(j.e==='role'?'غير مسموح لك بفتح هذا الملف':'تعذر فتح الملف');return}
   const bin=atob(j.data),u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
   let u8b=u8;try{if(window.PEXL)u8b=await window.PEXL.fix(f,u8,j.name)}catch(e){}
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([u8b],{type:j.mime}));a.download=j.name;a.click();return;
  }
  alert('تعذر فتح الملف');
 }catch(e){alert('تعذر فتح الملف')}
}
async function viewFile(f){
 try{
  if(!(f.drive_file_id&&DRIVE_URL)||!/^image\//.test(f.mime||'')){await dl(f);return}
  const {data:{session}}=await sb.auth.getSession();
  const res=await fetch(DRIVE_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({op:'get',token:session.access_token,fid:f.drive_file_id})});
  const j=await res.json();if(!j.ok){alert(j.e==='role'?'غير مسموح لك بفتح هذا الملف':'تعذر فتح الملف');return}
  const bin=atob(j.data),u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
  const url=URL.createObjectURL(new Blob([u8],{type:j.mime}));
  openModal(`<h3>${esc(j.name||'')}</h3><img id="vf_img" src="${url}" style="max-width:100%;border-radius:8px"><p><a class="dlb" href="${url}" download="${esc(j.name||'file')}">${DLI}<span>تحميل</span></a></p>`);
 }catch(e){alert('تعذر فتح الملف')}
}
async function putFile(table,rec,f,msg,cat){
 if(!f){msg('اختر ملفاً');return false}
 if(table==='committee_scores'){const _pd=await sb.from('qfiles').select('id').eq('category','committee_scores').eq('facility_id',rec.facility_id).eq('link_id',rec.id).eq('status','pending').limit(1);if(_pd&&_pd.data&&_pd.data.length){msg('فيه طلب استبدال معلق لنفس المحضر بالفعل — استنى موافقة السوبر أو الماستر');return false}}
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
   const res=await fetch(DRIVE_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({token:session.access_token,facility_id:rec.facility_id,section:(table==='committee_scores'?'اللجان الطبية':table==='kpi_files'?'مؤشرات سلامة المرضى':(MODS[table]&&MODS[table].name)||table),layout:(table==='committee_scores'||table==='kpi_files'||table==='policies')?'section_first':undefined,path:table==='committee_scores'?[rec.month,CNAME[rec.committee]||rec.committee]:table==='kpi_files'?[rec.month]:table==='policies'?[rec.code]:undefined,name:f.name,mime,data:b64})});
   const j=await res.json();
   if(!j.ok){msg('تعذر الرفع');return false}
   ins=await sb.from('qfiles').insert({facility_id:rec.facility_id,title:f.name,file_name:f.name,mime,size_bytes:f.size,drive_file_id:j.id,drive_url:j.url,link_table:table,link_id:rec.id,category:cat||table,details:(table==='committee_scores'?{month:rec.month||'',committee:rec.committee||''}:{})});
  }else{
   const up=await sb.storage.from(BUCKET).upload(path,f,{contentType:mime,upsert:false});
   if(up.error){msg('تعذر الرفع: '+(up.error.message||''));return false}
   ins=await sb.from('qfiles').insert({facility_id:rec.facility_id,title:f.name,file_name:f.name,mime,size_bytes:f.size,storage_path:path,link_table:table,link_id:rec.id,category:cat||table,details:(table==='committee_scores'?{month:rec.month||'',committee:rec.committee||''}:{})});
   if(ins.error){await sb.storage.from(BUCKET).remove([path]);msg('تعذر تسجيل الملف');return false}
  }
  if(ins&&ins.error){msg('تم الرفع لكن تعذر تسجيله');return false}
  msg('تم رفع المحضر');
  return true;
 }catch(e){msg('تعذر الرفع');return false}
}
async function upload(table,rec){
 const f=pickFile('q_file'),er=$('#q_ferr');
 if(!f){er.textContent='اختر ملفاً';return}
 if(await putFile(table,rec,f,t=>er.textContent=t))filesFor(table,rec);
}
/*POLBLOCK*/
/* ---- policies: upload a policy file against a hospital + GAHAR standard code (versions kept) ---- */
let POLSTD=null;
const POLCH=['APC','PCC','ACT','ICD','CSS','DAS','SAS','MMS','EFS','IPC','OGM','CAI','WFM','IMT','QPI','ATH'];
const polChap=d=>String((d&&(d.standard_code||d.code))||'').split('.')[0].trim().toUpperCase();
async function polLoadStd(){
 const a=await sb.from('gahar_chapters').select('code,name_ar,sort_order').order('sort_order');
 const nm={};(a.data||[]).forEach(c=>{const k=String(c.code||'').toUpperCase();if(!nm[k]&&c.name_ar)nm[k]=c.name_ar});
 POLSTD=POLCH.map(c=>({code:c,text:nm[c]||'',chap:c,chapName:nm[c]||''}));
 return POLSTD;
}
function codeBox(id,val,withAll){
 return `<div class="cbx" id="${id}" style="position:relative"><div style="display:flex;gap:4px"><input class="cbx_i" autocomplete="off" placeholder="${withAll?'كل الفصول':'اختر الفصل'}" value="${esc(val||'')}" style="flex:1"><button type="button" class="btn sm ghost cbx_b" style="padding:0 10px">▼</button></div><div class="cbx_l" style="display:none;position:absolute;z-index:60;right:0;left:0;max-height:260px;overflow:auto;background:#fff;border:1px solid #cfd8ea;border-radius:8px;box-shadow:0 6px 18px rgba(0,0,0,.15)"></div></div>`;
}
function wireCodeBox(id,onPick,withAll){
 const root=document.getElementById(id),inp=root.querySelector('.cbx_i'),lst=root.querySelector('.cbx_l'),btn=root.querySelector('.cbx_b');
 const draw=q=>{
  q=(q||'').trim().toLowerCase();let h='',last='',n=0;
  if(withAll)h+=`<div class="cbx_o" data-c="" style="padding:7px 10px;cursor:pointer;color:#667">كل الفصول</div>`;
  (POLSTD||[]).forEach(s=>{
   if(q&&!(s.code.toLowerCase().includes(q)||s.text.toLowerCase().includes(q)))return;
   h+=`<div class="cbx_o" data-c="${esc(s.code)}" style="padding:8px 10px;cursor:pointer;border-bottom:1px solid #f0f3fa"><b>${esc(s.code)}</b> <span style="color:#556;font-size:13px">- ${esc(s.text)}</span></div>`;n++;
  });
  if(!n)h+='<div style="padding:10px;color:#889">لا توجد نتائج</div>';
  lst.innerHTML=h;
  lst.querySelectorAll('.cbx_o').forEach(o=>o.onmousedown=e=>{e.preventDefault();const c=o.dataset.c;inp.value=c;lst.style.display='none';onPick(c)});
 };
 const open=q=>{draw(q);lst.style.display='block'};
 inp.onfocus=()=>open('');
 inp.oninput=()=>{open(inp.value);const ex=(POLSTD||[]).find(s=>s.code.toLowerCase()===inp.value.trim().toLowerCase());onPick(ex?ex.code:'')};
 inp.onblur=()=>setTimeout(()=>{lst.style.display='none';const ex=(POLSTD||[]).find(s=>s.code.toLowerCase()===inp.value.trim().toLowerCase());if(ex)inp.value=ex.code;else if(!withAll||inp.value.trim()){}},150);
 btn.onclick=()=>{if(lst.style.display==='block')lst.style.display='none';else{inp.value&&!(POLSTD||[]).some(s=>s.code===inp.value)?open(inp.value):open('');}};
}
PAGES.pol=async function(){
  var __tok=(window.PSM_NAV?window.PSM_NAV.seq:0); /* منع كتابة صفحة قديمة بعد التنقل */
 await loadFacs();
 if(!POLSTD)await polLoadStd();else polLoadStd();
 const {data,error}=await sb.from('policies').select('*').order('created_at',{ascending:false}).limit(1000);
 const rows=data||[];
 const ids=rows.map(r=>r.id);
 let files=[],users={};
 if(ids.length){const f=await sb.from('qfiles').select('*').eq('link_table','policies').in('link_id',ids);files=f.data||[];
  const uids=[...new Set(rows.map(r=>r.created_by).filter(Boolean))];if(uids.length){const u=await sb.from('profiles').select('id,full_name').in('id',uids);(u.data||[]).forEach(x=>users[x.id]=x.full_name)}}
 const fileOf=id=>files.find(f=>f.link_id===id);
 const latest={};rows.forEach(r=>{const k=r.facility_id+'|'+polChap(r.details);if(!latest[k]||new Date(r.created_at)>new Date(latest[k].created_at))latest[k]=r});
 const st=PAGES._pol=PAGES._pol||{fac:'',code:'',q:'',last:false};
 const hq=isHQ();
 if(window.PSM_STALE&&window.PSM_STALE(__tok))return;
 $('#main').innerHTML=title('📄 السياسات والإجراءات',CAN_W()?'<button class="btn gold" id="pl_new">+ رفع سياسة</button>':'')+
  `<div class="card" style="margin-bottom:10px;display:flex;gap:12px;flex-wrap:wrap;align-items:end">${hq?`<div class="f" style="margin:0"><label>المنشأة</label><select id="pl_f"><option value="">كل المنشآت</option>${facs.map(f=>`<option value="${f.id}" ${f.id===st.fac?'selected':''}>${esc(f.name_ar)}</option>`).join('')}</select></div>`:''}<div class="f" style="margin:0;min-width:230px"><label>الفصل</label>${codeBox('pl_cb',st.code,true)}</div><div class="f" style="margin:0;flex:1;min-width:160px"><label>بحث</label><input id="pl_q" placeholder="عنوان السياسة أو الكود" value="${esc(st.q)}"></div><label style="font-size:13px"><input type="checkbox" id="pl_l" ${st.last?'checked':''}> الأحدث فقط</label></div><div id="pl_t"></div>`;
 const draw=()=>{
  const q=st.q.trim().toLowerCase();
  const list=rows.filter(r=>{const d=r.details||{};return (!st.fac||r.facility_id===st.fac)&&(!st.code||polChap(d)===st.code)&&(!st.last||latest[r.facility_id+'|'+polChap(d)]===r)&&(!q||(r.title+' '+polChap(d)+' '+facName(r.facility_id)).toLowerCase().includes(q))});
  $('#pl_t').innerHTML=`<div class="card" style="overflow:auto"><table class="t"><thead><tr><th>المنشأة</th><th>الفصل</th><th>عنوان السياسة</th><th>الإصدار</th><th>الحالة</th><th>رفعها</th><th>التاريخ</th><th>الملف</th></tr></thead><tbody>${error?'<tr><td colspan=8>تعذر التحميل</td></tr>':list.length?list.map(r=>{const d=r.details||{},f=fileOf(r.id),isL=latest[r.facility_id+'|'+polChap(d)]===r;return `<tr><td>${esc(facName(r.facility_id))}</td><td><b>${esc(polChap(d)||'-')}</b></td><td>${esc(r.title)}</td><td>${esc(d.version_no||'')}</td><td>${isL?'<span style="color:#1a8f4c;font-weight:700">الأحدث</span>':'<span style="color:#889">إصدار سابق</span>'}</td><td>${esc(users[r.created_by]||'')}</td><td>${PSM_DMY.disp(r.created_at)}</td><td>${f?(CAN_MIN()?dlb('تحميل','data-f="'+f.id+'"'):'<span style="color:#1e8449">✔ ملف مرفوع</span>'):'-'}</td></tr>`}).join(''):'<tr><td colspan=8>لا توجد سياسات</td></tr>'}</tbody></table></div>`;
  document.querySelectorAll('#pl_t button[data-f]').forEach(a=>a.onclick=async e=>{e.preventDefault();await dl(files.find(x=>x.id===a.dataset.f))});
 };
 draw();
 wireCodeBox('pl_cb',c=>{st.code=c;draw()},true);
 const fs=$('#pl_f');if(fs)fs.onchange=e=>{st.fac=e.target.value;draw()};
 $('#pl_q').oninput=e=>{st.q=e.target.value;draw()};
 $('#pl_l').onchange=e=>{st.last=e.target.checked;draw()};
 const nb=$('#pl_new');if(nb)nb.onclick=()=>{
  let code='';
  openModal(`<h3>رفع سياسة جديدة</h3>`+facSel(hq?(st.fac||null):me.facility_id)+`<div class="f"><label>الفصل</label>${codeBox('pl_mcb','',false)}</div><div class="f"><label>عنوان السياسة</label><input id="q_title"></div><div class="f"><label>ملاحظة (اختياري)</label><textarea id="q_note" rows="2" style="width:100%"></textarea></div><div class="f"><label>ملف السياسة (PDF أو Word أو صورة، حتى 20 ميجا، بدون بيانات مرضى)</label>${fileIn('q_file')}</div><div id="pl_info" style="color:#667;font-size:13px;margin-bottom:6px"></div><div class="err" id="q_err"></div><button class="btn gold" id="q_save">حفظ ورفع</button>`);
  const info=()=>{const fid=$('#q_fac').value;if(!code){$('#pl_info').textContent='';return}const n=rows.filter(r=>r.facility_id===fid&&polChap(r.details)===code).length;$('#pl_info').textContent=n?`يوجد ${n} إصدار سابق لنفس المنشأة والفصل. الرفع هيضيف إصدار جديد (رقم ${n+1}) والقديم يفضل محفوظ.`:'أول سياسة لهذا الفصل في هذه المنشأة (إصدار 1).'};
  wireCodeBox('pl_mcb',c=>{code=c;info()},false);
  $('#q_fac').onchange=info;
  $('#q_save').onclick=async()=>{
   const er=$('#q_err'),t=$('#q_title').value.trim(),f=pickFile('q_file'),fid=$('#q_fac').value;
   if(!code||!(POLSTD||[]).some(s=>s.code===code)){er.textContent='اختر الفصل من القائمة';return}
   if(!t){er.textContent='اكتب عنوان السياسة';return}
   if(!f){er.textContent='اختر ملف السياسة';return}
   if(f.size>MAXB){er.textContent='الحد الأقصى 20 ميجا';return}
   $('#q_save').disabled=true;
   const {data:prev}=await sb.from('policies').select('details').eq('facility_id',fid).limit(2000);
   const vn=(prev||[]).filter(x=>polChap(x.details)===code).length+1;
   const {data:{user}}=await sb.auth.getUser();
   const ins=await sb.from('policies').insert({facility_id:fid,title:t,status:'open',details:{standard_code:code,code:code,version_no:vn,note:$('#q_note').value.trim()},created_by:user.id}).select().single();
   if(ins.error||!ins.data){er.textContent=saveErr(ins.error);$('#q_save').disabled=false;return}
   const rec=Object.assign({},ins.data,{code:code});
   const ok=await putFile('policies',rec,f,m=>er.textContent=m,'policies');
   if(!ok){await sb.from('policies').delete().eq('id',ins.data.id);$('#q_save').disabled=false;return}
   closeModal();PAGES.pol();
  };
 };
};
/* ---- committee performance scorecard (monthly, per hospital, history kept) ---- */
const COMMS=[['patient_safety','لجنة سلامة المرضى'],['drug','لجنة مجلس الدواء'],['mortality','لجنة المراضة والوفيات'],['records','لجنة السجلات الطبية'],['infection','لجنة مكافحة العدوى'],['ohs','لجنة السلامة والصحة المهنية'],['pcc','لجنة الرعاية المتمركزة للمريض']];
const CRIT=['مشاركة مدير وقيادات المنشأة باللجنة شهريا','التزام أعضاء اللجنة بحضور الاجتماعات شهريا','متابعة تطبيق معايير متطلبات سلامة المرضى','عقد الاجتماع في الموعد الشهري','وضع أولويات الوحدة التي تطلب التحسين','مناقشة مؤشرات الأداء شهريا','اتخاذ الإجراءات اللازمة ووضع خطة إجراء تصحيحي'];
const CNAME=Object.fromEntries(COMMS);
const csPct=r=>{const s=r&&r.details&&r.details.scores;if(!s||!s.length)return null;return Math.round(s.reduce((a,b)=>a+(+b||0),0)/(CRIT.length*2)*100)};
const csCol=p=>p===null?'#999':p>=80?'#1a8f4c':p>=50?'#c9a100':'#c0392b';
const csBadge=p=>p===null?'<span style="color:#999">لم يُسجل</span>':`<b style="color:${csCol(p)}">${p}%</b>`;
const csAvg=a=>{a=a.filter(x=>x!==null);return a.length?Math.round(a.reduce((x,y)=>x+y,0)/a.length):null};
function cairoDay(v){try{return new Date(v).toLocaleDateString('en-CA',{timeZone:'Africa/Cairo'})}catch(e){return ''}}
function canEditRow(r){
 if(!r)return true;
 if(me&&['master_admin','super_admin','facility_admin'].includes(me.role))return true;
 return !!(me&&r.created_by===me.id&&r.created_at&&cairoDay(r.created_at)===cairoDay(new Date()));
}
PAGES.cs=async function(){
  var __tok=(window.PSM_NAV?window.PSM_NAV.seq:0); /* منع كتابة صفحة قديمة بعد التنقل */
 await loadFacs();
 const hq=isHQ();
 const st=PAGES._cs=PAGES._cs||{month:PSM_DMY.curMonth(),fac:hq?'all':me.facility_id};
 if(!hq)st.fac=me.facility_id;
 const {data,error}=await sb.from('committee_scores').select('*').limit(5000);
 const all=data||[];
 const byKey={};all.forEach(r=>byKey[r.facility_id+'|'+r.month+'|'+r.committee]=r);
 const visFacs=hq?facs:facs.filter(f=>f.id===me.facility_id);
 const monthRows=all.filter(r=>r.month===st.month);
 const FM={};
 if(monthRows.length){const fq=await sb.from('qfiles').select('*').eq('link_table','committee_scores').in('link_id',monthRows.map(r=>r.id)).order('created_at',{ascending:false});(fq.data||[]).forEach(x=>(FM[x.link_id]=FM[x.link_id]||[]).push(x))}
 let body='';
 if(error)body='<div class="err">تعذر التحميل</div>';
 else if(st.fac==='all'){
  body=`<div class="card" style="overflow:auto"><table class="t"><thead><tr><th>المنشأة</th>${COMMS.map(c=>`<th>${c[1].replace('لجنة ','')}</th>`).join('')}<th>المتوسط</th><th>المحاضر</th></tr></thead><tbody>${visFacs.map(f=>{const ps=COMMS.map(c=>csPct(byKey[f.id+'|'+st.month+'|'+c[0]]));return `<tr data-f="${f.id}" style="cursor:pointer"><td>${esc(f.name_ar)}</td>${ps.map(p=>`<td>${csBadge(p)}</td>`).join('')}<td>${csBadge(csAvg(ps))}</td><td>${COMMS.filter(c=>{const r=byKey[f.id+'|'+st.month+'|'+c[0]];return r&&FM[r.id]}).length} / ${COMMS.length}</td></tr>`}).join('')}</tbody></table></div><p style="color:#667">اضغط على مستشفى لعرض تقييم لجانه وإدخاله.</p>`;
 }else{
  const f=facs.find(x=>x.id===st.fac);
  const ps=COMMS.map(c=>csPct(byKey[st.fac+'|'+st.month+'|'+c[0]]));
  const months=[...new Set(all.filter(r=>r.facility_id===st.fac).map(r=>r.month))].sort().reverse();
  body=`<div class="card" style="margin-bottom:10px"><b>${esc(f?f.name_ar:'')}</b> - متوسط الشهر: ${csBadge(csAvg(ps))}</div>
  <div class="card" style="overflow:auto"><table class="t"><thead><tr><th>اللجنة</th><th>النسبة</th><th>الاجتماع القادم</th><th>التوصيات المنفذة / الإجمالي</th><th>المحضر</th><th></th></tr></thead><tbody>${COMMS.map((c,i)=>{const r=byKey[st.fac+'|'+st.month+'|'+c[0]],d=(r&&r.details)||{};return `<tr><td>${c[1]}</td><td>${csBadge(ps[i])}</td><td>${esc(d.next_meeting||'-')}</td><td>${r?esc((d.implemented??'-')+' / '+(d.total??'-')):'-'}</td><td>${r&&FM[r.id]?(!CAN_MIN()?'<span style="color:#1e8449">✔ تم رفع المحضر</span>':dlb('تحميل المحضر'+(FM[r.id].length>1?' ('+FM[r.id].length+')':''),'data-m="'+c[0]+'"')):(r?'<span style="color:#c0392b">لا يوجد محضر</span>':'-')}</td><td>${(CAN_W()&&(!r||canEditRow(r)))?`<button class="btn sm ghost" data-c="${c[0]}">${r?'تعديل':'إدخال'}</button>`:''}</td></tr>`}).join('')}</tbody></table></div>
  <div class="card" style="margin-top:10px"><b>التطور الشهري</b>${months.length?months.map(m=>{const p=csAvg(COMMS.map(c=>csPct(byKey[st.fac+'|'+m+'|'+c[0]])));return `<div style="display:flex;align-items:center;gap:8px;margin:6px 0"><span style="width:70px">${m}</span><div style="flex:1;background:#edf2fb;border-radius:6px;height:14px"><div style="width:${p||0}%;background:${csCol(p)};height:14px;border-radius:6px"></div></div><span style="width:45px">${csBadge(p)}</span></div>`}).join(''):'<p>لا توجد بيانات بعد</p>'}</div>`;
 }
 if(window.PSM_STALE&&window.PSM_STALE(__tok))return;
 $('#main').innerHTML=title('📋 تقييم أداء اللجان','<button class="btn sm ghost" id="cs_exp">تصدير Excel (xlsx) للشهر</button> <button class="btn sm ghost" id="cs_prn">طباعة / PDF</button>')+
  `<div class="card" style="margin-bottom:10px;display:flex;gap:12px;flex-wrap:wrap;align-items:end"><div class="f" style="margin:0"><label>الشهر</label>${PSM_DMY.month({id:'cs_m',value:st.month})}</div><div class="f" style="margin:0"><label>إلى شهر (للفترة، اختياري)</label>${PSM_DMY.month({id:'cs_m2',value:st.to||''})}</div>${hq?`<div class="f" style="margin:0"><label>المنشأة</label><select id="cs_f"><option value="all" ${st.fac==='all'?'selected':''}>كل المنشآت</option>${facs.map(f=>`<option value="${f.id}" ${f.id===st.fac?'selected':''}>${esc(f.name_ar)}</option>`).join('')}</select></div>`:''}</div>`+
  '<div class="err" style="margin:0 0 10px">ممنوع كتابة أي بيانات مرضى. التقييم: 0 غير مطابق، 1 مطابق جزئيا، 2 مطابق. النسبة 80% فأكثر أخضر، 50% إلى أقل من 80% أصفر، أقل من 50% أحمر.</div>'+body;
 $('#cs_m2').onchange=e=>{st.to=e.target.value;PAGES.cs()};
 $('#cs_m').onchange=e=>{if(e.target.value){st.month=e.target.value;PAGES.cs()}};
 const sf=$('#cs_f');if(sf)sf.onchange=e=>{st.fac=e.target.value;PAGES.cs()};
 document.querySelectorAll('#main tr[data-f]').forEach(tr=>tr.onclick=()=>{st.fac=tr.dataset.f;PAGES.cs()});
 document.querySelectorAll('#main button[data-c]').forEach(b=>b.onclick=()=>edit(b.dataset.c));
 document.querySelectorAll('#main button[data-m]').forEach(b=>b.onclick=()=>{const r=byKey[st.fac+'|'+st.month+'|'+b.dataset.m],fl=(r&&FM[r.id])||[];if(fl.length===1)viewFile(fl[0]);else if(fl.length)filesFor('committee_scores',r)});
 $('#cs_prn').onclick=()=>prnRun(()=>$('#cs_exp').onclick());
 $('#cs_exp').onclick=async()=>{
  const hex=p=>(csCol(p)||'#999').replace('#','');
  if(st.to&&st.to>st.month){
   const ms=rangeMonths(st.month,st.to);
   const fl=st.fac==='all'?(isHQ()?facs:facs.filter(f=>f.id===me.facility_id)):facs.filter(f=>f.id===st.fac);
   const CCOL=['4472C4','C0392B','F0B400','4CAF50','ED7D31','4BC0C0','8FAADC'];
   const head=['المنشأة',...COMMS.map(c=>c[1]),'المتوسط %'];
   const dhead=['المنشأة','الشهر',...COMMS.map(c=>c[1]),'المتوسط %'];
   const sum=[],det=[];
   fl.forEach(f=>{const per=ms.map(m=>COMMS.map(c=>{const p=csPct(byKey[f.id+'|'+m+'|'+c[0]]);return p===undefined?null:p}));const ca=COMMS.map((c,i)=>avgArr(per.map(p=>p[i]),0));sum.push([f.name_ar,...ca,avgArr(ca,0)]);ms.forEach((m,mi)=>det.push([f.name_ar,m,...per[mi],avgArr(per[mi],0)]))});
   const rows=sum;
   const series=COMMS.map((c,ci)=>({name:c[1],col:String.fromCharCode(66+ci),color:CCOL[ci%7]}));
   dlXlsx(XB.build(Object.assign(await tbx('c','تقييم اللجان بالمستشفيات عن الفترة من '+mTxt(st.month)+' إلى '+mTxt(ms[ms.length-1]),'all'),{pretty:true,headerH:48,sheetName:'لجان الفترة',header:head,rows:rows,detail:{sheetName:'تفصيل الشهور',header:dhead,rows:det},charts:[{kind:'multi',title:'متوسط اللجان خلال الفترة',catsRange:'$A$2:$A$'+(sum.length+1),series:series,nrows:sum.length}]})),'committees-'+st.month+'_'+st.to+'.xlsx');
   return;
  }
  if(st.fac==='all'){
   const list=isHQ()?facs:facs.filter(f=>f.id===me.facility_id);
   const CCOL=['4472C4','C0392B','F0B400','4CAF50','ED7D31','4BC0C0','8FAADC'];
   const head=['المنشأة',...COMMS.map(c=>c[1])];
   const rows=list.map(f=>{const byC={};monthRows.filter(r=>r.facility_id===f.id).forEach(r=>{byC[r.committee]=csPct(r)});return [f.name_ar,...COMMS.map(c=>byC[c[0]]==null?null:byC[c[0]])]});
   const series=COMMS.map((c,ci)=>({name:c[1],col:String.fromCharCode(66+ci),color:CCOL[ci%7]}));
   dlXlsx(XB.build(Object.assign(await tbx('c','تقييم اللجان بالمستشفيات عن شهر '+mTxt(st.month),'all'),{pretty:true,headerH:48,sheetName:'نسب اللجان',header:head,rows:rows,charts:[{kind:'multi',title:'نسب اللجان حسب المنشأة - '+st.month,catsRange:'$A$2:$A$'+(rows.length+1),series:series,anchorCol:0,anchorRow:rows.length+3,height:3800000}]})),'committees-'+st.month+'.xlsx');
   return;
  }
  const head=['المنشأة','الشهر','اللجنة',...CRIT,'المجموع','النسبة %','الاجتماع القادم','التوصيات المنفذة','إجمالي التوصيات','ملاحظات'];
  const rows=monthRows.filter(r=>r.facility_id===st.fac).sort((a,b)=>(CNAME[a.committee]||a.committee).localeCompare(CNAME[b.committee]||b.committee,'ar')).map(r=>{const d=r.details||{},sc=d.scores||[];return [facName(r.facility_id),r.month,CNAME[r.committee]||r.committee,...CRIT.map((_,i)=>sc[i]??null),sc.reduce((a,b)=>a+(+b||0),0),csPct(r),d.next_meeting||'',d.implemented??null,d.total??null,d.notes||'']});
  const pctCol=colName(head.indexOf('النسبة %'));
  dlXlsx(XB.build(Object.assign(await tbx('c','تقييم اللجان - '+facName(st.fac)+' عن شهر '+mTxt(st.month),st.fac),{pretty:true,headerH:48,sheetName:'تقييم اللجان',header:head,rows:rows,chart:{title:'تقييم اللجان - '+facName(st.fac)+' - '+st.month,catCol:'C',valCol:pctCol,valTitle:'النسبة %',colors:rows.map(r=>hex(r[head.indexOf('النسبة %')])),anchorCol:head.length+1}})),'committees-'+st.fac.slice(0,8)+'-'+st.month+'.xlsx');
 };
 st.edit=edit;
 function edit(cid){
  const r=byKey[st.fac+'|'+st.month+'|'+cid],d=(r&&r.details)||{},s=d.scores||[];
  openModal(`<h3>${CNAME[cid]} - ${st.month}</h3>`+CRIT.map((c,i)=>`<div class="f"><label>${c}</label><select id="cs_s${i}"><option value="">-</option>${[0,1,2].map(v=>`<option value="${v}" ${String(s[i])===String(v)?'selected':''}>${v}</option>`).join('')}</select></div>`).join('')+
   `<div class="f"><label>موعد الاجتماع القادم</label>${PSM_DMY.cell({id:'cs_nm',value:d.next_meeting||''})}</div><div class="f"><label>عدد التوصيات المنفذة من اجتماع الشهر السابق</label><input type="number" min="0" id="cs_im" value="${esc(d.implemented??'')}"></div><div class="f"><label>إجمالي توصيات الاجتماع السابق</label><input type="number" min="0" id="cs_tt" value="${esc(d.total??'')}"></div><div class="f"><label>ملاحظات</label><textarea id="cs_nt" rows="3" style="width:100%">${esc(d.notes||'')}</textarea></div><div class="f"><label>محضر الاجتماع <b style="color:#c0392b">*</b> (مطلوب، ملف حتى 20 ميجا، بدون بيانات مرضى)</label>${fileIn('cs_file')}<div class="err" id="cs_ferr" style="margin-top:4px"></div></div><div class="err" id="cs_err"></div><button class="btn gold" id="cs_save">حفظ</button> `+(r?`<button class="btn sm ghost" id="cs_files">${CAN_MIN()?'ملفات اللجنة (تنزيل / رفع إضافي)':'رفع ملف إضافي'}</button>`:''));
  $('#cs_save').onclick=async()=>{
   $('#cs_ferr').textContent='';
   if(!pickFile('cs_file')){let has=false;if(r&&r.id){const q=await sb.from('qfiles').select('id',{count:'exact',head:true}).eq('link_table','committee_scores').eq('link_id',r.id);has=(q.count||0)>0}if(!has){$('#cs_ferr').textContent='محضر الاجتماع مطلوب';$('#cs_err').textContent='ارفع محضر الاجتماع قبل الحفظ';$('#cs_file').scrollIntoView({block:'center'});return}}
   const sc=CRIT.map((_,i)=>$('#cs_s'+i).value);
   if(sc.some(x=>x==='')){$('#cs_err').textContent='لازم تختار درجة لكل المعايير (0 أو 1 أو 2) قبل الحفظ';return}
   const im=$('#cs_im').value,tt=$('#cs_tt').value;
   if(im!==''&&tt!==''&&+im>+tt){$('#cs_err').textContent='المنفذ أكبر من الإجمالي';return}
   const det={scores:sc.map(Number),next_meeting:$('#cs_nm').value,implemented:im===''?null:+im,total:tt===''?null:+tt,notes:$('#cs_nt').value};
   const row={facility_id:st.fac,month:st.month,committee:cid,title:CNAME[cid]+' - '+st.month,status:'open',details:det,updated_at:new Date().toISOString()};
   const res=await sb.from('committee_scores').upsert(row,{onConflict:'facility_id,month,committee'}).select().single();
   if(res.error){$('#cs_err').textContent=saveErr(res.error);return}
   const fl=pickFile('cs_file');
   if(fl){const ok=await putFile('committee_scores',res.data,fl,t=>{$('#cs_err').textContent=t});if(!ok)return}
   closeModal();await PAGES.cs();if(!r&&!fl&&PAGES._cs.edit)PAGES._cs.edit(cid);
  };
  const bf=$('#cs_files');if(bf)bf.onclick=()=>filesFor('committee_scores',r);
 }
};
/* ---- patient safety KPI scorecard (24 indicators, monthly, per hospital) ---- */
const KPIS=[
['patient_id','تعريف المريض','عدد المرضى الذين تم تعريفهم بطريقة صحيحة طبقا للسياسة','إجمالي عدد المرضى الذين تم فحص تعريفهم طبقا للسياسة',0],
['verbal','الأوامر الشفهية والهاتفية','عدد مرات اعطاء الأوامر الشفهية بطريقة صحيحة طبقا للسياسة','إجمالي عدد مرات الأوامر الشفهية والتلفونية المعطاة',0],
['critical_results','النتائج الحرجة','عدد مرات تبليغ النتائج الحرجة بطريقة صحيحة طبقا للسياسة','إجمالي عدد مرات تبليغ النتائج الحرجة',0],
['handover','التسليم والتسلم','عدد مرات تسليم والتسلم بطريقة صحيحة','إجمالي عدد المرضى الذين تم فحص ملفاتهم',0],
['falls','حماية المرضى الأكثر عرضة للسقوط','عدد المرضى الذين تم بالفعل اتخاذ إجراءات الحماية من التعرض للسقوط','إجمالي عدد المرضى التي يجب اتخاذ لهم إجراءات الحماية من التعرض للسقوط',0],
['pressure_ulcer','نسبة قرح الفراش','عدد المرضى الذين لا يعانون من قرح فراش عند الدخول وحدث لهم قرح فراش بعد الحجر بالمستشفى','إجمالي عدد مرضى الدخول',1],
['vte','حماية المرضى الأكثر عرضة للجلطات الوريدية','عدد الإجراءات التي تم اتخاذها لحماية المرضى المعرضيين للجلطات الوريدية طبقا لأدلة العمل الإكلينيكية','إجمالي عدد الإجراءات التي يجب اتخاذها لحماية المرضى المعرضين للجلطات الوريدية طبقا لأدلة العمل الإكلينيكية',0],
['critical_alarms','الإنذارات الحرجة','عدد الأيام التي تم فيها اختبار الإنذارات الحرجة','إجمالي عدد أيام الشهر',0],
['catheters','التوصيل غير السليم للقساطر والأنابيب','عدد المرضى الذين تم بالفعل اتخاذ إجراءات الحماية من التوصيل الغير سليم للقساطر والأنابيب','إجمالي عدد المرضى التي يجب اتخاذ إجراءات الحماية من التوصيل الغير سليم للقساطر والأنابيب طبقا للسياسة',0],
['rrt','فريق الاستجابة السريعة','عدد مرات التزام الفريق الطبي بسياسة RRT في حالة طلب الفريق','إجمالي عدد الإجراءات التي من الواجب اتخاذها في حالة طلب الفريق',0],
['cpr','الإنعاش القلبي الرئوي','عدد الحالات التي تم استجابة الفريق الطبي طبقا لسياسة الإنعاش القلبي الرئوي','عدد حالات الإنعاش القلبي الرئوي',0],
['radiation','نسبة العاملين المعرضين للإشعاع','جميع العاملين المعرضين للإشعاع والمسجلين ضمن البرنامج الاشعاعي','العاملين الذين تم قياس جرعاتهم فعليا خلال فترة زمنية محددة',0],
['marking','وضع العلامة الجراحية','عدد المرضى الذين تم وضع العلامة لهم وفقا للسياسة','إجمالي عدد المرضى الذين تم عمل إجراءات تداخلية لهم',0],
['doc_check','التحقق من الوثائق والمعدات','عدد مرات التحقق من الوثائق والمعدات قبل الإجراء التداخلي','إجمالي عدد الإجراءات التداخلية التي تم مراجعتها',0],
['timeout','الوقت المستقطع','عدد مرات القيام بالوقت المستقطع قبل الإجراء التداخلي وفقا للسياسة','إجمالي عدد الإجراءات التداخلية التي تم مراجعتها',0],
['instrument_count','عد الآلات والأدوات','عدد مرات الالتزام بعد الآلات والأدوات قبل الإجراء التداخلي وفقا للسياسة','إجمالي عدد الإجراءات التداخلية التي تم مراجعتها',0],
['med_rec','التوافق الدوائي','عدد مرات عمل التوافق الدوائي بطريقة صحيحة','إجمالي عدد الملفات التي تم مراجعتها',0],
['drug_label','تعريف الأدوية','عدد مرات تعريف الأدوية بطريقة صحيحة','إجمالي عدد الأدوية التي تم مراجعتها',0],
['high_risk_drugs','الأدوية عالية الخطورة والإلكتروليتات المركزة','عدد بنود المطابقة (من واقع قائمة التحقق للتخزين و الفصل و التمييز طبقا للسياسة)','إجمالي عدد البنود (من واقع قائمة التحقق)',0],
['lookalike','الأدوية المتشابهة في الشكل أو النطق','عدد بنود المطابقة (من واقع قائمة التحقق للتخزين و الفصل و التمييز طبقا للسياسة)','إجمالي عدد البنود (من واقع قائمة التحقق)',0],
['hand_hygiene','غسيل الأيدي','عدد مرات غسل الأيدي بطريقة صحيحة طبقا للسياسة','إجمالي عدد الفرص المتاحة لغسل الأيدي',0],
['fire_safety','سلامة البيئة والمنشآت','عدد المدربين على مكافحة الحريق','إجمالي عدد العاملين بالمستشفى',0],
['devices','معايير الأجهزة الطبية','عدد الأجهزة الطبية التي تم عمل معايرة لها','إجمالي عدد الأجهزة الطبية',0],
['forbidden_abbrev','الاختصارات الممنوعة','عدد مرات استخدام اختصارات ممنوعة أثناء كتابة الأدوية','إجمالي عدد الوصفات التي تم مراجعتها',1],
];
const KNAME=Object.fromEntries(KPIS.map(k=>[k[0],k[1]]));
const kPct=(n,d)=>(n===null||n===undefined||n===''||d===null||d===undefined||d===''||+d===0)?null:Math.round((+n/+d)*1000)/10;
const kCol=p=>p===null?'#999':p>=80?'#1a8f4c':p>=50?'#c9a100':'#c0392b';
const kBadge=p=>p===null?'<span style="color:#999">لم يُسجل</span>':`<b style="color:${kCol(p)}">${p}%</b>`;
PAGES.psikpi=async function(){
  var __tok=(window.PSM_NAV?window.PSM_NAV.seq:0); /* منع كتابة صفحة قديمة بعد التنقل */
 await loadFacs();
 const hq=isHQ();
 const st=PAGES._kpi=PAGES._kpi||{month:PSM_DMY.curMonth(),fac:hq?'all':me.facility_id};
 if(!hq)st.fac=me.facility_id;
 const {data,error}=await sb.from('psikpi_values').select('*').limit(20000);
 const all=data||[];
 const key=(f,m,k)=>f+'|'+m+'|'+k;
 const map={};all.forEach(r=>map[key(r.facility_id,r.month,r.kpi)]=r);
 const visFacs=hq?facs:facs.filter(f=>f.id===me.facility_id);
 const monthRows=all.filter(r=>r.month===st.month);
 const avgFor=f=>{const ps=KPIS.map(k=>{const r=map[key(f,st.month,k[0])];return r?kPct(r.num,r.den):null});const v=ps.filter(x=>x!==null);return {avg:v.length?Math.round(v.reduce((a,b)=>a+b,0)/v.length*10)/10:null,n:v.length}};
 let body='';let KF=[];
 if(error)body='<div class="err">تعذر التحميل</div>';
 else if(st.fac==='all'){
  body=`<div class="card kpt" style="overflow:auto"><table class="t"><thead><tr><th>المنشأة</th><th>المؤشرات المسجلة</th><th>المتوسط العام</th><th>أقل مؤشر</th></tr></thead><tbody>${visFacs.map(f=>{const a=avgFor(f.id);const ps=KPIS.map(k=>{const r=map[key(f.id,st.month,k[0])];return r?kPct(r.num,r.den):null}).filter(x=>x!==null);const min=ps.length?Math.min(...ps):null;return `<tr data-f="${f.id}" style="cursor:pointer"><td>${esc(f.name_ar)}</td><td>${a.n} / ${KPIS.length}</td><td>${kBadge(a.avg)}</td><td>${min===null?'-':kBadge(min)}</td></tr>`}).join('')}</tbody></table></div><p style="color:#667">اضغط على مستشفى لإدخال المؤشرات.</p>`;
 }else{
  const f=facs.find(x=>x.id===st.fac);
  const a=avgFor(st.fac);
  const months=[...new Set(all.filter(r=>r.facility_id===st.fac).map(r=>r.month))].sort().reverse();
  const resp=(monthRows.find(r=>r.facility_id===st.fac&&r.responsible)||{}).responsible||'';
  const kq=await sb.from('qfiles').select('*').eq('link_table','kpi_files').eq('link_id',st.fac).eq('category',st.month).order('created_at',{ascending:false});KF=kq.data||[];
  body=`<div class="card" style="margin-bottom:10px"><b>${esc(f?f.name_ar:'')}</b> - المتوسط العام: ${kBadge(a.avg)} (${a.n} من ${KPIS.length} مؤشر)</div>
  <div class="card kpt" style="overflow:auto"><table class="t"><thead><tr><th>اسم المؤشر</th><th>البسط</th><th>المقام</th><th>النسبة</th></tr></thead><tbody>${KPIS.map(k=>{const r=map[key(st.fac,st.month,k[0])];return `<tr><td style="min-width:110px;font-weight:700">${k[1]}</td><td style="min-width:170px"><div style="font-size:11.5px;color:#334;line-height:1.6;margin-bottom:5px">${esc(k[2])}</div><input class="kpi_in" data-k="${k[0]}" data-f="num" type="number" min="0" step="any" style="width:90px" title="البسط: ${esc(k[2])}" value="${r&&r.num!==null?r.num:''}"></td><td style="min-width:170px"><div style="font-size:11.5px;color:#334;line-height:1.6;margin-bottom:5px">${esc(k[3])}</div><input class="kpi_in" data-k="${k[0]}" data-f="den" type="number" min="0" step="any" style="width:90px" title="المقام: ${esc(k[3])}" value="${r&&r.den!==null?r.den:''}"></td><td id="kp_${k[0]}" style="white-space:nowrap;min-width:90px;text-align:center">${kBadge(r?kPct(r.num,r.den):null)}</td></tr>`}).join('')}</tbody></table></div>
  <div class="card" style="margin-top:10px"><div class="f"><label>مسؤول المؤشرات بالمنشأة</label><input id="kp_resp" value="${esc(resp)}"></div><div class="f"><label>المؤشرات الشهرية معتمدة (ملف)</label>${fileIn('kp_f1')}</div><div class="f"><label>استمارة التطبيق اليومية (ملف)</label>${fileIn('kp_f2')}</div><div class="err" id="kp_err"></div><button class="btn gold" id="kp_save">حفظ المؤشرات</button> <span id="kp_ok" style="color:#1a8f4c"></span></div>
  <div class="card" style="margin-top:10px"><b>ملفات الشهر</b><div style="margin-top:8px">${KF.length?KF.map((x,i)=>`<div style="display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin:6px 0"><span style="word-break:break-all">${esc(x.file_name||x.title)}</span>${CAN_MIN()?dlb('تحميل','data-k="'+i+'"'):'<span style="color:#1e8449">✔ ملف مرفوع</span>'}</div>`).join(''):'<span style="color:#667">لا توجد ملفات لهذا الشهر</span>'}</div></div>
  <div class="card" style="margin-top:10px"><b>التطور الشهري</b>${months.length?months.map(m=>{const ps=KPIS.map(k=>{const r=map[key(st.fac,m,k[0])];return r?kPct(r.num,r.den):null}).filter(x=>x!==null);const p=ps.length?Math.round(ps.reduce((x,y)=>x+y,0)/ps.length*10)/10:null;return `<div style="display:flex;align-items:center;gap:8px;margin:6px 0"><span style="width:70px">${m}</span><div style="flex:1;background:#edf2fb;border-radius:6px;height:14px"><div style="width:${p||0}%;background:${kCol(p)};height:14px;border-radius:6px"></div></div><span style="width:60px">${kBadge(p)}</span></div>`}).join(''):'<p>لا توجد بيانات بعد</p>'}</div>`;
 }
 if(window.PSM_STALE&&window.PSM_STALE(__tok))return;
 $('#main').innerHTML=kpPrintHead(st)+title('📊 مؤشرات سلامة المرضى','<button class="btn sm ghost" id="kp_exp">تصدير Excel (xlsx) للشهر</button> <button class="btn sm ghost" id="kp_prn">طباعة / PDF</button>')+
  `<div class="card" style="margin-bottom:10px;display:flex;gap:12px;flex-wrap:wrap;align-items:end"><div class="f" style="margin:0"><label>الشهر</label>${PSM_DMY.month({id:'kp_m',value:st.month})}</div><div class="f" style="margin:0"><label>إلى شهر (للفترة، اختياري)</label>${PSM_DMY.month({id:'kp_m2',value:st.to||''})}</div>${hq?`<div class="f" style="margin:0"><label>المنشأة</label><select id="kp_f"><option value="all" ${st.fac==='all'?'selected':''}>كل المنشآت</option>${facs.map(f=>`<option value="${f.id}" ${f.id===st.fac?'selected':''}>${esc(f.name_ar)}</option>`).join('')}</select></div>`:''}</div>`+
  '<div class="err" style="margin:0 0 10px">ممنوع كتابة أي بيانات مرضى. النسبة = البسط ÷ المقام. اللون: 80% فأكثر أخضر، 50% إلى أقل من 80% أصفر، أقل من 50% أحمر.</div>'+body;
 document.querySelectorAll('#main button[data-k]').forEach(b=>b.onclick=()=>viewFile(KF[+b.dataset.k]));
 $('#kp_m2').onchange=e=>{st.to=e.target.value;PAGES.psikpi()};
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
  if(res.error){er.textContent=saveErr(res.error);return}
  er.textContent='';
  const f1=pickFile('kp_f1'),f2=pickFile('kp_f2');
  const rec={facility_id:st.fac,month:st.month,id:st.fac};
  if(f1){const ok=await putFile('kpi_files',rec,f1,t=>{er.textContent='المؤشرات المعتمدة: '+t},st.month);if(!ok)return}
  if(f2){const ok=await putFile('kpi_files',rec,f2,t=>{er.textContent='استمارة التطبيق: '+t},st.month);if(!ok)return}
  $('#kp_ok').textContent='تم الحفظ'+(f1||f2?' ورفع الملفات':'');
  await PAGES.psikpi();
 };
 $('#kp_prn').onclick=()=>prnRun(()=>$('#kp_exp').onclick());
 $('#kp_exp').onclick=async()=>{
  const hex=p=>(kCol(p)||'#999').replace('#','');
  if(st.to&&st.to>st.month){
   const ms=rangeMonths(st.month,st.to);
   const fl=st.fac==='all'?visFacs:visFacs.filter(f=>f.id===st.fac);
   const head=['المنشأة',...KPIS.map(k=>k[1]),'المتوسط العام %'];
   const dhead=['المنشأة','الشهر',...KPIS.map(k=>k[1]),'المتوسط العام %'];
   const sum=[],det=[];
   fl.forEach(f=>{const per=ms.map(m=>KPIS.map(k=>{const r=map[key(f.id,m,k[0])];return r?kPct(r.num,r.den):null}));const ca=KPIS.map((k,i)=>{let sn=0,sd=0;ms.forEach(m=>{const r=map[key(f.id,m,k[0])];if(r&&r.den>0){sn+=r.num;sd+=r.den}});return sd>0?kPct(sn,sd):null});sum.push([f.name_ar,...ca,avgArr(ca,1)]);ms.forEach((m,mi)=>det.push([f.name_ar,m,...per[mi],avgArr(per[mi],1)]))});
   const rows=sum;
   dlXlsx(XB.build(Object.assign(await tbx('k','مؤشرات سلامة المرضى بالمستشفيات عن الفترة من '+mTxt(st.month)+' إلى '+mTxt(ms[ms.length-1]),'all'),{landscape:true,pretty:true,headerH:48,sheetName:'مؤشرات الفترة',header:head,rows:rows,detail:{sheetName:'تفصيل الشهور',header:dhead,rows:det},chart:{title:'متوسط المؤشرات خلال الفترة',catCol:'A',valCol:colName(KPIS.length+1),valTitle:'المتوسط العام %',colors:sum.map(r=>hex(r[KPIS.length+1])),nrows:sum.length,rh:36}})),'kpi-'+st.month+'_'+st.to+'.xlsx');
   return;
  }
  if(st.fac==='all'){
   const rows=visFacs.map(f=>{const a=avgFor(f.id);return [f.name_ar,...KPIS.map(k=>{const r=map[key(f.id,st.month,k[0])];return r?kPct(r.num,r.den):null}),a.avg]});
   const avgCol=colName(KPIS.length+1);
   const head=['المنشأة',...KPIS.map(k=>k[1]),'المتوسط العام %'];
   dlXlsx(XB.build(Object.assign(await tbx('k','مؤشرات سلامة المرضى بالمستشفيات عن شهر '+mTxt(st.month),'all'),{landscape:true,pretty:true,headerH:48,sheetName:'نسب المؤشرات',header:head,rows:rows,chart:{title:'متوسط مؤشرات سلامة المرضى - '+st.month,catCol:'A',valCol:avgCol,valTitle:'المتوسط العام %',colors:rows.map(r=>hex(r[KPIS.length+1])),anchorCol:0,anchorRow:rows.length+3,height:3600000}})),'kpi-'+st.month+'.xlsx');
   return;
  }
  const head=['المنشأة','الشهر','اسم المؤشر','البسط','المقام','النسبة %'];
  const rows=KPIS.map(k=>{const r=map[key(st.fac,st.month,k[0])];return [facName(st.fac),st.month,k[1],k[2]+'\n'+(r&&r.num!==null?r.num:''),k[3]+'\n'+(r&&r.den!==null?r.den:''),r?kPct(r.num,r.den):null]});
  dlXlsx(XB.build(Object.assign(await tbx('k','مؤشرات سلامة المرضى - '+facName(st.fac)+' عن شهر '+mTxt(st.month),st.fac),{landscape:true,pretty:true,headerH:48,sheetName:'المؤشرات',header:head,rows:rows,widths:[22,10,26,48,48,14],chart:{title:'مؤشرات '+facName(st.fac)+' - '+st.month,catCol:'C',valCol:'F',valTitle:'النسبة %',colors:rows.map(r=>hex(r[5])),anchorCol:7}})),'kpi-'+st.fac.slice(0,8)+'-'+st.month+'.xlsx');
 };
};
/* ---- Drive space (master_admin, or super_admin with the 'space' module) ---- */
PAGES.space=async function(){
  var __tok=(window.PSM_NAV?window.PSM_NAV.seq:0); /* منع كتابة صفحة قديمة بعد التنقل */
 const ok=!!(me&&((typeof modAllowed==='function')?modAllowed('space'):(me.role==='master_admin')));
 if(!ok){$('#main').innerHTML=title('💾 مساحة التخزين','')+'<div class="err">غير مسموح لك بهذه الصفحة</div>';return}
 const tk=async f=>{let s=(await sb.auth.getSession()).data.session;if(!s||f||(s.expires_at&&s.expires_at*1000-Date.now()<120000)){try{const r=await sb.auth.refreshSession();if(r&&r.data&&r.data.session)s=r.data.session}catch(e){}}return s?s.access_token:''};
 const post=async o=>{const call=async f=>{const t=await tk(f);if(!t)return{ok:false,e:'auth'};const r=await fetch(DRIVE_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(Object.assign({token:t},o))});return r.json()};let d=await call(false);if(d&&d.ok===false&&d.e==='auth')d=await call(true);return d};
 const fb=n=>{n=Number(n)||0;if(n<1024)return n+' B';if(n<1048576)return (n/1024).toFixed(1)+' KB';if(n<1073741824)return (n/1048576).toFixed(1)+' MB';return (n/1073741824).toFixed(2)+' GB'};
 const K='psm_sp_v1';
 const waitCard=()=>{ if(window.PSM_STALE&&window.PSM_STALE(__tok))return; $('#main').innerHTML=title('💾 مساحة التخزين','')+'<div class="card" id="sp_wait"><div style="display:flex;align-items:center;gap:10px;margin-bottom:8px"><span class="psm-spin"></span><b>بنجيب بيانات التخزين…</b></div><div class="psm-prog"><i id="sp_p"></i></div><div id="sp_t" style="font-size:12.5px;color:#6b7a99;margin-top:8px">بنجهّز الطلب…</div></div>';};
 const draw=(d)=>{
 const months=Object.keys(d.months).sort().reverse();
 const files=(d.files||[]).slice().sort(function(a,b){return (b.month+'-'+b.hospital+'-'+b.name).localeCompare(a.month+'-'+a.hospital+'-'+a.name)});
 const pct=d.limit?Math.min(100,Math.round(d.used/d.limit*100)):0;
 let tf=0,tb=0;months.forEach(m=>{tf+=d.months[m].files;tb+=d.months[m].bytes});
 if(window.PSM_STALE&&window.PSM_STALE(__tok))return;
 $('#main').innerHTML=title('💾 مساحة التخزين','')+
  `<div class="card" style="margin-bottom:10px"><div style="display:flex;gap:18px;flex-wrap:wrap"><div><small>المستخدم من المساحة</small><div style="font-size:20px;font-weight:800">${fb(d.used)}</div></div><div><small>الحد الكلي</small><div style="font-size:20px;font-weight:800">${fb(d.limit)}</div></div><div><small>ملفات المنصة</small><div style="font-size:20px;font-weight:800">${fb(tb)} (${tf} ملف)</div></div></div><div style="height:10px;background:#edf2fb;border-radius:6px;margin-top:10px;overflow:hidden"><div style="height:100%;width:${pct}%;background:${pct>=90?'#c0392b':pct>=70?'#e0a800':'#2e9e5b'}"></div></div><small>${pct}% مستخدم</small></div>`+
  '<div class="err" style="margin:0 0 10px">الحذف ينقل الملفات المحددة فقط إلى سلة المحذوفات ولا يحذف أي شيء نهائياً، ولا يحرر المساحة إلا بعد تفريغ سلة المحذوفات.</div>'+
  (files.length?`<div class="card" style="margin-bottom:10px"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:8px"><b>${files.length} ملف</b><button class="btn" id="sp_del" disabled style="background:#c0392b;color:#fff;min-height:48px;padding:0 18px;font-size:15px">🗑️ حذف المحدد</button></div><div style="overflow:auto"><table class="t"><thead><tr><th style="width:52px;text-align:center"><input type="checkbox" id="sp_all" style="width:24px;height:24px"></th><th>الملف</th><th>الشهر</th><th>القسم</th><th>المستشفى</th><th>الحجم</th></tr></thead><tbody>${files.map(f=>`<tr><td style="text-align:center"><input type="checkbox" class="sp_cb" data-id="${esc(f.id)}" style="width:24px;height:24px"></td><td>${esc(f.name)}</td><td>${esc(f.month)}</td><td>${esc(f.section)}</td><td>${esc(f.hospital)}</td><td>${fb(f.size)}</td></tr>`).join('')}</tbody></table></div></div>`:'<div class="card">لا توجد ملفات شهرية</div>')+
  (months.length?'<div class="card"><b>تحميل ZIP لكل شهر</b><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">'+months.map(m=>`<button class="btn sm ghost" data-z="${esc(m)}">⬇️ ${esc(m)}</button>`).join('')+'</div></div>':'');
 document.querySelectorAll('#main [data-z]').forEach(b=>b.onclick=async()=>{
  const m=b.dataset.z;b.disabled=true;const o=b.textContent;b.textContent='جاري التجهيز...';
  try{const r=await post({op:'sp_zip',month:m});
   if(!r.ok){alert(r.e==='toobig'?'حجم الشهر أكبر من 30 ميجا، لا يمكن تحميله دفعة واحدة':'تعذر التحميل ('+r.e+')')}
   else{const bin=atob(r.data),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([u],{type:'application/zip'}));a.download=r.name;document.body.appendChild(a);a.click();a.remove()}
  }catch(e){alert('تعذر التحميل')}
  b.disabled=false;b.textContent=o});
 const cbs=()=>[...document.querySelectorAll('#main .sp_cb')];
 const upd=()=>{const n=cbs().filter(c=>c.checked).length;const b=$('#sp_del');if(!b)return;b.disabled=n===0;b.textContent=n?('🗑️ حذف المحدد ('+n+')'):'🗑️ حذف المحدد';b.style.opacity=n?'1':'0.55'};
 cbs().forEach(c=>c.onchange=upd);
 const allb=$('#sp_all');if(allb)allb.onchange=()=>{cbs().forEach(c=>c.checked=allb.checked);upd()};
 upd();
 const delb=$('#sp_del');if(delb)delb.onclick=async()=>{
  const ids=cbs().filter(c=>c.checked).map(c=>c.dataset.id);
  if(!ids.length)return;
  if(!await PSM_UI.ask('سيتم نقل '+ids.length+' ملف إلى سلة المحذوفات (لا حذف نهائي)، وحذف سجلاته المرتبطة في المنصة (مثل سجل التقييم الذاتي SAT للملف). متابعة؟'))return;
  delb.disabled=true;const o=delb.textContent;delb.textContent='جاري التنفيذ...';
  try{const r=await post({op:'sp_trash_files',ids:ids});
   if(!r.ok){alert('تعذر التنفيذ ('+(r.e||'')+')')}else{alert('تم نقل '+r.files+' ملف إلى سلة المحذوفات'+(r.audits?(' وحذف '+r.audits+' سجل تقييم ذاتي مرتبط'):'')+'.')}
  }catch(e){alert('تعذر التنفيذ')}
  try{localStorage.removeItem(K)}catch(e){}PAGES.space()};
 };
 let cached=null;try{cached=JSON.parse(localStorage.getItem(K)||'null')}catch(e){}
 const had=!!(cached&&cached.d&&cached.d.ok);
 if(had){draw(cached.d)}else{waitCard()}
 const _sp0=Date.now();let _spn=0;
 const _spiv=had?null:setInterval(function(){_spn++;const _p=document.getElementById('sp_p'),_tx=document.getElementById('sp_t');if(_p)_p.style.width=Math.min(92,8+_spn*4)+'%';if(_tx)_tx.textContent='بنجيب الملفات والأحجام… '+Math.round((Date.now()-_sp0)/1000)+' ث'},700);
 const fresh=had&&(Date.now()-(cached.at||0)<60000);
 let d=null;
 if(!fresh){try{d=await post({op:'sp_list'})}catch(e){d=null}}
 if(_spiv)clearInterval(_spiv);
 if(d&&d.ok){try{localStorage.setItem(K,JSON.stringify({at:Date.now(),d:d}))}catch(e){}draw(d)}
 else if(!had){if(window.PSM_STALE&&window.PSM_STALE(__tok))return; const em=(d&&d.e==='auth')?'انتهت صلاحية الجلسة. حدّث الصفحة وأعد المحاولة، وإذا تكرر سجّل الدخول من جديد.':(d&&d.e?' ('+esc(d.e)+')':'');$('#main').innerHTML=title('💾 مساحة التخزين','')+'<div class="err">تعذر تحميل بيانات المساحة '+em+'</div>';}

};
try{const GM=(0,eval)('MODS');if(Array.isArray(GM)&&!GM.some(m=>m[0]==='space'))GM.push(['space','💾','مساحة التخزين'])}catch(e){}


/* ---- CAPA plan file + SAT file per hospital: Drive <hospital>/خطط التحسين or <hospital>/SAT/<month> ---- */
const PLANK={capa_files:{sec:'خطط التحسين',month:false,label:'خطة التحسين'},sat_files:{sec:'SAT',month:true,label:'ملف SAT'},rep_files:{sec:'التقارير',month:true,label:'التقرير المعتمد'}};
const DUPMSG='تواصل مع إدارة سلامة المرضى بالمديرية لوجود ملف مسبق مرفوع خلال الشهر';
const dupMsg=l=>l?l+': '+DUPMSG:DUPMSG;
const mLabelOf=m=>/^[0-9]{4}-Q[1-4]$/.test(String(m||''))?('الربع '+String(m).slice(6)+' '+String(m).slice(0,4)):mTxt(m);
async function qDupRow(cat,fid,m,linkId){try{let q=sb.from('qfiles').select('id').eq('category',cat).eq('facility_id',fid);if(linkId)q=q.eq('link_id',linkId);else if(m)q=q.eq('details->>month',m);const r=await q.limit(1);return (r.data&&r.data[0])||null}catch(e){return null}}
const canDlPlan=()=>!!(me&&(me.role==='master_admin'||me.role==='super_admin'));
async function planUp(kind,fid,month,f){
 if(PLANK[kind]&&PLANK[kind].month&&month){const _d=await qDupRow(kind,fid,month);if(_d)return {ok:false,e:dupMsg(mLabelOf(month)),dup:true}}
 try{
  const getTok=async force=>{let s=(await sb.auth.getSession()).data.session;if(!s||force||(s.expires_at&&s.expires_at*1000-Date.now()<300000)){try{const r=await sb.auth.refreshSession();if(r&&r.data&&r.data.session)s=r.data.session}catch(e){}}return s?s.access_token:''};
  let tok=await getTok(false);
  if(!tok)return {ok:false,e:'auth'};
  const b64=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]);r.onerror=no;r.readAsDataURL(f)});
  const mime=f.type||'application/octet-stream';
  const send=async t=>(await fetch(DRIVE_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({token:t,facility_id:fid,section:PLANK[kind].sec,name:(PLANK[kind].month&&month?month+'_':'')+f.name,mime,data:b64})})).json();
  let j=await send(tok);
  if(j&&j.ok===false&&j.e==='auth'){tok=await getTok(true);j=await send(tok)}
  if(!j.ok)return {ok:false,e:j.e||'up'};
  const ins=await sb.from('qfiles').insert({facility_id:fid,title:f.name,file_name:f.name,mime,size_bytes:f.size,drive_file_id:j.id,drive_url:j.url,link_table:kind,link_id:fid,category:kind,details:PLANK[kind].month?{month:month}:{}});
  if(ins.error)return {ok:false,e:'db'};
  return {ok:true};
 }catch(e){return {ok:false,e:'net'}}
}
async function planMount(kind){
 const k=PLANK[kind];const main=$('#main');
 const list=isHQ()?facs:facs.filter(f=>me&&f.id===me.facility_id);
 if(!list.length)return;
 const host=document.createElement('div');host.id='pk_'+kind;
 host.innerHTML=`<div class="card" style="margin-bottom:10px">
  <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:end">
   <div class="f" style="margin:0;min-width:190px"><label>المنشأة</label><select class="pk_fac">${list.map(f=>`<option value="${f.id}" ${f.id===((me&&me.facility_id)||list[0].id)?'selected':''}>${esc(f.name_ar)}</option>`).join('')}</select></div>
   ${k.month?`<div class="f" style="margin:0"><label>الشهر</label>${PSM_DMY.month({cls:'pk_mon',value:PSM_DMY.curMonth()})}</div>`:''}
   <div class="f" style="margin:0;flex:1;min-width:210px"><label>${esc(k.label)}</label><input type="file" class="pk_file" accept="image/*,application/pdf,.doc,.docx,.xls,.xlsx"></div>
   <button class="btn gold pk_btn" style="min-height:44px">رفع الملف</button>
  </div>
  <div class="err pk_err" style="margin-top:8px"></div>
  <div class="pk_list" style="margin-top:8px"></div>
 </div>`;
 const top=main.querySelector('.top');
 if(top&&top.parentNode===main&&top.nextSibling)main.insertBefore(host,top.nextSibling);else main.insertBefore(host,main.firstChild);
 const fs=host.querySelector('.pk_fac'),mo=host.querySelector('.pk_mon'),fi=host.querySelector('.pk_file'),bt=host.querySelector('.pk_btn'),er=host.querySelector('.pk_err'),ls=host.querySelector('.pk_list');
 const draw=async()=>{
  ls.innerHTML='<div style="color:#889">جاري التحميل...</div>';
  const q=await sb.from('qfiles').select('*').eq('link_table',kind).eq('facility_id',fs.value).order('created_at',{ascending:false}).limit(100);
  const rows=q.data||[];
  ls.innerHTML=rows.length?rows.map(f=>`<div style="display:flex;gap:8px;align-items:center;justify-content:space-between;padding:6px 0;border-bottom:1px solid #edf2fb;flex-wrap:wrap"><span>${esc(f.file_name||f.title)} <small style="color:#889">${PSM_DMY.disp(f.created_at)}</small></span>${canDlPlan()?`<button class="dlb" data-f="${f.id}">تحميل</button><button class="dlx" data-x="${f.id}" style="margin-inline-start:6px;background:#c0392b;color:#fff;border:0;border-radius:8px;padding:4px 10px">حذف</button>`:'<small style="color:#889">التحميل للمستر والسوبر أدمن</small>'}</div>`).join(''):'<div style="color:#889">لا توجد ملفات مرفوعة بعد</div>';
  ls.querySelectorAll('button[data-f]').forEach(b=>b.onclick=async e=>{e.preventDefault();const f=rows.find(x=>x.id===b.dataset.f);if(f)await dl(f)});
 ls.querySelectorAll('button[data-x]').forEach(b=>b.onclick=async e=>{e.preventDefault();if(!await PSM_UI.ask('حذف هذا الملف؟'))return;const rr=await sb.from('qfiles').delete().eq('id',b.dataset.x);if(rr.error){alert('تعذر الحذف: '+rr.error.message);return}draw()});
 };
 fs.onchange=draw; if(mo)mo.onchange=draw;
 bt.onclick=async()=>{
  const f=fi.files[0];
  if(!f){er.textContent='اختر ملفاً';return}
  if(k.month&&!mo.value){er.textContent='اختر الشهر';return}
  bt.disabled=true;er.textContent='جاري الرفع...';
  const r=await planUp(kind,fs.value,mo?mo.value:'',f);
  bt.disabled=false;er.textContent=r.ok?'تم رفع الملف':(r.dup?r.e:('تعذر الرفع ('+(r.e||'')+')'));
  if(r.ok){fi.value='';draw()}
 };
 await draw();
}
const _capaBase=PAGES.capa;
PAGES.capa=async function(){await _capaBase();await planMount('capa_files')};
const _audBase=PAGES.aud;
PAGES.aud=async function(){await _audBase();await satBoard()};

/* ---- SAT files board: month groups + per-hospital status + filters + paging ---- */
function satMonths(from,to){
 const a=[];let y=+from.slice(0,4),m=+from.slice(5,7);const ty=+to.slice(0,4),tm=+to.slice(5,7);
 while((y<ty||(y===ty&&m<=tm))&&a.length<240){a.push(y+'-'+String(m).padStart(2,'0'));m++;if(m>12){m=1;y++}}
 return a;
}
async function satBoard(){
 const k=PLANK.sat_files,main=$('#main');
 const list=(isHQ()?facs:facs.filter(f=>me&&f.id===me.facility_id)).filter(f=>f.status!=='archived');
 if(!list.length)return;
 const now=new Date(),cur=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0');
 const st=satBoard._st=satBoard._st||{fac:'all',from:'',to:'',pg:0,open:{}};
 const _cm=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0');if(!st.from)st.from=_cm;if(!st.to)st.to=_cm;
 if(!st.to)st.to=cur;
 if(st.open[cur]===undefined)st.open[cur]=true;
 const host=document.createElement('div');host.id='pk_sat_files';
 host.innerHTML=`<div class="card" style="margin-bottom:10px">
  <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:end">
   <div class="f" style="margin:0;min-width:170px"><label>المنشأة</label><select class="sb_fac"><option value="all" ${st.fac==='all'?'selected':''}>كل المستشفيات</option>${list.map(f=>`<option value="${f.id}" ${f.id===st.fac?'selected':''}>${esc(f.name_ar)}</option>`).join('')}</select></div>
   <div class="f" style="margin:0"><label>من شهر</label>${PSM_DMY.month({cls:'sb_from',value:st.from})}</div>
   <div class="f" style="margin:0"><label>إلى شهر</label>${PSM_DMY.month({cls:'sb_to',value:st.to})}</div>
  </div>
  <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:end;margin-top:10px;border-top:1px solid #edf2fb;padding-top:10px">
   <div class="f" style="margin:0;min-width:170px"><label>المستشفى للرفع</label><select class="pk_fac">${list.map(f=>`<option value="${f.id}" ${f.id===((me&&me.facility_id)||list[0].id)?'selected':''}>${esc(f.name_ar)}</option>`).join('')}</select></div>
   <div class="f" style="margin:0"><label>الشهر</label>${PSM_DMY.month({cls:'pk_mon',value:cur})}</div>
   <div class="f" style="margin:0;flex:1;min-width:190px"><label>${esc(k.label)}</label><input type="file" class="pk_file" accept="image/*,application/pdf,.doc,.docx,.xls,.xlsx"></div>
   <button class="btn gold pk_btn" style="min-height:44px">رفع الملف</button>
  </div>
  <div class="err pk_err" style="margin-top:8px"></div>
  <div class="sb_board" style="margin-top:12px"></div>
  <div class="sb_pg" style="display:flex;gap:8px;justify-content:center;align-items:center;margin-top:12px;flex-wrap:wrap"></div>
 </div>`;
 const top=main.querySelector('.top');
 if(top&&top.parentNode===main&&top.nextSibling)main.insertBefore(host,top.nextSibling);else main.insertBefore(host,main.firstChild);
 const fs=host.querySelector('.sb_fac'),fr=host.querySelector('.sb_from'),to=host.querySelector('.sb_to');
 const pf=host.querySelector('.pk_fac'),mo=host.querySelector('.pk_mon'),fi=host.querySelector('.pk_file'),bt=host.querySelector('.pk_btn'),er=host.querySelector('.pk_err');
 const bd=host.querySelector('.sb_board'),pg=host.querySelector('.sb_pg');
 const PER=4;
 const draw=async()=>{
  bd.innerHTML='<div style="color:#889">جاري التحميل...</div>';pg.innerHTML='';
  const r=await sb.from('qfiles').select('*').eq('link_table','sat_files').order('created_at',{ascending:false}).limit(2000);
  const all=r.data||[];
  const monthOf=f=>((f.details&&f.details.month)||String(f.created_at||'').slice(0,7)||'');
  const bym={};all.forEach(f=>{const m=monthOf(f);if(!m)return;(bym[m]=bym[m]||[]).push(f)});
  let ms=satMonths(st.from,st.to).reverse();
  const fsel=st.fac;
  const hits=f=>!fsel||fsel==='all'||f.facility_id===fsel;
  const facsToShow=fsel==='all'?list:list.filter(f=>f.id===fsel);
  const pages=Math.max(1,Math.ceil(ms.length/PER));
  if(st.pg>=pages)st.pg=pages-1;
  const shown=ms.slice(st.pg*PER,st.pg*PER+PER);
  const tot=shown.reduce((n,m)=>n+facsToShow.filter(f=>((bym[m]||[]).some(x=>x.facility_id===f.id&&hits(x)))).length,0);
  const need=shown.length*facsToShow.length;
  let html='';
  if(!shown.length)html='<div style="color:#889">لا توجد شهور في هذا النطاق</div>';
  shown.forEach(m=>{
   const files=(bym[m]||[]).filter(hits);
   const got=facsToShow.filter(f=>files.some(x=>x.facility_id===f.id)).length;
   const op=st.open[m]!==false;
   const pct=need?Math.round(100*got/Math.max(1,shown.length*facsToShow.length)):0;
   html+=`<div style="border:1px solid #dfe8f7;border-radius:10px;margin-bottom:8px;overflow:hidden">
    <div class="sb_mh" data-m="${m}" style="display:flex;gap:10px;align-items:center;justify-content:space-between;padding:10px 12px;background:${m===cur?'linear-gradient(90deg,#0f3270,#1b4fa3)':'#f3f6fc'};color:${m===cur?'#fff':'#0f3270'};cursor:pointer;font-weight:700">
     <span>${esc(mTxt(m))} ${m===cur?'<small style="font-weight:400">(الشهر الحالي)</small>':''}</span>
     <span style="font-size:13px">${got} من ${facsToShow.length} ${op?'▾':'▸'}</span>
    </div>`;
   if(op){
    html+=`<div style="padding:4px 8px 8px">`;
    facsToShow.forEach(f=>{
     const mine=files.filter(x=>x.facility_id===f.id).sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)));
     const top1=mine[0];
     html+=`<div style="display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:7px 6px;border-bottom:1px solid #edf2fb">
      <span style="min-width:150px;font-weight:600">${esc(f.name_ar)}</span>
      <span style="min-width:90px;text-align:center;border-radius:20px;padding:2px 10px;font-size:12.5px;font-weight:700;${top1?'background:#e8f6ee;color:#1e8449':'background:#fdecea;color:#922b21'}">${top1?'✔ تم الرفع':'✖ لم يُرفع'}</span>
      <span style="flex:1;min-width:170px;color:#445;font-size:13px">${top1?esc(top1.file_name||top1.title)+' <small style="color:#889">'+PSM_DMY.disp(top1.created_at)+'</small>':'<span style="color:#889">لا يوجد ملف لهذا الشهر</span>'}</span>
      <span style="display:flex;gap:6px;align-items:center">${top1&&canDlPlan()?`<button class="dlb" data-f="${top1.id}">تحميل</button><button class="dlx" data-x="${top1.id}" style="margin-inline-start:6px;background:#c0392b;color:#fff;border:0;border-radius:8px;padding:4px 10px">حذف</button>`:''}${mine.length>1?`<button class="btn sm ghost sb_more" data-m="${m}" data-f="${f.id}">نسخ أقدم (${mine.length-1})</button>`:''}</span>
     </div>`;
     if(mine.length>1&&st.open['v'+m+f.id]){
      mine.slice(1).forEach(old=>{
       html+=`<div style="display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:5px 6px 5px 22px;background:#fafcff;border-bottom:1px solid #edf2fb;font-size:12.5px;color:#667">
        <span>↳ ${esc(old.file_name||old.title)} <small>${PSM_DMY.disp(old.created_at)}</small></span>
        <span>${canDlPlan()?`<button class="dlb" data-f="${old.id}">تحميل</button>`:''}</span></div>`;
      });
     }
    });
    html+=`</div>`;
   }
   html+=`</div>`;
  });
  bd.innerHTML=html;
  if(pages>1)pg.innerHTML=`<button class="btn sm ghost sb_prev" ${st.pg<=0?'disabled':''}>السابق</button><span style="color:#445;font-size:13px">صفحة ${st.pg+1} من ${pages}</span><button class="btn sm ghost sb_next" ${st.pg>=pages-1?'disabled':''}>التالي</button>`;
  bd.querySelectorAll('.sb_mh').forEach(h=>h.onclick=()=>{const m=h.dataset.m;st.open[m]=st.open[m]===false;draw()});
  bd.querySelectorAll('.sb_more').forEach(b=>b.onclick=()=>{const k2='v'+b.dataset.m+b.dataset.f;st.open[k2]=!st.open[k2];draw()});
  bd.querySelectorAll('button[data-f]').forEach(b=>b.onclick=async e=>{e.preventDefault();const f=all.find(x=>x.id===b.dataset.f);if(f)await dl(f)});
  bd.querySelectorAll('button[data-x]').forEach(b=>b.onclick=async e=>{e.preventDefault();if(await qfDel(b.dataset.x))draw()});
  const pv=pg.querySelector('.sb_prev'),nx=pg.querySelector('.sb_next');
  if(pv)pv.onclick=()=>{if(st.pg>0){st.pg--;draw()}};
  if(nx)nx.onclick=()=>{if(st.pg<pages-1){st.pg++;draw()}};
 };
 fs.onchange=()=>{st.fac=fs.value;st.pg=0;draw()};
 fr.onchange=()=>{if(fr.value&&to.value&&fr.value>to.value){er.textContent='نطاق الشهور غير صحيح';return}st.from=fr.value||st.from;st.to=to.value||st.to;st.pg=0;draw()};
 to.onchange=()=>{if(fr.value&&to.value&&fr.value>to.value){er.textContent='نطاق الشهور غير صحيح';return}st.from=fr.value||st.from;st.to=to.value||st.to;st.pg=0;draw()};
 bt.onclick=async()=>{
  const f=fi.files[0];
  if(!f){er.textContent='اختر ملفاً';return}
  if(!mo.value){er.textContent='اختر الشهر';return}
  bt.disabled=true;er.textContent='جاري الرفع...';
  const r=await planUp('sat_files',pf.value,mo.value,f);
  bt.disabled=false;fi.value='';
  er.textContent=r.ok?'تم رفع الملف':(r.dup?r.e:('تعذر الرفع ('+(r.e||'')+')'));
  if(r.ok){st.from=st.from<mo.value?st.from:mo.value;st.to=st.to>mo.value?st.to:mo.value;st.open[mo.value]=true;draw()}
 };
 draw();
}

/* ---- التقارير: quarterly report (التقرير الربع سنوي) ---- */
PLANK.rep_files={sec:'التقارير',month:false,label:'التقرير الربع سنوي المعتمد (ممسوح بعد التوقيع)'};
const QN=['الأول','الثاني','الثالث','الرابع'];
const qRange=(y,q)=>{const s=y+'-'+String((q-1)*3+1).padStart(2,'0');const e=y+'-'+String(q*3).padStart(2,'0');const ms=[0,1,2].map(i=>y+'-'+String((q-1)*3+1+i).padStart(2,'0'));return {s:s+'-01',e:(q===4?(y+1)+'-01':y+'-'+String(q*3+1).padStart(2,'0'))+'-01',ms}};
const repPriority=(l,i)=>{const s=(+l||0)*(+i||0);return s>=15?'عالية':s>=8?'متوسطة':s>0?'منخفضة':'-'};
const RSET_DEF={risk_name:'',risk_dir:'مديرية الشئون الصحية بمطروح',risk_dept:'إدارة سلامة المرضى',director:'',coord:'',target_nur:'',target_dr:'',target_tec:'',target_adm:'',target_sup:'',target_oth:'',collectors:{},target_fac:'',grp:{}};
async function repGather(fac,y,q){
 const R=qRange(y,q);
 const [cp,tr,rk,tm,pj,st,kv,rp,inc]=await Promise.all([
  sb.from('capa').select('id,title,status,details,created_at').eq('facility_id',fac).gte('created_at',R.s).lt('created_at',R.e).order('created_at'),
  sb.from('trainings').select('id,title,status,details,created_at').eq('facility_id',fac).order('created_at').limit(2000),
  sb.from('risks').select('id,title,status,details,created_at').eq('facility_id',fac).order('created_at').limit(500),
  sb.from('ps_team').select('*').eq('facility_id',fac).order('created_at'),
  sb.from('ps_projects').select('*').eq('facility_id',fac).order('created_at'),
  sb.from('ps_settings').select('*').eq('facility_id',fac).limit(1),
  sb.from('psikpi_values').select('month,kpi,num,den,responsible').eq('facility_id',fac).in('month',R.ms),
  sb.from('ps_reports').select('*').eq('facility_id',fac).eq('title',y+'-Q'+q).limit(1),
  sb.from('incidents').select('id',{count:'exact',head:true}).eq('facility_id',fac).gte('created_at',R.s).lt('created_at',R.e)]);
 const sets=Object.assign({},RSET_DEF,(st.data&&st.data[0]&&st.data[0].details)||{});
 const sessions=(tr.data||[]).filter(r=>{const d=r.details||{};return d.kind==='session'&&String(d.session_date||'').slice(0,10)>=R.s&&String(d.session_date||'').slice(0,10)<R.e});
 const projects=(pj.data||[]).filter(r=>{const dt=String((r.details||{}).date||'');return !dt||(dt>=R.s&&dt<R.e)});
 const kpiAgg={};(kv.data||[]).forEach(r=>{const p=kPct(r.num,r.den);if(p===null)return;(kpiAgg[r.kpi]=kpiAgg[r.kpi]||[]).push(p)});
 return {fac,y,q,R,sets,capa:cp.data||[],sessions,risks:rk.data||[],team:tm.data||[],projects,kpiAgg,kpiResp:Object.fromEntries((kv.data||[]).filter(r=>r.responsible).map(r=>[r.kpi,r.responsible])),rep:(rp.data&&rp.data[0])||null,ovr:inc.count||0,manual:((rp.data&&rp.data[0]&&rp.data[0].details)||{}).manual||{}};
}
const REP_G=['المؤشرات الفنية GSR KPIs','المؤشرات الإدارية: رضا المرضى ومقترحاتهم','المؤشرات الإدارية: التردد'];
const REP_OPT={assessed:['','نعم','لا','جاري'],method:['','Risk matrix','FMEA','HFMEA','أخرى'],plans:['','نعم','لا','جزئياً'],place:['رأس العمل','المستشفى','قاعة التدريب','خارج المستشفى'],job:['منسق الفريق','عضو الفريق'],meth:['FOCUS PDCA','PDCA','Lean','Six Sigma']};
const repMonths=d=>d.R.ms.map(m=>AM[+String(m).slice(5,7)-1]).join(' ');
const repTitle=d=>'تقرير الربع سنوي ('+QN[d.q-1]+') عن أشهر '+repMonths(d);
function repModel(d){
 const M=d.manual,S=d.sets,fn=facName(d.fac),R=M.risk||{};
 const stl=s=>ST[s]||s||'';
 const pct=(a,b)=>b&&a?(Math.min(100,Math.round(a/b*1000)/10))+'%':'';
 const capa=d.capa.map((r,i)=>{const x=r.details||{},m=(M.capa||{})[r.id]||{};return [i+1,fn,r.title||x.action||'',x.owner||'',m.obst||'',m.done||stl(r.status)]});
 (M.plans||[]).forEach((p,j)=>capa.push([capa.length+1,fn,p.plan||'',p.owner||'',p.obst||'',p.done||'']));
 const tN=+S.target_nur||0,tD=+S.target_dr||0,tT=+S.target_tec||0,tA=+S.target_adm||0,tS=+S.target_sup||0,tO=+S.target_oth||0,tAll=tN+tD+tT+tA+tS+tO,tF=+S.target_fac||tAll||0;
 const trn=d.sessions.map((r,i)=>{const x=r.details||{},a=x.att||{},m=(M.trn||{})[r.id]||{};const done=['nur','dr','tec','adm','sup','oth'].reduce((z,k)=>z+(+a[k]||0),0);return [i+1,fn,tN||'',tD||'',tT||'',tA||'',tS||'',tO||'',done||'',pct(done,tAll),m.place||'رأس العمل',r.title||x.topic||'']});
 const trnF=d.sessions.map((r,i)=>{const x=r.details||{},a=x.att||{},m=(M.trn||{})[r.id]||{};const tot=Object.values(a).reduce((s,v)=>s+(+v||0),0);return [i+1,fn,tF||'',tot||'',pct(tot,tF),m.place||'رأس العمل',r.title||x.topic||'']});
 const months={};d.sessions.forEach(r=>{const x=r.details||{},a=x.att||{},mo=String(x.session_date||'').slice(0,7);const t=Object.values(a).reduce((s,v)=>s+(+v||0),0);const o=months[mo]=months[mo]||{n:0,t:0};o.n++;o.t+=t});
 const trnM=d.R.ms.map(mo=>[mTxt(mo),(months[mo]||{n:0}).n,(months[mo]||{t:0}).t]);
 const team=d.team.map((r,i)=>{const x=r.details||{};return [i+1,r.title,x.qual||'',x.job||'',x.phone||'',x.email||'']});
 const proj=d.projects.map((r,i)=>{const x=r.details||{};return [x.fac||fn,r.title,x.method||'FOCUS PDCA',x.owner||'',x.date||'']});
 const hi=d.risks.filter(r=>{const x=r.details||{};return repPriority(x.likelihood,x.impact)==='عالية'}).map(r=>r.title||(r.details||{}).description||'');
 const autoPrior=hi.join('، ');
 const rAss=R.assessed!==undefined?R.assessed:(d.risks.length?'نعم':''),rMeth=R.method!==undefined?R.method:(d.risks.length?'Risk matrix':'');
 const risk=[[S.risk_dept||'',fn,[rAss,rMeth].filter(Boolean).join(' - '),R.prior!==undefined?R.prior:autoPrior,R.fmea||'',[R.plansDone,R.plans].filter(Boolean).join(' - '),R.owner||S.risk_name||'']];
 const risk5=[[S.risk_name||'',S.risk_dir||'',S.risk_dept||'']];
 const g=S.grp||{};
 const kp=REP_G.map((n,i)=>{const c=g['g'+(i+1)]||{};return [fn,n,c.name||'',c.job||'']});
 const kp24=KPIS.map((k,i)=>{const a=d.kpiAgg[k[0]];const c=(S.collectors||{})[k[0]]||{};return [i+1,fn,k[1],c.name||d.kpiResp[k[0]]||'',c.job||'',a&&a.length?avgArr(a,1)+'%':'لم يُسجل']});
 return {capa,trn,trnF,trnM,team,proj,risk,risk5,kp,kp24,autoPrior,rAss,rMeth};
}
const RH={capa:['م','اسم المستشفى','الخطة التصحيحية مستكملة','المسؤول عن تنفيذ الخطة','المعوقات','ما تم تنفيذه'],trn:['م','اسم المستشفى','المستهدف من التمريض (عدد)','المستهدف من الأطباء (عدد)','المستهدف من الفنيين (عدد)','المستهدف من الإداريين (عدد)','المستهدف من الخدمات المعاونة (عدد)','المستهدف من أخرى (عدد)','عدد ما تم تدريبه','النسبة','مكان التدريب','موضوع التدريب'],trnF:['م','اسم المنشأة','المستهدف (عدد)','عدد ما تم تدريبه','النسبة','مكان التدريب','موضوع التدريب'],trnM:['الشهر','عدد الجلسات','إجمالي الحضور'],team:['م','الاسم','المؤهل','الوظيفة','رقم الهاتف','البريد الإلكتروني'],proj:['اسم المنشأة','اسم مشروع التحسين','المنهج العلمي المتبع','المسؤول عن التنفيذ','التاريخ'],risk5:['اسم مسؤول المخاطر','المديرية','الإدارة'],risk:['اسم الإدارة','اسم المستشفى','هل تم تقييم المخاطر / أسلوب التقييم','أولويات المخاطر لهذا العام','أسلوب FMEA للتعامل مع المخاطر ذات الأولوية لكل قسم','هل تم عمل الخطط التصحيحية المستخدمة مع باقي المخاطر','مسؤول المخاطر / مسؤول القسم'],kp:['اسم المستشفى','اسم المؤشر','اسم المسؤول عن تجميع البيانات','الوظيفة'],kp24:['م','المستشفى','المؤشر','مسؤول التجميع','الوظيفة','متوسط الربع']};
const REP_SEC={capa:'أولًا: الالتزام بتنفيذ الخطط الموضوعة',trn:'ثانيًا: الالتزام بتدريب العاملين طبقًا للخطة الموضوعة',team:'ثالثًا: تحديث فريق سلامة المرضى بالمستشفى',proj:'رابعًا: متابعة مشاريع التحسين',risk5:'خامسًا: تحديد مسؤول مخاطر بكل من المديرية والإدارة',risk:'سادسًا: التقييم الدوري للمخاطر في المستشفيات',kp:'سابعًا: المؤشرات'};
function repHead(d,logoUrl){
 const fl=(facs.find(x=>x.id===d.fac)||{}).logo_url||logoUrl||'';
 return `<div style="display:flex;align-items:center;justify-content:space-between;border-bottom:4px double #d9a521;padding-bottom:8px;margin-bottom:10px"><img src="${logoUrl||''}" alt="" style="height:78px;max-width:120px;object-fit:contain"><div style="text-align:center;font-weight:700;line-height:1.7">محافظة مطروح<br>مديرية الشئون الصحية<br>إدارة سلامة المرضى<div style="color:#0f3270;font-size:14px;margin-top:4px">${esc(facName(d.fac))}</div></div><img src="${fl}" alt="" style="height:78px;max-width:120px;object-fit:contain" onerror="this.onerror=null;this.src='${logoUrl||''}'"></div>`;
}
function repHtml(d,logoUrl){
 const M=d.manual,S=d.sets,mdl=repModel(d);
 const tbl=(h,rows,emp)=>`<table><thead><tr>${h.map(x=>`<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${rows.length?rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join(''):`<tr><td colspan="${h.length}" style="color:#888;height:34px">${emp||''}</td></tr>`}</tbody></table>`;
 const sec=(t,b)=>`<div class="sec"><div class="sh">${t}</div>${b}</div>`;
 const coord=S.coord||((d.team.find(r=>/منسق/.test((r.details||{}).job||''))||{}).title)||'';
 const members=d.team.map(r=>esc(r.title)).join('<br>');
 const sign=`<div class="sg"><div><b>أعضاء فريق سلامة المرضى</b><div style="margin-top:6px;line-height:1.8">${members}</div><div class="ln">التوقيع: ....................</div></div><div><b>منسق الفريق</b><div style="margin-top:6px">${esc(coord)}</div><div class="ln">التوقيع: ....................</div></div><div><b>مدير المستشفى</b><div style="margin-top:6px">${esc(S.director||'')}</div><div class="ln">التوقيع والختم: ....................</div></div></div>`;
 const extra='';
 return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>${esc(repTitle(d))}</title><style>
@page{size:A4 landscape;margin:8mm}*{box-sizing:border-box}body{font-family:Tahoma,Arial,sans-serif;font-size:10.5px;color:#111;margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}
table.pg{width:100%;border:0;margin:0}table.pg>thead{display:table-header-group}table.pg>thead>tr>td,table.pg>tbody>tr>td{border:0;padding:0;background:none;text-align:right;vertical-align:top}
h1{text-align:center;font-size:19px;color:#fff;background:linear-gradient(90deg,#0f3270,#1b4fa3);border-radius:8px;padding:8px;margin:8px 0 4px;border-bottom:3px solid #d9a521}.sub{text-align:center;margin-bottom:10px;font-weight:700}
.sec{margin:10px 0;page-break-inside:auto}.sh{background:#0f3270;color:#fff;padding:5px 10px;font-weight:700;border-radius:4px;margin-bottom:4px;page-break-after:avoid}
table{width:100%;max-width:100%;border-collapse:collapse;margin:3px 0;table-layout:auto}th,td{border:1px solid #556;padding:3px 4px;text-align:center;vertical-align:middle;word-break:break-word;overflow-wrap:anywhere}th{background:#dfe8f7;font-size:9.5px;line-height:1.25}tr{page-break-inside:avoid}tbody tr:nth-child(even){background:#f6f8fc}
.nt{border:1px solid #556;padding:6px;min-height:34px;white-space:pre-wrap;margin:3px 0;text-align:right}.sg{display:flex;justify-content:space-around;gap:10px;margin-top:22px;text-align:center;page-break-inside:avoid}.sg>div{flex:1}.ln{margin-top:26px;color:#555}
.pb{page-break-before:always}</style></head><body>
<table class="pg"><thead><tr><td>${repHead(d,logoUrl)}</td></tr></thead><tbody><tr><td>
<h1>${esc(repTitle(d))}</h1><div class="sub">${esc(facName(d.fac))} - ${d.y}</div>
${sec(REP_SEC.capa,tbl(RH.capa,mdl.capa))}
${sec(REP_SEC.trn,tbl(RH.trn,mdl.trn)+'<div style="margin-top:6px;text-align:right"><b><u>على مستوى المنشأة</u></b></div>'+tbl(RH.trnF,mdl.trnF))}
${sec(REP_SEC.team,tbl(RH.team,mdl.team))}
${sec(REP_SEC.proj,tbl(RH.proj,mdl.proj))}
${sec(REP_SEC.risk5,tbl(RH.risk5,mdl.risk5))}
${sec(REP_SEC.risk,tbl(RH.risk,mdl.risk))}
<div style="page-break-inside:avoid">${sec(REP_SEC.kp,'<div style="text-align:right;margin:2px 0 4px">الالتزام بالحصر الشامل للمؤشرات المطلوبة كمرحلة أولى لجميع المستشفيات بالمحافظة (شهريًا).</div>'+tbl(RH.kp,mdl.kp))}
${M.notes?`<div class="sec"><div class="sh">ملاحظات</div><div class="nt">${esc(M.notes)}</div></div>`:''}
${extra}
${sign}
</div>
</td></tr></tbody></table>
<script>window.onload=function(){setTimeout(function(){window.print()},400)}<\/script></body></html>`;
}
function kpPrintHead(st){
 const lg=location.origin+location.pathname.replace(/[^\/]*$/,'')+'logo.webp';
 const f=facs.find(x=>x.id===st.fac)||{};const fl=st.fac==='all'?'data:image/jpeg;base64,'+DIR_LOGO_B64:(f.logo_url||lg);
 const nm=st.fac==='all'?'مؤشرات سلامة المرضى بالمستشفيات':f.name_ar||'';
 const mt=st.to&&st.to>st.month?'من '+mTxt(st.month)+' إلى '+mTxt(st.to):'عن شهر '+mTxt(st.month);
 return `<style>.kpph{display:none}@media print{#main>*{display:none!important}#main>.kpph,#main>.kpt{display:block!important}.side,.bpFabWrapper,#pwa,.pwa{display:none!important}html,body{height:auto!important;overflow:visible!important}.main,#main{position:static!important;height:auto!important;overflow:visible!important;margin:0!important;padding:0!important}.kpph{margin-bottom:6px}}</style><div class="kpph"><div style="display:flex;align-items:center;justify-content:space-between;border-bottom:4px double #d9a521;padding-bottom:8px;margin-bottom:10px"><img src="${lg}" alt="" style="height:78px;max-width:120px;object-fit:contain"><div style="text-align:center;font-weight:700;line-height:1.7">محافظة مطروح<br>مديرية الشئون الصحية<br>إدارة سلامة المرضى<div style="color:#0f3270;font-size:14px;margin-top:4px">${esc(nm)}</div><div style="font-size:13px">مؤشرات سلامة المرضى ${mt}</div></div><img src="${fl}" alt="" style="height:78px;max-width:120px;object-fit:contain" onerror="this.onerror=null;this.src='${lg}'"></div></div>`;
}
async function repXls(d){
 const PX=window.PSM_XLSX,mdl=repModel(d),M=d.manual;
 const tb=await PX.tbx('c',repTitle(d)+' - '+facName(d.fac)+' - '+d.y,d.fac);
 tb.signers=['أعضاء فريق سلامة المرضى','منسق الفريق','مدير المستشفى'];
 const sh=(n,t,k)=>({sheetName:n,title:t,header:RH[k],rows:mdl[k].length?mdl[k]:[RH[k].map((x,i)=>i?'':'لا توجد بيانات')],col1W:22,colW:20});
 const sheets=[sh('الخطط',REP_SEC.capa,'capa'),sh('التدريب',REP_SEC.trn,'trn'),sh('التدريب بالمنشأة','ثانيًا: على مستوى المنشأة','trnF'),sh('الفريق',REP_SEC.team,'team'),sh('المشاريع',REP_SEC.proj,'proj'),sh('مسؤول المخاطر',REP_SEC.risk5,'risk5'),sh('التقييم الدوري',REP_SEC.risk,'risk'),sh('المؤشرات',REP_SEC.kp,'kp')];

 PX.dlXlsx(PX.XB.buildSheets({titleLines:tb.titleLines,signers:tb.signers,logo:tb.logo,logo2:tb.logo2,hdr:tb.hdr,logoExt:tb.logoExt,colW:16,sheets}),'تقرير الربع سنوي - '+facName(d.fac)+' - '+d.y+' Q'+d.q+'.xlsx');
}
async function repSaveManual(d,manual){
 if(d.rep&&d.rep.status==='approved')return false;
 const row={facility_id:d.fac,title:d.y+'-Q'+d.q,status:(d.rep&&d.rep.status)||'draft',details:Object.assign({},(d.rep&&d.rep.details)||{},{year:d.y,quarter:d.q,manual:manual}),updated_at:new Date().toISOString()};
 const r=d.rep?await sb.from('ps_reports').update(row).eq('id',d.rep.id):await sb.from('ps_reports').insert(Object.assign({created_by:me&&me.id},row));
 return !r.error;
}
const repFld=(f,r,x)=>{const v=f[0]==='title'?(r?r.title:''):(x[f[0]]||'');if(f[2]!=='select')return `<input id="rc_${f[0]}" type="${f[2]||'text'}" value="${esc(v)}">`;const o=f[3].slice();if(v&&o.indexOf(v)<0)o.push(v);return `<select id="rc_${f[0]}">${o.map(z=>`<option ${z===(v||o[0])?'selected':''}>${esc(z)}</option>`).join('')}</select>`};
function repTeamDoc(fac,rows,logoUrl,word){
 const fn=facName(fac);
 const body=`<table class="tt"><thead><tr><th style="width:5%">م</th><th>الاسم</th><th>المؤهل</th><th style="width:14%">الوظيفة</th><th style="width:16%">رقم الهاتف</th><th style="width:24%">البريد الإلكتروني</th></tr></thead><tbody>${rows.length?rows.map((r,i)=>{const x=r.details||{};return `<tr><td>${i+1}</td><td>${esc(r.title)}</td><td>${esc(x.qual||'')}</td><td>${esc(x.job||'')}</td><td dir="ltr">${esc(x.phone||'')}</td><td dir="ltr" style="font-size:10.5px">${esc(x.email||'')}</td></tr>`}).join(''):'<tr><td colspan="6" style="height:34px;color:#888">لا يوجد أعضاء مسجلون</td></tr>'}</tbody></table>`;
 const head=word?`<p style="text-align:center;font-weight:bold;font-size:13pt;margin:0">محافظة مطروح<br>مديرية الشئون الصحية<br>إدارة سلامة المرضى<br>${esc(fn)}</p>`:repHead({fac},logoUrl);
 const css=`@page{size:A4;margin:12mm}body{font-family:Tahoma,Arial,sans-serif;font-size:12px;color:#111;margin:0}h2{text-align:center;color:#fff;background:#0f3270;border-bottom:3px solid #d9a521;padding:8px;margin:10px 0}table.tt{width:100%;max-width:100%;border-collapse:collapse;table-layout:fixed}table.tt th,table.tt td{border:1px solid #445;padding:6px 5px;text-align:center;vertical-align:middle;word-break:break-word;overflow-wrap:anywhere}table.tt th{background:#dfe8f7;color:#0f3270}table.tt tbody tr:nth-child(even){background:#f6f8fc}tr{page-break-inside:avoid}.sg2{display:flex;justify-content:space-between;gap:30px;margin-top:34px;text-align:center;page-break-inside:avoid}.sg2>div{flex:1}.ln2{margin-top:34px;color:#444}`;
 return `<!doctype html><html lang="ar" dir="rtl" xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>تشكيل فريق سلامة المرضى</title><style>${css}</style></head><body dir="rtl">${head}<h2>تشكيل فريق سلامة المرضى بالمستشفى</h2>${body}<div class="sg2"><div><b>توقيع الفريق</b><div class="ln2">....................................</div></div><div><b>مدير المنشأة</b><div class="ln2">التوقيع والختم: ....................</div></div></div>${word?'':'<script>window.onload=function(){setTimeout(function(){window.print()},400)}<\/script>'}</body></html>`;
}
const REP_CRUD={team:{tbl:'ps_team',label:'عضو الفريق',fields:[['title','الاسم'],['qual','المؤهل'],['job','الوظيفة','select',REP_OPT.job],['phone','رقم الهاتف'],['email','البريد الإلكتروني']],cols:RH.team.slice(1),pick:r=>{const x=r.details||{};return [r.title,x.qual,x.job,x.phone,x.email]}},
 proj:{tbl:'ps_projects',label:'مشروع تحسين',fields:[['title','اسم مشروع التحسين'],['method','المنهج العلمي المتبع','select',REP_OPT.meth],['owner','المسؤول عن التنفيذ'],['date','التاريخ','date']],cols:['اسم مشروع التحسين','المنهج العلمي المتبع','المسؤول عن التنفيذ','التاريخ'],pick:r=>{const x=r.details||{};return [r.title,x.method||'FOCUS PDCA',x.owner,x.date]}}};
const TLOGO_B64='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';
async function resUI(st){
 const box=document.getElementById('rs_box');if(!box)return;
 const rs=st.rs=st.rs||{code:null,title:'',q:'',from:'',to:'',pg:0,fac:'',kind:'',nm:''};
 const PS=50,bt=k=>k==='post'?'Post-Test':'Pre-Test',dt=s=>PSM_DMY.ar(s);
 const latIso=v=>esc(v).replace(/[A-Za-z][A-Za-z0-9\\-_.\\/ ]*[A-Za-z0-9]|[A-Za-z]/g,m=>'<bdi dir="ltr">'+m+'</bdi>');
 const g=id=>document.getElementById(id);
 const dtl=s=>arDT(s);
 if(!rs.code){
  box.innerHTML='<div class="card"><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end"><div class="f"><label>بحث باسم الاختبار</label><input id="rs_q" value="'+esc(rs.q)+'" placeholder="اسم أو كود الاختبار"></div><div class="f"><label>من تاريخ</label>'+PSM_DMY.cell({id:'rs_f',value:rs.from})+'</div><div class="f"><label>إلى تاريخ</label>'+PSM_DMY.cell({id:'rs_t',value:rs.to})+'</div><button class="btn gold" id="rs_go">بحث</button></div></div><div class="card" id="rs_l" style="overflow:auto">جارٍ التحميل…</div>';
  const go=()=>{rs.q=g('rs_q').value.trim();rs.from=g('rs_f').value;rs.to=g('rs_t').value;resUI(st)};
  g('rs_go').onclick=go;g('rs_q').onkeydown=e=>{if(e.key==='Enter')go()};
  const r=await sb.rpc('test_list2',{p_q:rs.q,p_from:rs.from||null,p_to:rs.to||null});
  const L=g('rs_l');if(!L)return;
  if(r.error){L.textContent='تعذر تحميل القائمة: '+r.error.message;return}
  const rows=r.data||[];
  const wl=n=>n===2?'محاولة':(n>=3&&n<=10)?'محاولات':'محاولة';
  L.innerHTML=rows.length?'<div class="psm-rl">'+rows.map(x=>{const n=+x.n||0;const pct=n?(Math.round(x.avg_pct)+'% · '+n+' '+wl(n)):'لسه مفيش نتائج';return '<div class="psm-rr" data-open="'+esc(x.code)+'"><div class="psm-rt" dir="auto">'+esc(x.title===x.code?('اختبار محذوف — '+x.code):String(x.title||'').replace(/\s*[-–—]?\s*(?:Pre|Post)-Test\s*/gi,' ').replace(/\s{2,}/g,' ').replace(/\s*[-–—]\s*$/,'').trim())+' <span style="font-size:11px;padding:1px 6px;border-radius:8px;background:'+(x.kind==='post'?'#e6f6ec':'#e8eefb')+'">'+bt(x.kind)+'</span></div><div style="font-size:13px;margin-top:4px;font-weight:700;color:'+(n?'#17693a':'var(--mut)')+'">'+pct+'</div><div class="psm-rd">'+dt(x.created_at)+'</div></div>'}).join('')+'</div>'+(rows.length>=300?'<div style="font-size:12px;color:var(--mut);margin-top:6px">أول 300 اختبار. استخدم البحث لتضييق القائمة.</div>':''):'لا توجد اختبارات مطابقة';
  L.querySelectorAll('[data-open]').forEach(tr=>tr.onclick=()=>{const x=rows.find(y=>y.code===tr.dataset.open);rs.code=x.code;rs.title=x.title;rs.pg=0;rs.fac='';rs.kind='';rs.nm='';rs.f2='';rs.t2='';resUI(st)});
  return;
 }
 box.innerHTML='<div class="card"><button class="btn sm ghost" id="rs_back">→ كل الاختبارات</button> <button class="btn sm gold" id="rs_pdf">📄 تقرير PDF</button> <button class="btn sm" id="rs_xls" style="background:#0f3270;color:#fff">📊 تقرير Excel</button> <b style="margin-right:8px">'+latIso(rs.title)+'</b><div id="rs_sum" style="font-size:13px;color:var(--mut);margin-top:6px"></div><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end;margin-top:8px"><div class="f"><label>المنشأة</label><select id="rs_fac"><option value="">الكل</option></select></div><div class="f"><label>النوع</label><select id="rs_k"><option value="">الكل</option><option value="pre">Pre-Test</option><option value="post">Post-Test</option></select></div><div class="f"><label>من</label>'+PSM_DMY.cell({id:'rs_f2',value:rs.f2})+'</div><div class="f"><label>إلى</label>'+PSM_DMY.cell({id:'rs_t2',value:rs.t2})+'</div><div class="f"><label>الاسم</label><input id="rs_nm" value="'+esc(rs.nm)+'"></div><button class="btn gold" id="rs_ap">تطبيق</button></div></div><div class="card" id="rs_cmp3" style="margin-top:10px">جارٍ التحميل…</div><div class="card" id="rs_tb" style="overflow:auto">جارٍ التحميل…</div>';
 g('rs_back').onclick=()=>{rs.code=null;resUI(st)};
 if(g('rs_pdf'))g('rs_pdf').onclick=()=>xrRun(rs,'pdf',g('rs_pdf'));
 if(g('rs_xls'))g('rs_xls').onclick=()=>xrRun(rs,'xls',g('rs_xls'));
 sb.rpc('test_compare_people',{p_code:rs.code}).then(r=>{
  const b=g('rs_cmp3');if(!b)return;
  const all=r.data||[],rows=all.filter(x=>x.matched),old=all.filter(x=>!x.matched);
  const oldN=old.reduce((s,x)=>s+(+x.pre_n||0)+(+x.post_n||0),0);
  const oldLine=oldN?' فيه '+oldN+' محاولة قديمة من غير رقم موبايل مش داخلة في الجدول ده.':'';
  let h='<b>فرق التقدم لكل شخص</b>';
  if(!rows.length){h+='<div style="margin-top:8px">لسه مفيش حد خد الامتحان ده برقم موبايل.'+oldLine+'</div>';b.innerHTML=h;return;}
  h+='<div style="overflow:auto"><table class="t" style="margin-top:8px"><thead><tr><th>الاسم</th><th>المنشأة</th><th>رقم الموبايل</th><th>Pre-Test %</th><th>Post-Test %</th><th>الفرق</th></tr></thead><tbody>';
  rows.forEach(x=>{
    const pa=x.pre_pct==null?null:Math.round(x.pre_pct),po=x.post_pct==null?null:Math.round(x.post_pct);
    const df=(pa!=null&&po!=null)?po-pa:null;
    h+='<tr><td>'+esc(x.taker_name)+'</td><td>'+esc(x.facility_name||'-')+'</td><td dir="ltr" style="text-align:center">'+esc(x.taker_phone||'-')+'</td><td>'+(pa==null?'-':pa+'%')+'</td><td>'+(po==null?'-':po+'%')+'</td><td style="font-weight:700;color:'+(df==null?'inherit':df>0?'#1a7f37':df<0?'#b42318':'inherit')+'">'+(df==null?'-':(df>0?'+':'')+df+'%')+'</td></tr>';
  });
  h+='</tbody></table></div><div style="font-size:12px;color:var(--mut);margin-top:6px">المقارنة برقم الموبايل: محاولات نفس الرقم بتتجمع مع بعض. مرتب بالفرق من الأكبر للأصغر، واللي لسه معملش البوست-تست تحت.'+oldLine+'</div>';
  b.innerHTML=h;
 });
 g('rs_k').value=rs.kind;
 const ap=()=>{rs.fac=g('rs_fac').value;rs.kind=g('rs_k').value;rs.f2=g('rs_f2').value;rs.t2=g('rs_t2').value;rs.nm=g('rs_nm').value.trim();rs.pg=0;load()};
 g('rs_ap').onclick=ap;g('rs_nm').onkeydown=e=>{if(e.key==='Enter')ap()};
 sb.rpc('test_facs',{p_code:rs.code}).then(r=>{const f=g('rs_fac');if(!f)return;(r.data||[]).forEach(x=>{const o=document.createElement('option');o.value=x.facility_name;o.textContent=x.facility_name;f.appendChild(o)});f.value=rs.fac});
 async function load(){
  const tb=g('rs_tb');if(!tb)return;tb.textContent='جارٍ التحميل…';
  const par={p_code:rs.code,p_fac:rs.fac,p_kind:rs.kind,p_from:rs.f2||null,p_to:rs.t2||null,p_name:rs.nm};
  let q=sb.from('test_results').select('created_at,taker_name,facility_name,score,total,kind,taker_ip,taker_dev',{count:'exact'}).eq('def_code',rs.code);
  if(rs.fac)q=q.eq('facility_name',rs.fac);if(rs.kind)q=q.eq('kind',rs.kind);
  if(rs.f2)q=q.gte('created_at',rs.f2+'T00:00:00Z');if(rs.t2)q=q.lte('created_at',rs.t2+'T23:59:59.999Z');
  if(rs.nm)q=q.ilike('taker_name','%'+rs.nm.replace(/[%_,()]/g,' ')+'%');
  q=q.order('created_at',{ascending:false}).range(rs.pg*PS,rs.pg*PS+PS-1);
  const [r,sm,fl]=await Promise.all([q,sb.rpc('test_stats',par),sb.rpc('test_dupflags',{p_code:rs.code})]);
  if(r.error){tb.textContent='تعذر تحميل النتائج: '+r.error.message;return}
  const tot=r.count||0,pages=Math.max(1,Math.ceil(tot/PS)),s0=(sm.data&&sm.data[0])||{};
  if(g('rs_sum'))g('rs_sum').textContent='عدد النتائج: '+(s0.n!=null?s0.n:tot);
  const R=r.data||[];
  const FL=(fl&&fl.data)||{},FIP=FL.ips||[],FDEV=FL.devs||[];
  tb.innerHTML=(R.length?'<table class="t"><thead><tr><th>التاريخ</th><th>الاسم</th><th>المنشأة</th><th>النوع</th><th>الدرجة</th><th>IP</th></tr></thead><tbody>'+R.map(x=>{const flg=(x.taker_ip&&FIP.indexOf(x.taker_ip)>=0)||(x.taker_dev&&FDEV.indexOf(x.taker_dev)>=0);return '<tr><td>'+esc(dtl(x.created_at))+'</td><td>'+esc(x.taker_name)+(flg?' <span title="نفس الشبكة أو نفس الجهاز مع اسم تاني" style="color:#b42318">⚠</span>':'')+'</td><td>'+esc(x.facility_name)+'</td><td>'+bt(x.kind)+'</td><td>'+x.score+'/'+x.total+'</td><td dir="ltr" style="font-size:11px;white-space:nowrap">'+esc(x.taker_ip||'-')+'</td></tr>'}).join('')+'</tbody></table>':'لا توجد نتائج')+
   '<div style="display:flex;gap:8px;align-items:center;justify-content:center;margin-top:10px"><button class="btn sm ghost" id="rs_pv" '+(rs.pg<=0?'disabled':'')+'>السابق</button><span style="font-size:13px">صفحة '+(rs.pg+1)+' من '+pages+'</span><button class="btn sm ghost" id="rs_nx" '+(rs.pg+1>=pages?'disabled':'')+'>التالي</button></div>';
  if(g('rs_pv'))g('rs_pv').onclick=()=>{rs.pg--;load()};if(g('rs_nx'))g('rs_nx').onclick=()=>{rs.pg++;load()};
 }
 load();
}
/* ================= Exam report: PDF + Excel (one exam, filters applied) ================= */
function xrB2U(b){if(!b)return '';try{let s='';const n=b.length;for(let i=0;i<n;i+=8192)s+=String.fromCharCode.apply(null,b.subarray(i,Math.min(n,i+8192)));return 'data:image/jpeg;base64,'+btoa(s)}catch(e){return ''}}
function xrWhen(s){return arDT(s)}
function xrWhenOld(s){try{return new Date(s).toLocaleString('en-GB',{timeZone:'Africa/Cairo',hour12:false}).slice(0,17)}catch(e){return String(s||'').slice(0,16)}}
/* اليوم بتوقيت القاهرة، مش UTC */
function psmTodayISO(){var d=new Date(),p=function(n){return (n<10?'0':'')+n};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())}
function xrDay(s){return arDT(s,true)}
function arDT(s,dayOnly){try{var d=new Date(s);if(isNaN(d.getTime()))return String(s||'');var iso=d.toLocaleDateString('en-CA',{timeZone:'Africa/Cairo'});if(dayOnly)return PSM_DMY.ar(iso);var tm=d.toLocaleTimeString('en-GB',{timeZone:'Africa/Cairo',hour12:false}).slice(0,5);return PSM_DMY.ar(iso)+' · '+tm}catch(e){return String(s||'').slice(0,10)}}
function xrN(v){return (v===null||v===undefined)?'—':String(v)}
function xrChunk(a,n){const o=[];for(let i=0;i<a.length;i+=n)o.push(a.slice(i,i+n));return o.length?o:[[]]}
const XR_CSS='@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;font-family:Tahoma,Arial,Cairo,sans-serif;direction:rtl;color:#16294d}'
 +'.pdfpage{width:794px;height:1122px;overflow:hidden;position:relative;background:#fff;padding:20px 26px 0}'
 +'.xh{display:flex;align-items:center;justify-content:space-between;border-bottom:4px double #d9a521;padding-bottom:7px;margin-bottom:9px}'
 +'.xh img{height:68px;max-width:110px;object-fit:contain}.xh .t{text-align:center;font-weight:700;line-height:1.65;font-size:12.5px}'
 +'.xb{background:linear-gradient(135deg,#0f3270,#1b4fa3);color:#fff;padding:9px 14px;border-bottom:4px solid #d9a521;border-radius:2px}'
 +'.xb b{font-size:15px;display:block}.xb span{font-size:11px;color:#cfe0ff}'
 +'.xk{display:flex;gap:7px;margin:10px 0}.xk>div{flex:1;border:1.5px solid #e4e9f5;border-radius:11px;padding:6px 3px;text-align:center}'
 +'.xk b{display:block;font-size:16px;color:#0f3270}.xk .g b{color:#1a8f4c}.xk span{font-size:10px;color:#6b7a99}'
 +'h3.xs{font-size:12.5px;margin:11px 0 5px;color:#0f3270}h3.xs:before{content:"";display:inline-block;width:4px;height:12px;background:#d9a521;border-radius:2px;margin-inline-end:6px;vertical-align:-1px}'
 +'table.xt{width:100%;border-collapse:collapse;font-size:10.5px}table.xt th,table.xt td{border:1px solid #445;padding:4px 3px;text-align:center;vertical-align:middle}'
 +'table.xt th{background:#dfe8f7;color:#0f3270;font-size:10px}table.xt tbody tr:nth-child(even){background:#f6f8fc}'
 +'.xf{position:absolute;bottom:0;left:0;right:0;padding:7px 26px;font-size:10px;color:#6b7a99;border-top:1px solid #e4e9f5;display:flex;justify-content:space-between}'
 +'.xnote{font-size:10px;color:#6b7a99;margin-top:6px}.xempty{padding:60px 20px;text-align:center;font-size:14px;color:#6b7a99}'
 +'.xt.xt-lg{font-size:12.5px}.xt.xt-lg th,.xt.xt-lg td{padding:9px 6px}.xt.xt-lg th{font-size:11.5px}'
 +'.xt.xt-md{font-size:12px}.xt.xt-md th,.xt.xt-md td{padding:6.5px 6px}'
 +'.xk.xk-lg{margin:14px 0}.xk.xk-lg>div{padding:15px 6px;border-radius:13px}.xk.xk-lg b{font-size:27px}.xk.xk-lg span{font-size:11.5px;line-height:1.7}'
 +'.xbul{font-size:12.5px;line-height:2.15}'
 +'.xnote.xnote-b{position:absolute;bottom:44px;left:26px;right:26px;margin:0;font-size:11px;line-height:1.9;border-top:1px solid #e4e9f5;padding-top:8px}';
async function xrFetch(rs){
 const PS=1000;let rows=[],from=0;
 for(;;){
  let q=sb.from('test_results').select('created_at,taker_name,facility_name,score,total,kind,taker_phone,answers').eq('def_code',rs.code);
  if(rs.fac)q=q.eq('facility_name',rs.fac);
  if(rs.kind)q=q.eq('kind',rs.kind);
  if(rs.f2)q=q.gte('created_at',rs.f2+'T00:00:00Z');
  if(rs.t2)q=q.lte('created_at',rs.t2+'T23:59:59.999Z');
  if(rs.nm)q=q.ilike('taker_name','%'+String(rs.nm).replace(/[%_,()]/g,' ')+'%');
  const r=await q.order('created_at',{ascending:true}).range(from,from+PS-1);
  if(r.error)throw new Error('تعذر جلب النتائج: '+r.error.message);
  const d=r.data||[];rows=rows.concat(d);
  if(d.length<PS||rows.length>20000)break;from+=PS;
 }
 return rows;
}
function xrAgg(rows){
 const list=rows.map(r=>{const t=+r.total||0,s=+r.score||0;return {created_at:r.created_at,taker_name:r.taker_name||'—',facility_name:r.facility_name||'—',kind:r.kind||'pre',taker_phone:r.taker_phone||'',score:s,total:t,pct:t?Math.round(s/t*1000)/10:null,answers:r.answers}}).filter(r=>r.pct!==null);
 const n=list.length;
 const avg=n?Math.round(list.reduce((a,b)=>a+b.pct,0)/n*10)/10:null;
 const max=n?Math.max.apply(null,list.map(r=>r.pct)):null, min=n?Math.min.apply(null,list.map(r=>r.pct)):null;
 const pass=list.filter(r=>r.pct>=80).length;
 const fm=new Map();
 list.forEach(r=>{const k=r.facility_name;const o=fm.get(k)||{name:k,n:0,sum:0,max:null,min:null,pass:0};
  o.n++;o.sum+=r.pct;o.max=o.max===null?r.pct:Math.max(o.max,r.pct);o.min=o.min===null?r.pct:Math.min(o.min,r.pct);if(r.pct>=80)o.pass++;fm.set(k,o)});
 const facs=Array.from(fm.values()).map(o=>({name:o.name,n:o.n,avg:Math.round(o.sum/o.n*10)/10,max:o.max,min:o.min,pass:o.pass})).sort((a,b)=>b.n-a.n||String(a.name).localeCompare(String(b.name),'ar'));
 const pm=new Map();
 list.forEach(r=>{const key=(r.taker_phone||'').trim()||('n:'+r.taker_name);const o=pm.get(key)||{name:r.taker_name,fac:r.facility_name,phone:r.taker_phone,pre:[],post:[]};
  (r.kind==='post'?o.post:o.pre).push(r.pct);pm.set(key,o)});
 const people=Array.from(pm.values()).map(o=>{const a=x=>x.length?Math.round(x.reduce((p,q)=>p+q,0)/x.length*10)/10:null;
  const pre=a(o.pre),post=a(o.post);
  return {name:o.name,fac:o.fac,phone:o.phone,pre:pre,post:post,diff:(pre!==null&&post!==null)?Math.round((post-pre)*10)/10:null}})
  .sort((x,y)=>((y.diff===null?-9999:y.diff)-(x.diff===null?-9999:x.diff))||String(x.name).localeCompare(String(y.name),'ar'));
 const qm=new Map();
 list.forEach(r=>{(Array.isArray(r.answers)?r.answers:[]).forEach(a=>{if(!a||!a.q)return;
  const o=qm.get(a.q)||{q:a.q,std:a.std||'',n:0,ok:0};o.n++;if(a.picked&&a.correct&&a.picked===a.correct)o.ok++;qm.set(a.q,o)});});
 const qs=Array.from(qm.values()).map(o=>({q:o.q,std:o.std,n:o.n,pct:o.n?Math.round(o.ok/o.n*100):0})).sort((a,b)=>a.pct-b.pct||String(a.std).localeCompare(String(b.std)));
 return {list:list,n:n,avg:avg,max:max,min:min,pass:pass,facs:facs,people:people,qs:qs};
}
function xrMeta(rs,rows){
 const dates=rows.map(r=>String(r.created_at||'').slice(0,10)).filter(Boolean).sort();
 const fp=[];
 if(rs.fac)fp.push('المنشأة: '+rs.fac);
 if(rs.kind)fp.push('النوع: '+(rs.kind==='post'?'Post-Test':'Pre-Test'));
 if(rs.f2)fp.push('من '+rs.f2);
 if(rs.t2)fp.push('إلى '+rs.t2);
 if(rs.nm)fp.push('الاسم يحتوي: '+rs.nm);
 return {title:rs.title,code:rs.code,from:dates[0]||'—',to:dates[dates.length-1]||'—',filters:fp.length?fp.join(' · '):'كل النتائج',today:xrDay(psmTodayISO())};
}
function xrEsc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]})}
function xrPages(A,M,LG){
 const head=(sub)=>'<div class="xh"><img src="'+LG.dept+'"><div class="t">محافظة مطروح<br>مديرية الشئون الصحية<br>إدارة سلامة المرضى</div><img src="'+LG.dir+'"></div>'+(sub||'');
 const pages=[];
 const facPages=xrChunk(A.facs,18);
 const kpi='<div class="xk">'
  +'<div><b>'+A.n+'</b><span>عدد المحاولات</span></div>'
  +'<div class="g"><b>'+xrN(A.avg)+'</b><span>متوسط النتيجة %</span></div>'
  +'<div><b>'+xrN(A.max)+'</b><span>أعلى نتيجة %</span></div>'
  +'<div><b>'+xrN(A.min)+'</b><span>أقل نتيجة %</span></div>'
  +'<div class="g"><b>'+(A.n?Math.round(A.pass/A.n*1000)/10:0)+'</b><span>نسبة النجاح (≥80%) %</span></div>'
  +'<div><b>'+A.facs.length+'</b><span>منشأة مشاركة</span></div></div>';
 if(!A.n){
  pages.push('<div class="pdfpage">'+head('<div class="xb"><b>تقرير اختبار — '+xrEsc(M.title)+'</b><span>كود الاختبار: '+xrEsc(M.code)+' · الفلاتر: '+xrEsc(M.filters)+'</span></div>')
   +'<div class="xempty">لسه مفيش نتائج مسجلة على الاختبار ده بالفلاتر الحالية.<br><span style="font-size:12px">لو الفلاتر متحددة، شيلها من شاشة النتائج وجرب تاني.</span></div></div>');
 }else{
  facPages.forEach((ch,ix)=>{
   const tbl='<table class="xt"><thead><tr><th style="width:40%">المنشأة</th><th>المحاولات</th><th>المتوسط</th><th>أعلى</th><th>أقل</th><th>ناجح (≥80%)</th></tr></thead><tbody>'
    +ch.map(f=>'<tr><td style="text-align:right">'+xrEsc(f.name)+'</td><td>'+f.n+'</td><td>'+f.avg+'</td><td>'+f.max+'</td><td>'+f.min+'</td><td>'+f.pass+'</td></tr>').join('')+'</tbody></table>';
   if(ix===0){
    pages.push('<div class="pdfpage">'+head('<div class="xb"><b>تقرير اختبار — '+xrEsc(M.title)+'</b><span>كود الاختبار: '+xrEsc(M.code)+' · النوع: '+(M.kind||'')+' · الفترة: '+M.from+' إلى '+M.to+' · الفلاتر: '+xrEsc(M.filters)+'</span></div>')
     +kpi+'<h3 class="xs">النتائج حسب المنشأة</h3>'+tbl
     +'<div class="xnote">النجاح محسوب على 80% من درجة الاختبار. المنشأة اللي مدخلتش الامتحان مش بتظهر هنا.</div></div>');
   }else{
    pages.push('<div class="pdfpage">'+head('<h3 class="xs">النتائج حسب المنشأة (تابع)</h3>')+tbl+'</div>');
   }
  });
  xrChunk(A.people,18).forEach((ch,ix)=>{
   const tbl='<table class="xt"><thead><tr><th style="width:26%">الاسم</th><th style="width:24%">المنشأة</th><th style="width:15%">رقم الموبايل</th><th>Pre-Test %</th><th>Post-Test %</th><th>الفرق</th></tr></thead><tbody>'
    +ch.map(p=>'<tr><td style="text-align:right">'+xrEsc(p.name)+'</td><td style="text-align:right">'+xrEsc(p.fac)+'</td><td dir="ltr">'+xrEsc(p.phone||'—')+'</td><td>'+xrN(p.pre)+'</td><td>'+xrN(p.post)+'</td><td>'+(p.diff===null?'—':(p.diff>0?'+':'')+p.diff)+'</td></tr>').join('')+'</tbody></table>';
   pages.push('<div class="pdfpage">'+head('<h3 class="xs">فرق التقدم لكل شخص (Pre-Test / Post-Test)'+(ix?' (تابع)':'')+'</h3>')+tbl
    +'<div class="xnote">التجميع برقم الموبايل: محاولات نفس الرقم بتتجمع. اللي معملش Post-Test لسه، خانته فاضية بشرطة.</div></div>');
  });
  xrChunk(A.list,24).forEach((ch,ix)=>{
   const tbl='<table class="xt"><thead><tr><th style="width:4%">م</th><th style="width:21%">الاسم</th><th style="width:21%">المنشأة</th><th style="width:13%">رقم الموبايل</th><th style="width:15%">التاريخ والوقت</th><th style="width:9%">النوع</th><th style="width:8%">الدرجة</th><th style="width:9%">النسبة</th></tr></thead><tbody>'
    +ch.map((r,j)=>'<tr><td>'+(ix*24+j+1)+'</td><td style="text-align:right">'+xrEsc(r.taker_name)+'</td><td style="text-align:right">'+xrEsc(r.facility_name)+'</td><td dir="ltr">'+xrEsc(r.taker_phone||'—')+'</td><td dir="ltr" style="font-size:9.5px">'+xrWhen(r.created_at)+'</td><td>'+(r.kind==='post'?'Post-Test':'Pre-Test')+'</td><td>'+r.score+'/'+r.total+'</td><td>'+r.pct+'%</td></tr>').join('')+'</tbody></table>';
   pages.push('<div class="pdfpage">'+head('<h3 class="xs">كل المحاولات — '+A.n+' محاولة'+(ix?' (تابع)':'')+'</h3>')+tbl
    +(ix?'':'<div class="xnote">كل المحاولات مذكورة بالاسم والمنشأة والموبايل والتاريخ والدرجة، من غير أي قص.</div>')+'</div>');
  });
  xrChunk(A.qs,18).forEach((ch,ix)=>{
   const tbl='<table class="xt"><thead><tr><th style="width:5%">م</th><th style="width:12%">معيار GAHAR</th><th>السؤال</th><th style="width:10%">إجابات</th><th style="width:11%">صحيح</th></tr></thead><tbody>'
    +ch.map((q,j)=>'<tr><td>'+(ix*18+j+1)+'</td><td dir="ltr" style="font-size:10px">'+xrEsc(q.std||'—')+'</td><td style="text-align:right;font-size:10px">'+xrEsc(String(q.q).replace(/\n/g,' '))+'</td><td>'+q.n+'</td><td style="font-weight:800">'+q.pct+'%</td></tr>').join('')+'</tbody></table>';
   pages.push('<div class="pdfpage">'+head('<h3 class="xs">تحليل الأسئلة — نسبة الإجابة الصحيحة لكل سؤال'+(ix?' (تابع)':'')+'</h3>')+tbl
    +'<div class="xnote">الأسئلة مرتبة من الأضعف للأقوى.</div></div>');
  });
 }
 const tot=pages.length;
 return pages.map(function(p,i){const ft='<div class="xf"><span>إدارة سلامة المرضى — محافظة مطروح</span><span>صفحة '+(i+1)+' من '+tot+' · صدر بتاريخ '+M.today+'</span></div>';const k=p.lastIndexOf('</div>');return k<0?p+ft:p.slice(0,k)+ft+p.slice(k)});
}
async function xrPdf(html,name){
 await window.loadPdfLibs();
 const stage=document.createElement('div');
 stage.style.cssText='position:fixed;left:-10000px;top:0;width:794px;background:#fff;direction:rtl;z-index:-1';
 stage.innerHTML='<style>'+XR_CSS+'</style>'+html;
 document.body.appendChild(stage);
 try{
  const doc=new window.jspdf.jsPDF({unit:'mm',format:'a4',orientation:'portrait'});
  let first=true;
  const pgs=stage.querySelectorAll('.pdfpage');
  for(const pg of pgs){
   const canvas=await window.html2canvas(pg,{scale:2,useCORS:true,backgroundColor:'#ffffff',logging:false});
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
  doc.save(name);
 } finally { stage.remove(); }
}
async function xrExcel(A,M){
 const PX=window.PSM_XLSX;
 const tb=await PX.tbx('t','تقرير اختبار — '+M.title,'all');
 const nd=(v)=>'لا توجد بيانات';
 const s1={sheetName:'ملخص',title:'ملخص الاختبار',header:['البند','القيمة'],col1W:34,colW:62,rows:[
  ['اسم الاختبار',M.title],['كود الاختبار',M.code],['النوع',M.kind||'—'],['الفترة',M.from+' إلى '+M.to],['الفلاتر',M.filters],
  ['عدد المحاولات',A.n],['متوسط النتيجة %',A.avg===null?nd():A.avg],['أعلى نتيجة %',A.max===null?nd():A.max],['أقل نتيجة %',A.min===null?nd():A.min],
  ['نسبة النجاح (≥80%) %',A.n?Math.round(A.pass/A.n*1000)/10:nd()],['منشآت مشاركة',A.facs.length]]};
 const s2={sheetName:'حسب المنشأة',title:'النتائج حسب المنشأة',header:['المنشأة','المحاولات','المتوسط','أعلى','أقل','ناجح (≥80%)'],col1W:34,colW:14,
  rows:A.facs.length?A.facs.map(f=>[f.name,f.n,f.avg,f.max,f.min,f.pass]):[[nd(),'','','','','']]};
 const s3={sheetName:'فرق التقدم',title:'فرق التقدم لكل شخص',header:['الاسم','المنشأة','رقم الموبايل','Pre-Test %','Post-Test %','الفرق'],col1W:28,colW:16,
  rows:A.people.length?A.people.map(p=>[p.name,p.fac,p.phone||'—',p.pre===null?'—':p.pre,p.post===null?'—':p.post,p.diff===null?'—':p.diff]):[[nd(),'','','','','']]};
 const s4={sheetName:'كل المحاولات',title:'كل المحاولات',header:['م','الاسم','المنشأة','رقم الموبايل','التاريخ والوقت','النوع','الدرجة','النسبة'],col1W:6,colW:20,
  rows:A.list.length?A.list.map((r,i)=>[i+1,r.taker_name,r.facility_name,r.taker_phone||'—',xrWhen(r.created_at),r.kind==='post'?'Post-Test':'Pre-Test',r.score+'/'+r.total,r.pct+'%']):[[nd(),'','','','','','','']]};
 const s5={sheetName:'تحليل الأسئلة',title:'تحليل الأسئلة',header:['م','معيار GAHAR','السؤال','عدد الإجابات','صحيح','النسبة'],col1W:6,colW:26,
  rows:A.qs.length?A.qs.map((q,i)=>[i+1,q.std||'—',String(q.q).replace(/\n/g,' '),q.n,Math.round(q.pct*q.n/100),q.pct+'%']):[[nd(),'','','','','']]};
 PX.dlXlsx(PX.XB.buildSheets({titleLines:tb.titleLines,signers:['مسؤول سلامة المرضى','مدير إدارة سلامة المرضى','مدير مديرية مطروح'],logo:tb.logo,logo2:tb.logo2,hdr:tb.hdr,logoExt:tb.logoExt,colW:18,sheets:[s1,s2,s3,s4,s5]}),
  'تقرير اختبار - '+String(M.title).replace(/[\\/:*?"<>|]/g,' ').slice(0,60)+'.xlsx');
}
async function xrRun(rs,kind,btn){
 const old=btn?btn.textContent:'';
 try{
  if(btn){btn.disabled=true;btn.textContent='جارٍ التجهيز…'}
  const rows=await xrFetch(rs);
  const A=xrAgg(rows);
  const M=xrMeta(rs,rows);
  const kinds=Array.from(new Set(rows.map(r=>r.kind==='post'?'Post-Test':'Pre-Test')));
 M.kind=rs.kind==='post'?'Post-Test':(rs.kind==='pre'?'Pre-Test':(kinds.length===1?kinds[0]:(kinds.length?kinds.join(' + '):'—')));
  if(kind==='xls'){await xrExcel(A,M);}
  else{
   const tb=await window.PSM_XLSX.tbx('t','تقرير اختبار — '+M.title,'all');
   const LG={dept:xrB2U(tb.logo),dir:xrB2U(tb.logo2)};
   const html='<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>'+xrEsc(M.title)+'</title></head><body>'+xrPages(A,M,LG).join('')+'</body></html>';
   await xrPdf(html,'تقرير اختبار - '+String(M.title).replace(/[\\/:*?"<>|]/g,' ').slice(0,60)+'.pdf');
  }
  if(btn){btn.disabled=false;btn.textContent=old}
 }catch(e){
  if(btn){btn.disabled=false;btn.textContent=old}
  alert('تعذر تجهيز التقرير: '+(e&&e.message?e.message:e));
 }
}

PAGES.sys=async function(){
 const M=document.getElementById('main');
 if(!isSuper()){M.innerHTML=title('🩺 حالة النظام','')+'<div class="card">هذا القسم متاح للماستر أدمن والسوبر أدمن فقط.</div>';return}
 M.innerHTML=title('🩺 حالة النظام','<button class="btn sm ghost" id="sy_re">تحديث</button>')+'<div class="card" id="sy_b"><div style="display:flex;align-items:center;gap:10px;margin-bottom:8px"><span class="psm-spin"></span><b>بنجهّز فحص النظام…</b></div><div class="psm-prog"><i id="sy_p"></i></div><div id="sy_t" style="font-size:12.5px;color:#6b7a99;margin-top:8px">قاعدة البيانات (Supabase)…</div></div>';
 var _syRe=document.getElementById('sy_re');if(_syRe)_syRe.onclick=()=>PAGES.sys();
 const pset=(p,t)=>{const e=document.getElementById('sy_p');if(e)e.style.width=p+'%';const q=document.getElementById('sy_t');if(q)q.textContent=t};
 const ago=t=>{if(!t)return null;const h=(Date.now()-new Date(t).getTime())/36e5;return h<1?Math.max(1,Math.round(h*60))+' دقيقة':h<48?Math.round(h)+' ساعة':Math.round(h/24)+' يوم'},hrs=t=>t?(Date.now()-new Date(t).getTime())/36e5:1e9;
 const fts=iso=>{try{const d=new Date(iso);const p2=n=>(n<10?'0':'')+n;return p2(d.getDate())+'/'+p2(d.getMonth()+1)+'/'+d.getFullYear()+' '+p2(d.getHours())+':'+p2(d.getMinutes())}catch(e){return String(iso||'')}};
 const row=(ok,name,val,note)=>'<tr><td style="width:34px;font-size:20px">'+(ok===true?'🟢':ok===false?'🔴':'🟡')+'</td><td style="font-weight:700">'+name+'</td><td>'+val+'</td><td style="color:#6b7a99;font-size:12.5px">'+(note||'')+'</td></tr>';
 /* كل خطوة ليها مهلة: قبل كده لو أي طلب اتعلّق كانت الشاشة تقف عند 40% وما تكملش */
 const withTO=(p,ms)=>{let t;return Promise.race([Promise.resolve(p).then(v=>{clearTimeout(t);return v},e=>{clearTimeout(t);throw e}),new Promise((_,rj)=>{t=setTimeout(()=>rj(new Error('انتهت المهلة '+Math.round(ms/1000)+' ث')),ms)})])};
 const fetchTO=(url,ms,opt)=>{const ac=new AbortController();const t=setTimeout(()=>ac.abort(),ms);return fetch(url,Object.assign({cache:'no-store'},opt||{},{signal:ac.signal})).then(r=>{clearTimeout(t);return r},e=>{clearTimeout(t);if(e&&e.name==='AbortError'){const x=new Error('انتهت المهلة '+Math.round(ms/1000)+' ث');throw x}throw e})};
 const out=[];
 try{
  let t0=Date.now(),st=null,err=null;
  try{const r=await withTO(sb.rpc('sys_status'),15000);if(r.error)err=r.error.message;else st=r.data}catch(e){err=String((e&&e.message)||e)}
  const ms=Date.now()-t0;
  out.push(row(!err,'قاعدة البيانات (Supabase)',err?('لا تستجيب: '+esc(err)):('تعمل — زمن الرد '+ms+' م.ث'),'لو توقّف المشروع المجاني، يلزم استرجاعه من لوحة Supabase (استعادة النسخة الاحتياطية)'));
  pset(40,'الموقع (GitHub Pages)…');
  let site=null,siteNote='';
  try{const r=await fetchTO('sw.js?ping='+Date.now(),7000);site=!!r.ok}catch(e){site=false;siteNote=esc(String((e&&e.message)||e))}
  out.push(row(site,'الموقع (GitHub Pages)',site?'يعمل':'لا يستجيب',siteNote));
  if(st){
   const mb=Math.round(st.db_bytes/1048576),pc=Math.round(mb/5);
   out.push(row(pc<70?true:pc<90?null:false,'حجم قاعدة البيانات',mb+' MB من 500 MB ('+pc+'%)','أكبر الجداول: '+(st.top||[]).map(x=>esc(x.name)+' '+Math.round(x.bytes/1048576*10)/10+'MB').join('، ')));
   out.push(row(true,'الجداول / المستخدمون',st.tables+' جدول — '+st.users+' مستخدم',''));
   const b=(st.beats||{}).backup,bm=(st.beats||{}).backup_manual;
   const last=[b&&b.at,bm&&bm.at].filter(Boolean).sort().pop();
   out.push(row(last?hrs(last)<8*24:null,'آخر نسخة احتياطية',last?('منذ '+ago(last)):'لم تُسجل بعد في هذه الشاشة',(last?('آخر نسخة أسبوعية: '+fts(last)):'لا توجد نسخة أسبوعية مسجّلة بعد. النسخ بيتحفظ في مجلد PSM-Data-Backups على Drive.')));
  }
  pset(70,'النسخ الاحتياطي والفحص الدوري…');
  try{
   const r=await fetchTO('https://api.github.com/repos/psm-matrouh/psm-matrouh.github.io/actions/workflows/keepalive.yml/runs?per_page=5',10000);
   const j=await r.json();const w=(j.workflow_runs||[]);const l=w[0];
   if(l){const age=hrs(l.updated_at);out.push(row(l.conclusion==='success'&&age<30,'فحص التشغيل الدوري (مرتين يوميًا)',(l.conclusion==='success'?'آخر فحص ناجح':'آخر فحص: '+esc(l.conclusion||l.status))+' — منذ '+ago(l.updated_at),'GitHub Actions — يرسل إيميل لصاحب الحساب عند الفشل'))}
   else out.push(row(null,'فحص التشغيل الدوري','لا توجد نتائج بعد',''));
  }catch(e){out.push(row(null,'فحص التشغيل الدوري','تعذر قراءة النتيجة: '+esc(String((e&&e.message)||e)),''))}
  pset(100,'تم');
 }catch(e){
  out.push(row(null,'فحص الشاشة','تعذر إكمال الفحص: '+esc(String((e&&e.message)||e)),''));
  pset(100,'تم');
 }
 var _syB=document.getElementById('sy_b');if(!_syB||!_syB.isConnected)return;
 _syB.innerHTML='<table class="t"><tbody>'+out.join('')+'</tbody></table><div style="font-size:12px;color:#6b7a99;margin-top:10px">الخطة المجانية لا تضمن عدم التوقف. أحمر = يحتاج تدخل. أصفر = غير معروف.</div>';
};
PAGES.tests=async function(){
 const M=$('#main');
 if(typeof modAllowed!=='function'||!modAllowed('tests')){M.innerHTML=title('📝 الاختبارات','')+'<div class="card">القسم ده مقفول لحسابك. الماستر أدمن يفتحه من مصفوفة الصلاحيات.</div>';return}
 const st=PAGES._t=PAGES._t||{tab:'build',sec:'GSR',kind:'pre',aud:'hospital',n:10,sel:null,pool:null,msg:''};
 /* الشاشة ترسم فورًا؛ قائمة الأقسام وملف الاختبارات توصل في الخلفية وتعيد الرسم مرة واحدة */
 if(!st._sect) st._sect=['GSR','EQR','OGM'];
 let SECT=st._sect;
 if(st._defs===undefined){
  st._defs=null;
  (async()=>{
   const rp=sb.rpc('test_sections').then(r=>{if(r&&r.data&&r.data.length)st._sect=[...new Set(['GSR','EQR','OGM'].concat(r.data))]}).catch(()=>{});
   const rd=sb.from('test_defs').select('*').order('code').then(r=>{st._defs=(r&&r.data)||[]}).catch(()=>{st._defs=[]});
   await Promise.all([rp,rd]);
   if(PAGES._t===st && /tests/.test(location.hash||'')) PAGES.tests();
  })();
 }
 const KIND=[['pre','Pre-Test'],['post','Post-Test']];
 const AUD=[['hospital','المستشفيات'],['phc','وحدات الرعاية الأولية']];
 const rnd4=()=>{const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let s='';for(let i=0;i<4;i++)s+=A[Math.floor(Math.random()*A.length)];return s};
 /* الكود لازم يكون فريد لكل اختبار: الوقت لوحده كان بيكرر نفس الكود لأي اختبارين
    في نفس الدقيقة، فالحفظ كان بيرفض بـ duplicate key. ضفنا ٤ حروف عشوائية. */
 const mkId=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return (st.aud==='hospital'?'H':'P')+'-'+st.sec+'-'+p(d.getMonth()+1)+p(d.getDate())+p(d.getHours())+p(d.getMinutes())+'-'+rnd4()};
 const code=()=>(st.exam?st.exam.id:'');
 const base=location.origin+location.pathname.replace(/[^\/]*$/,'');
 const site=cd=>base+'test.html?t='+encodeURIComponent(cd);
 const D=st._defs||[];
  const R=[];
 const sel=(id,arr,val,lab)=>`<div class="f"><label>${lab}</label><select id="${id}">${arr.map(o=>`<option value="${o[0]}" ${o[0]===val?'selected':''}>${o[1]}</option>`).join('')}</select></div>`;
 const tabs=`<div style="display:flex;gap:6px;margin:0 0 10px"><button class="btn sm ${st.tab==='build'?'gold':'ghost'}" data-t="build">بناء الاختبار</button><button class="btn sm ${st.tab==='res'?'gold':'ghost'}" data-t="res">النتائج</button></div>`;
 let body='';
 if(st.tab==='build'){
  body=`<div class="card">
   <b style="display:block;margin-bottom:8px">إنشاء / تعديل اختبار</b>
   <div style="display:flex;gap:8px;flex-wrap:wrap">
     ${sel('t_sec',SECT.map(s=>[s,s]),st.sec,'القسم')}
     <div class="f"><label>اسم الاختبار (اختياري)</label><input id="t_lbl" value="${esc(st.lbl||'')}" placeholder="مثال: تدريب أبريل" style="width:170px"></div>
     ${sel('t_aud',AUD,st.aud,'الفئة')}
     <div class="f"><label>عدد الأسئلة</label><input id="t_n" type="number" min="1" max="50" value="${st.n}" style="width:90px"></div>
   </div>
   <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
     <button class="btn gold" id="t_gen">توليد الأسئلة</button>
     <button class="btn ghost" id="t_reset">تصفير التدوير</button>
   </div>
   <div style="font-size:13px;color:var(--mut);margin-top:6px">الاختيار Pre-Test أو Post-Test يتم وقت النشر. نفس الأسئلة تُنشر مرة Pre-Test ومرة Post-Test برابطين منفصلين.${st.exam?' — كود الامتحان الحالي: <b>'+esc(st.exam.id)+'</b>':''}${st.editing?' — <b style="color:#8a6d00">وضع التعديل: '+esc(st.editing.code)+' (الحفظ هيحدّث نفس الاختبار)</b>':''}</div>
  </div>`;
  if(st.sel&&st.sel.length){
   body+=`<div class="card" style="overflow:auto"><table class="t"><thead><tr><th>م</th><th>المعيار</th><th>السؤال</th><th>الاختيارات (✔ = الصحيحة)</th><th></th></tr></thead><tbody>${
    st.sel.map((q,i)=>`<tr><td>${i+1}</td><td style="direction:ltr">${esc(window.GMAP&&q.std?GMAP.label(st.aud,q.std)+' – '+GMAP.BOOK[GMAP.aud(st.aud)]:String(q.std||''))}</td><td style="text-align:right;white-space:pre-line">${esc(q.q)}</td><td style="text-align:right;min-width:300px">${(q.opts||[]).map((o,k)=>`<div style="padding:3px 6px;margin:2px 0;border-radius:6px;font-size:13px;${o===q.a?'background:#e6f6ec;color:#17693a;font-weight:700':'background:#f6f7fa'}">${o===q.a?'✔ ':(k+1)+'. '}${esc(o)}</div>`).join('')}<div style="font-size:11px;color:var(--mut);margin-top:4px">${esc(q.rationale||'')}</div></td><td><button class="btn sm ghost" data-swap="${i}">تبديل</button></td></tr>`).join('')}</tbody></table></div>
   <div class="card"><div style="display:flex;gap:8px;flex-wrap:wrap"><div style="width:100%;font-weight:700;font-size:14px">اختر نوع النشر: اختبار Pre-Test أو اختبار Post-Test</div><button class="btn gold" id="t_save_pre">📝 نشر كاختبار Pre-Test</button><button class="btn" id="t_save_post" style="background:#0b2a4a;color:#fff">✅ نشر كاختبار Post-Test</button><button class="btn ghost" id="t_clear">إلغاء</button></div><div id="t_msg" style="margin-top:8px;font-size:13px;color:#1a8f4c;word-break:break-all">${esc(st.msg||'')}</div></div>`;
  } else if(st.msg){
   body+=`<div class="card"><div style="font-size:13px;color:${/تعذر/.test(st.msg)?'#c0392b':'#1a8f4c'}">${esc(st.msg)}</div></div>`;
  }
  body+=`<div class="card tc" style="overflow:auto"><style>@media (min-width:1px){#main .tc table.t,#main .tc table.t tbody,#main .tc table.t tr,#main .tc table.t td{display:block;width:100%}#main .tc table.t thead{display:none}#main .tc table.t tr{border:1px solid #dbe4f3;border-radius:14px;margin:0 0 10px;padding:10px 12px;background:#fff;box-shadow:0 2px 10px #0f32700d}#main .tc table.t td{border:0!important;padding:4px 0;text-align:right!important;min-width:0!important}#main .tc table.t td[data-th]:not([data-th=""])::before{content:attr(data-th);display:block;font-size:11px;color:var(--mut);font-weight:700;margin-bottom:2px}}</style><style>#main .tc table.t th,#main .tc table.t td{padding:6px 8px;vertical-align:top}#main .tc table.t td[data-th="رابط Google Form"]{min-width:250px;max-width:270px}#main .tc table.t td[data-th="رابط Google Form"] input{max-width:100%;box-sizing:border-box}#main .tc table.t td[data-th="إجراءات"]{white-space:normal;min-width:220px}#main .tc table.t td[data-th="إجراءات"] .btn{display:inline-block;margin:0 0 4px 4px}#main .tc table.t td[data-th="نشط"]{white-space:nowrap}#main .tc table.t #main .tc table.t td[data-th="رابط Google Form"]{overflow:hidden}#main .tc table.t td[data-th="رابط Google Form"] input{display:block;width:100%;max-width:100%;box-sizing:border-box;margin:0 0 4px}#main .tc table.t td[data-th="إجراءات"] .btn{max-width:100%;box-sizing:border-box;white-space:normal}#main .tc table.t{max-width:100%!important;min-width:0!important}#main .tc table.t td[data-th="إجراءات"]{overflow-wrap:anywhere!important;max-width:100%!important}#main .tc table.t td[data-th="إجراءات"] .btn{white-space:normal!important;max-width:100%!important;box-sizing:border-box!important}td[data-th="الكود"]{white-space:nowrap;direction:ltr;font-size:12px}</style><style>@media (min-width:821px){#main .tc table.t{display:table!important;width:100%!important}#main .tc table.t thead{display:table-header-group!important}#main .tc table.t tbody{display:table-row-group!important}#main .tc table.t tr{display:table-row!important;border:0!important;border-radius:0!important;margin:0!important;padding:0!important;background:transparent!important;box-shadow:none!important}#main .tc table.t td,#main .tc table.t th{display:table-cell!important;padding:6px 8px!important;text-align:right!important}#main .tc table.t{table-layout:fixed!important}#main .tc table.t th:nth-child(1),#main .tc table.t td:nth-child(1){width:11%}#main .tc table.t td[data-th="الكود"]{white-space:normal!important;word-break:break-all!important;font-size:11px!important}#main .tc table.t th:nth-child(2),#main .tc table.t td:nth-child(2){width:23%}#main .tc table.t th:nth-child(3),#main .tc table.t td:nth-child(3){width:8%}#main .tc table.t th:nth-child(4),#main .tc table.t td:nth-child(4){width:12%}#main .tc table.t th:nth-child(5),#main .tc table.t td:nth-child(5){width:19%}#main .tc table.t th:nth-child(6),#main .tc table.t td:nth-child(6){width:8%}#main .tc table.t th:nth-child(7),#main .tc table.t td:nth-child(7){width:20%}#main .tc table.t td[data-th="رابط Google Form"]{min-width:0!important;max-width:100%!important}#main .tc table.t td[data-th="إجراءات"]{min-width:0!important;white-space:normal!important}#main .tc table.t td[data-th="إجراءات"] .btn{font-size:12px!important;padding:5px 8px!important}#main .tc table.t td[data-th="رابط الموقع"] .btn{display:block!important;margin:0 auto 4px!important;max-width:100%!important;box-sizing:border-box!important}#main .tc table.t td[data-th]:not([data-th=""])::before{content:none!important;display:none!important}}</style><b>الاختبارات المنشأة</b><table class="t" style="margin-top:8px"><thead><tr><th>الكود</th><th>العنوان</th><th>عدد الأسئلة</th><th>رابط الموقع</th><th>رابط Google Form</th><th>نشط</th><th>إجراءات</th></tr></thead><tbody>${
   (st._defs===null?'<tr><td colspan="7" style="text-align:center;color:#6b7a99">جارٍ تحميل قائمة الاختبارات…</td></tr>':D.length?D.map(d=>`<tr><td data-th="الكود">${esc(d.code)}</td><td data-th="العنوان" style="text-align:right">${esc(d.title)} ${new RegExp(d.kind==='post'?'post-test':'pre-test','i').test(d.title||'')?'':`<span style="font-size:11px;padding:1px 6px;border-radius:8px;background:${d.kind==='post'?'#e6f6ec':'#e8eefb'}">${d.kind==='post'?'Post-Test':'Pre-Test'}</span>`}</td><td data-th="عدد الأسئلة">${d.n_questions}</td><td data-th="رابط الموقع"><button class="btn sm ghost" data-cp="${esc(site(d.code))}">نسخ الرابط</button> <button class="btn sm gold" data-qr="${esc(site(d.code))}" data-qc="${esc(d.code)}">QR</button></td><td data-th="رابط Google Form" style="min-width:240px"><input data-fu="${d.id}" value="${esc(d.form_url||'')}" placeholder="https://forms.gle/..." style="width:100%;direction:ltr;font-size:12px"><input data-fe="${d.id}" value="${esc(d.editor_email||'')}" placeholder="إيميل المحرر (Google)" title="إيميل Google اللي هيبقى محرر للفورم" style="width:100%;direction:ltr;font-size:12px;margin-top:4px"><div style="display:flex;gap:4px;margin-top:4px"><button class="btn sm gold" data-fs="${d.id}">حفظ</button>${d.form_url?`<button class="btn sm ghost" data-cp="${esc(d.form_url)}">نسخ</button>`:''}</div></td><td data-th="نشط"><button class="btn sm ${d.active?'gold':'ghost'}" data-ta="${d.id}" data-av="${d.active?1:0}">${d.active?'✔ نشط':'متوقف'}</button></td><td data-th=""><button class="btn sm gold" data-op="${esc(d.code)}">فتح</button> <button class="btn sm ghost" data-ed="${d.id}">تعديل</button> <button class="btn sm ghost" style="color:#c0392b" data-del="${d.id}" data-dc="${esc(d.code)}">حذف</button> <button class="btn sm ghost" data-sw="${d.id}">${d.kind==='post'?'نشر كـ Pre-Test':'نشر كـ Post-Test'}</button> <button class="btn sm ghost" data-gf="${d.id}">${d.form_url?'فتح Google Form':'رفع على Google Form'}</button></td></tr>`).join(''):'<tr><td colspan="7">لا توجد اختبارات</td></tr>')}</tbody></table></div>`;
 } else {
  body='<div id="rs_box"></div>';
 }
 M.innerHTML=title('📝 الاختبارات','<span style="font-size:13px;color:var(--mut)">بناء الاختبارات ونتائجها</span>')+tabs+body;
 document.querySelectorAll('#main button[data-t]').forEach(b=>b.onclick=()=>{st.tab=b.dataset.t;PAGES.tests()});
 if(st.tab==='res')resUI(st);
 const g=id=>document.getElementById(id);
 if(g('t_sec'))g('t_sec').onchange=e=>{st.sec=e.target.value;PAGES.tests()};
 if(g('t_lbl'))g('t_lbl').onchange=e=>{st.lbl=e.target.value.trim()};
 if(g('t_aud'))g('t_aud').onchange=e=>{st.aud=e.target.value;PAGES.tests()};
 if(g('t_n'))g('t_n').onchange=e=>{st.n=Math.max(1,Math.min(50,+e.target.value||10))};
 if(g('t_gen'))g('t_gen').onclick=async()=>{
  st.msg='';
  const n=Math.max(1,Math.min(50,st.n||10));
  const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const t=a[i];a[i]=a[j];a[j]=t}return a};
  const r=await sb.rpc('test_draw',{p_section:st.sec,p_audience:st.aud,p_n:n+2});
  const d=(r.data||[]);
  if(!d.length){st.msg='لا توجد أسئلة كافية في بنك القسم';PAGES.tests();return}
  const LRX=/(^|[\s(])[أ-ي]\s*\)|(?:الخيار|الإجابة|الجواب)\s*[(\s]?\s*[أ-ي](?=\s|\)|$|،|\.)/;
  const clean=d.filter(q=>!LRX.test((q.q||'')+' '+(q.rationale||'')+' '+((q.opts||[]).join(' ')))).slice(0,n);
  if(clean.length<n){st.msg='لا توجد أسئلة كافية في بنك القسم';PAGES.tests();return}
  const pick=shuf(clean);
  st.sel=pick.map(it=>{const cor=it.opts[it.correct];const op=shuf(it.opts.slice());return {id:it.id,std:it.std,eoc:it.eoc,q:it.q,opts:op,a:cor,rationale:it.rationale}});
  st.exam={id:mkId()};
  PAGES.tests();
 };
 if(g('t_reset'))g('t_reset').onclick=async()=>{
  const {data,error}=await sb.rpc('test_reset_rotation',{p_section:st.sec,p_audience:st.aud});
  st.msg=error?('تعذر التصفير: '+error.message):('تم تصفير التدوير لهذا القسم — السحب القادم يبدأ من البنك كاملًا ('+(data||0)+' سجل مستخدم أزيل)');
  PAGES.tests();
 };
 if(g('t_clear'))g('t_clear').onclick=()=>{st.sel=null;st.exam=null;st.editing=null;st.msg='';PAGES.tests()};
 document.querySelectorAll('#main button[data-swap]').forEach(b=>b.onclick=async()=>{
  const i=+b.dataset.swap;
  const used=(st.sel||[]).map(x=>x.id).filter(Boolean);
  const {data,error}=await sb.rpc('test_draw',{p_section:st.sec,p_audience:st.aud,p_n:1,p_exclude:used});
  if(error||!data||!data.length){st.msg='لا توجد أسئلة بديلة متاحة في هذا القسم';PAGES.tests();return}
  const it=data[0];
  const shuf2=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const t=a[i];a[i]=a[j];a[j]=t}return a};
  st.sel[i]={id:it.id,std:it.std,eoc:it.eoc,q:it.q,opts:shuf2(it.opts.slice()),a:it.opts[it.correct],rationale:it.rationale};
  PAGES.tests();
 });
 const pub=async kind=>{
  if(st._defs===null){st.msg='جارٍ تحميل قائمة الاختبارات… جرّب بعد لحظة';PAGES.tests();return}
  if(!st.sel||!st.sel.length||!st.exam)return;
  if(pub._busy)return;pub._busy=true;
  const _bp=g('t_save_pre'),_bq=g('t_save_post');if(_bp)_bp.disabled=true;if(_bq)_bq.disabled=true;
  const _reenable=()=>{pub._busy=false;if(_bp)_bp.disabled=false;if(_bq)_bq.disabled=false};
  const lblEl=g('t_lbl');if(lblEl)st.lbl=lblEl.value.trim();
  const cd=st.exam.id+'-'+kind.toUpperCase();
  const KL={pre:'Pre-Test',post:'Post-Test'};
  const _dup=new RegExp('\\s*'+KL[kind]+'\\s*$','i').test(st.sec||'');
  const tt=(st.lbl?st.lbl+' - ':'')+st.sec+(_dup?'':' '+KL[kind])+' - '+({hospital:'المستشفيات',phc:'وحدات الرعاية الأولية'})[st.aud];
  const row={code:cd,title:tt,section:st.sec,kind:kind,audience:st.aud,n_questions:st.sel.length,questions:st.sel,active:true,exam_id:st.exam.id};
  const ex=D.find(x=>x.code===cd);if(ex){const ac=await sb.from('test_results').select('*',{count:'exact',head:true}).eq('def_code',cd);const an=(ac&&ac.count)||0;if(an>0&&!await PSM_UI.ask('⚠ الاختبار '+cd+' عليه '+an+' نتيجة مسجلة. الحفظ هيغيّر الأسئلة للمحاولات الجديدة فقط — النتائج المسجلة هتفضل كما هي. متابعة الحفظ؟')){_reenable();return}}
  /* حفظ آمن ضد التكرار:
     - لو الكود موجود في القائمة المحمّلة عندنا: تحديث لنفس السجل.
     - لو الإدخال اترفض بـ duplicate key: نشوف السجل في القاعدة؛ لو بتاع نفس الاختبار
       (نفس exam_id) يبقى ده تكرار لمحاولة سابقة نجحت، فنحدّثه بدل ما نرمي خطأ.
       لو بتاع اختبار تاني، نولّد كود جديد فريد ونجرب تاني (بدون ما نكتب فوق حد). */
  const isDup=e=>!!e&&(e.code==='23505'||/duplicate key value/i.test(String(e.message||'')));
  const findByCode=async c=>{const q=await sb.from('test_defs').select('id,code,exam_id').eq('code',c).limit(1);return (q&&q.data&&q.data[0])||null};
  let r=null,usedCode=cd;
  for(let att=0;att<4;att++){
   const exNow=D.find(x=>x.code===usedCode);
   if(exNow){r=await sb.from('test_defs').update(Object.assign({},row,{code:usedCode})).eq('id',exNow.id);break}
   r=await sb.from('test_defs').insert(Object.assign({created_by:me&&me.id},row,{code:usedCode}));
   if(!r.error)break;
   if(!isDup(r.error))break;
   const hit=await findByCode(usedCode);
   if(hit&&st.exam&&hit.exam_id&&hit.exam_id===st.exam.id){
    r=await sb.from('test_defs').update(Object.assign({},row,{code:usedCode})).eq('id',hit.id);break;
   }
   usedCode=st.exam.id+'-'+rnd4()+'-'+kind.toUpperCase();
  }
  if(r.error){_reenable();st.msg='تعذر الحفظ: '+r.error.message;PAGES.tests();return}
  try{const rl=await sb.from('test_defs').select('*').order('code');if(rl&&rl.data)st._defs=rl.data}catch(e){}
  st.msg='تم النشر كاختبار '+KL[kind]+' ✔ رابط الاختبار: '+site(usedCode)+' — تم تفريغ المسودة، وزر النشر اتقفل لحد ما تبني اختبار جديد';
  st.sel=null;st.exam=null;st.editing=null;pub._busy=false;
  PAGES.tests();
 };

 if(g('t_save_pre'))g('t_save_pre').onclick=()=>pub('pre');
 if(g('t_save_post'))g('t_save_post').onclick=()=>pub('post');
 document.querySelectorAll('#main button[data-fs]').forEach(b=>b.onclick=async()=>{
  const id=b.dataset.fs;const inp=document.querySelector('#main input[data-fu="'+id+'"]');const v=(inp&&inp.value||'').trim();
  const ein=document.querySelector('#main input[data-fe="'+id+'"]');const em=(ein&&ein.value||'').trim();
  if(v&&!/^https:\/\/(docs\.google\.com\/forms|forms\.gle)\//.test(v)){alert('الرابط لازم يكون رابط Google Form');return}
  if(em&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){alert('اكتب إيميل Google صحيح أو سيب خانة الإيميل فاضية');return}
  const r=await sb.from('test_defs').update({form_url:v||null,editor_email:em||null}).eq('id',id).select('id');
  if(r.error||!r.data||!r.data.length){st.msg='تعذر الحفظ'+(r.error?': '+r.error.message:'');PAGES.tests();return}
  const d=D.find(x=>x.id===id);
  if(d&&d.form_url){
   b.disabled=true;
   const call=async()=>{const ss=await sb.auth.getSession();const tk=ss&&ss.data&&ss.data.session&&ss.data.session.access_token;
    const r2=await fetch('https://script.google.com/macros/s/AKfycbyvL3XAqWdLwaBfKJbCjlBo4wbNRIcjnD_CrujhDC8gAZgWZ4oqjBmUJMH57gGCGbU2GQ/exec',{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({token:tk,code:d.code,editor:em})});return r2.json()};
   let j;try{j=await call();if(j&&j.e==='auth'){await sb.auth.refreshSession();j=await call()}}catch(e){j={ok:false,e:'net'}}
   st.msg=(j&&j.ok)?('تم الحفظ ✔ وتحديث مشاركة الفورم: '+(em?('المحرر الحالي '+em):'تمت إزالة كل المحررين')):('تم الحفظ، لكن تعذر تحديث المشاركة ('+((j&&(j.e||j.m))||'?')+')');
  }else st.msg='تم الحفظ ✔'+(em?' — الإيميل هيستخدم لما الفورم يتعمل':'');
  PAGES.tests();
 });
 document.querySelectorAll('#main button[data-ta]').forEach(b=>b.onclick=async()=>{
  const r=await sb.from('test_defs').update({active:b.dataset.av!=='1'}).eq('id',b.dataset.ta).select('id');
  if(r.error||!r.data||!r.data.length)alert('تعذر التغيير');PAGES.tests();
 });
 document.querySelectorAll('#main button[data-gf]').forEach(b=>b.onclick=async()=>{
  if(!isSuper())return;const d=D.find(x=>x.id===b.dataset.gf);if(!d)return;
  let lastEm='';try{lastEm=localStorage.getItem('psmGfEmail')||''}catch(e){}
  const em0=String(d.editor_email||lastEm||'').trim();
  const em=String(window.prompt('ضع الإيميل اللي عايز تشارك عليه الامتحان على Google Form:',em0)||'').trim();
  if(!em)return;
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){st.msg='الإيميل غير صحيح: '+em;PAGES.tests();return}
  try{localStorage.setItem('psmGfEmail',em)}catch(e){}
  b.disabled=true;b.textContent='جارٍ الإنشاء…';
  const call=async()=>{const ss=await sb.auth.getSession();const tk=ss&&ss.data&&ss.data.session&&ss.data.session.access_token;
   const r=await fetch('https://script.google.com/macros/s/AKfycbyvL3XAqWdLwaBfKJbCjlBo4wbNRIcjnD_CrujhDC8gAZgWZ4oqjBmUJMH57gGCGbU2GQ/exec',{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({token:tk,code:d.code,editor:em})});return r.json()};
  let j;try{j=await call();if(j&&j.e==='auth'){await sb.auth.refreshSession();j=await call()}}catch(e){j={ok:false,e:'net'}}
  if(j&&j.ok){await sb.from('test_defs').update({form_url:j.url,editor_email:em}).eq('id',d.id);st.msg=(j.existing?'تمت إضافة المحرر '+em+' للفورم: ':'تم إنشاء الفورم ومشاركته مع '+em+': ')+j.url}
  else{const ec=(j&&(j.e||j.m))||'?';const emsg=ec==='noq'?'الاختبار ليس فيه أسئلة، أضف الأسئلة الأول':(ec==='auth'?'انتهت الجلسة، سجّل الدخول من جديد':(ec==='net'?'تعذر الاتصال بجوجل، جرّب تاني':'تعذر إنشاء الفورم ('+ec+')'));st.msg=emsg}
  PAGES.tests();
 });
 document.querySelectorAll('#main button[data-sw]').forEach(b=>b.onclick=async()=>{
  const d=D.find(x=>x.id===b.dataset.sw);if(!d)return;
  const nk=d.kind==='post'?'pre':'post',ex=d.exam_id||d.code.replace(/-(PRE|POST)$/i,'');
  const nc=ex+'-'+nk.toUpperCase();
  if(st._defs===null){st.msg='جارٍ تحميل قائمة الاختبارات… جرّب بعد لحظة';PAGES.tests();return}
  if(D.find(x=>x.code===nc)){st.msg='يوجد اختبار بنفس الكود: '+nc;PAGES.tests();return}
  /* القائمة عندنا ممكن تكون قديمة: نتأكد من القاعدة قبل الإدخال */
  try{const cq=await sb.from('test_defs').select('id').eq('code',nc).limit(1);if(cq&&cq.data&&cq.data[0]){st.msg='يوجد اختبار بنفس الكود: '+nc;PAGES.tests();return}}catch(e){}
  const tt=String(d.title||'').replace(/Pre-Test|Post-Test|قبلي|بعدي/,nk==='post'?'Post-Test':'Pre-Test');
  const row={code:nc,title:tt===d.title?(d.title||'')+' '+(nk==='post'?'Post-Test':'Pre-Test'):tt,section:d.section,kind:nk,audience:d.audience,n_questions:d.n_questions,questions:d.questions,active:true,exam_id:ex,created_by:me&&me.id};
  const r=await sb.from('test_defs').insert(row);
  if(!r.error){try{const rl=await sb.from('test_defs').select('*').order('code');if(rl&&rl.data)st._defs=rl.data}catch(e){}}
  st.msg=r.error?('تعذر النشر: '+r.error.message):('تم نشر اختبار جديد '+(nk==='post'?'Post-Test':'Pre-Test')+' بنفس الأسئلة، كود: '+nc+' (الاختبار القديم ونتائجه كما هي)');PAGES.tests();
 });
 document.querySelectorAll('#main button[data-op]').forEach(b=>b.onclick=()=>{window.open(site(b.dataset.op),'_blank')});
 document.querySelectorAll('#main button[data-ed]').forEach(b=>b.onclick=()=>{
  const d=D.find(x=>x.id===b.dataset.ed);if(!d)return;
  st.tab='build';st.sec=d.section||st.sec;st.aud=d.audience||st.aud;st.n=d.n_questions||(d.questions||[]).length||st.n;
  const mm=/^(.*) - [A-Za-z0-9]+ (?:Pre|Post)-Test - .+$/.exec(d.title||'');st.lbl=mm?mm[1]:'';
  st.sel=(d.questions||[]).map(q=>({id:q.id,std:q.std,eoc:q.eoc,q:q.q,opts:q.opts,a:q.a,rationale:q.rationale}));
  st.exam={id:d.exam_id||String(d.code||'').replace(/-(PRE|POST)$/i,'')};
  st.editing={code:d.code,kind:d.kind};
  st.msg='وضع التعديل على '+d.code+' — عدّل ثم انشر بنفس النوع لتحديث نفس الاختبار بنفس الكود.';
  PAGES.tests();window.scrollTo(0,0);const _m=document.getElementById('main');if(_m)_m.scrollTop=0;
 });
 document.querySelectorAll('#main button[data-del]').forEach(b=>b.onclick=async()=>{
  const cd=b.dataset.dc,did=b.dataset.del;
  const ac=await sb.from('test_results').select('*',{count:'exact',head:true}).eq('def_code',cd);
  const an=(ac&&ac.count)||0;
  if(an>0){
   if(await PSM_UI.ask('الاختبار '+cd+' عليه '+an+' نتيجة مسجلة.\n\n«موافق» = إيقاف الاختبار (المقترح): يتوقف عن استقبال إجابات جديدة، ونتائجه تفضل ظاهرة باسمها.\n«إلغاء» = خيارات أخرى، ومنها الحذف النهائي.')){
    const r2=await sb.from('test_defs').update({active:false}).eq('id',did).select('id');
    st.msg=(r2.error||!r2.data||!r2.data.length)?('تعذر الإيقاف'+(r2.error?': '+r2.error.message:'')):('تم إيقاف الاختبار ✔ — '+an+' نتيجة محفوظة كما هي');
    PAGES.tests();return;
   }
   if(!await PSM_UI.ask('حذف الاختبار '+cd+' نهائيًا؟ النتائج المسجلة هتفضل محفوظة وتظهر في تبويب النتائج باسم «اختبار محذوف — '+cd+'».'))return;
  }else{
   if(!await PSM_UI.ask('حذف الاختبار '+cd+' نهائيًا؟ لا توجد نتائج مسجلة عليه، ورابط الاختبار هيقف.'))return;
  }
  const r=await sb.from('test_defs').delete().eq('id',did).select('id');
  st.msg=(r.error||!r.data||!r.data.length)?('تعذر الحذف'+(r.error?': '+r.error.message:'')):('تم حذف الاختبار ✔'+(an>0?' — النتائج السابقة محفوظة وتظهر باسم «اختبار محذوف»':''));
  PAGES.tests();
 });

 document.querySelectorAll('#main button[data-qr]').forEach(b=>b.onclick=async()=>{
  const url=b.dataset.qr,cd=b.dataset.qc;
  try{
   if(!window.qrcode){await new Promise((ok,no)=>{const sc=document.createElement('script');sc.src='https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js';sc.onload=ok;sc.onerror=()=>no(new Error('load'));document.head.appendChild(sc)})}
   const q=qrcode(0,'H');q.addData(url);q.make();
   const n=q.getModuleCount(),S=1000,mg=4,cell=S/(n+2*mg);
   const cv=document.createElement('canvas');cv.width=cv.height=S;const x=cv.getContext('2d');
   x.fillStyle='#fff';x.fillRect(0,0,S,S);
   const gr=x.createLinearGradient(0,0,0,S);gr.addColorStop(0,'#0b2a4a');gr.addColorStop(1,'#1a6fb8');x.fillStyle=gr;
   for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))x.fillRect(Math.floor((c+mg)*cell),Math.floor((r+mg)*cell),Math.ceil(cell),Math.ceil(cell));
   const im=new Image();await new Promise((ok,no)=>{im.onload=ok;im.onerror=()=>no(new Error('logo'));im.src='data:image/jpeg;base64,'+TLOGO_B64});
   const L=Math.round(S*0.24),lx=(S-L)/2;
   x.fillStyle='#fff';x.beginPath();x.arc(S/2,S/2,L/2+10,0,Math.PI*2);x.fill();
   x.save();x.beginPath();x.arc(S/2,S/2,L/2,0,Math.PI*2);x.clip();x.drawImage(im,lx,lx,L,L);x.restore();
   const png=cv.toDataURL('image/png');
   const ov=document.createElement('div');ov.id='qr_ov';ov.style.cssText='position:fixed;inset:0;background:rgba(10,20,40,.6);z-index:99999;display:flex;align-items:center;justify-content:center;padding:14px';
   ov.innerHTML=`<div style="background:#fff;border-radius:16px;padding:16px;max-width:420px;width:100%;text-align:center"><div style="font-weight:700;margin-bottom:8px">رمز QR للاختبار ${esc(cd)}</div><img id="qr_img" src="${png}" style="width:100%;max-width:340px;border:1px solid #e3e8f0;border-radius:10px"><div style="font-size:11px;direction:ltr;word-break:break-all;color:#667;margin:8px 0">${esc(url)}</div><div style="display:flex;gap:8px;justify-content:center"><a class="btn gold" id="qr_dl" download="QR-${esc(cd)}.png" href="${png}">تنزيل PNG</a><button class="btn ghost" id="qr_x">إغلاق</button></div></div>`;
   document.body.appendChild(ov);ov.querySelector('#qr_x').onclick=()=>ov.remove();ov.onclick=e=>{if(e.target===ov)ov.remove()};
  }catch(e){alert('تعذر إنشاء رمز QR: '+e.message)}
 });
 document.querySelectorAll('#main button[data-cp]').forEach(b=>b.onclick=async()=>{
  try{await navigator.clipboard.writeText(b.dataset.cp);b.textContent='تم النسخ ✔'}catch(e){b.textContent='انسخ من العنوان'}
 });
};
PAGES.rep=async function(){
  var __tok=(window.PSM_NAV?window.PSM_NAV.seq:0); /* منع كتابة صفحة قديمة بعد التنقل */
 await loadFacs();
 const hq=isHQ();const now=new Date();
 const st=PAGES._rep=PAGES._rep||{tab:'gen',fac:hq?(facs.find(f=>f.status!=='archived')||facs[0]).id:me.facility_id,y:now.getFullYear(),q:Math.floor(now.getMonth()/3)+1};
 if(!hq)st.fac=me.facility_id;
 const list=hq?facs.filter(f=>f.status!=='archived'):facs.filter(f=>f.id===me.facility_id);
 const tabs=[['gen','التقرير الربع سنوي'],['team','تشكيل الفريق'],['proj','مشاريع التحسين'],['set','إعدادات التقرير'],['files','الملفات المعتمدة']];
 const hdr=`<div class="card" style="margin-bottom:10px"><div style="display:flex;gap:12px;flex-wrap:wrap;align-items:end">
  <div class="f" style="margin:0;min-width:190px"><label>المنشأة</label><select id="rp_fac">${list.map(f=>`<option value="${f.id}" ${f.id===st.fac?'selected':''}>${esc(f.name_ar)}</option>`).join('')}</select></div>
  <div class="f" style="margin:0"><label>السنة</label><select id="rp_y">${[0,1,2,3].map(i=>now.getFullYear()-i).map(y=>`<option ${y===st.y?'selected':''}>${y}</option>`).join('')}</select></div>
  <div class="f" style="margin:0"><label>الربع</label><select id="rp_q">${[1,2,3,4].map(q=>`<option value="${q}" ${q===st.q?'selected':''}>الربع ${QN[q-1]}</option>`).join('')}</select></div></div>
  <div style="margin-top:10px;display:flex;gap:6px;flex-wrap:wrap">${tabs.map(t=>`<button class="btn sm ${st.tab===t[0]?'gold':'ghost'}" data-t="${t[0]}">${t[1]}</button>`).join('')}</div></div>`;
 const draw=()=>PAGES.rep();
 const body=document.createElement('div');
 if(window.PSM_STALE&&window.PSM_STALE(__tok))return;
 $('#main').innerHTML=title('🗂️ التقارير','')+hdr;
 $('#main').appendChild(body);
 $('#rp_fac').onchange=e=>{st.fac=e.target.value;draw()};$('#rp_y').onchange=e=>{st.y=+e.target.value;draw()};$('#rp_q').onchange=e=>{st.q=+e.target.value;draw()};
 document.querySelectorAll('#main button[data-t]').forEach(b=>b.onclick=()=>{st.tab=b.dataset.t;draw()});
 body.innerHTML='<div class="card">جاري التحميل...</div>';
 if(st.tab==='gen'){
  const d=await repGather(st.fac,st.y,st.q);const mdl=repModel(d);const M=d.manual,R=M.risk||{};const lk=!!(d.rep&&d.rep.status==='approved');
  const logo=location.origin+location.pathname.replace(/[^\/]*$/,'')+'logo.webp';
  const inpx=(cls,id,v,ph)=>`<input class="${cls}" data-id="${id}" value="${esc(v||'')}" placeholder="${ph||''}" style="width:100%;min-width:90px">`;
  const sel=(cls,id,v,opts)=>{const o=opts.slice();if(v&&o.indexOf(v)<0)o.push(v);return `<select class="${cls}" ${id?`data-id="${id}"`:`id="${cls}"`} style="width:100%">${o.map(z=>`<option ${z===v?'selected':''}>${esc(z)}</option>`).join('')}</select>`};
  const tb=(h,rr,n)=>`<div style="overflow:auto"><table class="t"><thead><tr>${h.map(x=>`<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${rr||`<tr><td colspan="${h.length}" style="color:#889">${n||'لا توجد بيانات من الموقع لهذا الربع'}</td></tr>`}</tbody></table></div>`;
  const ro=(k,from)=>mdl[k].map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('');
  const cd=(t)=>`<div class="card" style="margin-bottom:10px"><b>${t}</b>`;
  const capaR=d.capa.map((r,i)=>{const m=(M.capa||{})[r.id]||{},v=mdl.capa[i];return `<tr><td>${i+1}</td><td>${esc(v[1])}</td><td>${esc(v[2])}</td><td>${esc(v[3])}</td><td>${inpx('m_obst',r.id,m.obst)}</td><td>${inpx('m_done',r.id,m.done,v[5])}</td></tr>`}).join('')+mdl.capa.slice(d.capa.length).map(v=>`<tr>${v.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('');
  const trnR=d.sessions.map((r,i)=>{const m=(M.trn||{})[r.id]||{},v=mdl.trn[i];return `<tr>${v.slice(0,10).map(c=>`<td>${esc(c)}</td>`).join('')}<td>${sel('m_place',r.id,m.place||'رأس العمل',REP_OPT.place)}</td><td>${esc(v[11])}</td></tr>`}).join('');
  const ta=(id,v,r)=>`<textarea id="${id}" rows="${r||3}" style="width:100%">${esc(v||'')}</textarea>`;
  const riskRow=`<tr><td>${esc(mdl.risk[0][0])}</td><td>${esc(mdl.risk[0][1])}</td><td>${sel('m_ra','',mdl.rAss,REP_OPT.assessed)}<div style="height:6px"></div>${sel('m_rm','',mdl.rMeth,REP_OPT.method)}</td><td>${ta('m_rpr',R.prior!==undefined?R.prior:mdl.autoPrior)}</td><td>${ta('m_rfm',R.fmea)}</td><td>${sel('m_rpd','',R.plansDone||'',REP_OPT.plans)}<div style="height:6px"></div>${ta('m_rpt',R.plans,2)}</td><td><input id="m_rown" value="${esc(R.owner||d.sets.risk_name||'')}" style="width:100%;min-width:90px"></td></tr>`;
  const kpU=g=>mdl.kp.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('');
  body.innerHTML=`<div class="card" style="margin-bottom:10px;padding:0;overflow:hidden"><div style="padding:10px 12px 0;background:#fff;color:#111">${repHead(d,logo)}</div><div style="text-align:center;color:#fff;background:linear-gradient(90deg,#0f3270,#1b4fa3);padding:9px;font-weight:700;font-size:17px;border-bottom:3px solid #d9a521">${esc(repTitle(d))}</div><div style="padding:10px 12px"><b>${esc(facName(st.fac))} - ${st.y}</b> ${d.rep&&d.rep.status==='approved'?'<span style="color:#1e8449">(معتمد)</span>':'<span style="color:#889">(مسودة)</span>'}<div style="margin-top:6px;color:#667;font-size:13px">البيانات تُجمّع تلقائياً من الموقع. الخانات القابلة للتعديل تُحفظ مع التقرير. بعد الطباعة والتوقيع والاعتماد على الورق، ارفع الملف الممسوح من تبويب «الملفات المعتمدة».</div></div></div>
  ${cd(REP_SEC.capa+' <span style="font-weight:400;color:#889">(الخطط المضافة من إعدادات التقرير)</span>')}${tb(RH.capa,capaR)}</div>
  ${cd(REP_SEC.trn)}${tb(RH.trn,trnR,'لا توجد جلسات تدريب مسجلة في هذا الربع')}<div style="margin-top:6px"><b><u>على مستوى المنشأة</u></b></div>${tb(RH.trnF,ro('trnF'),'لا توجد جلسات تدريب مسجلة في هذا الربع')}</div>
  ${cd(REP_SEC.team+' <span style="font-weight:400;color:#889">(يُدار من تبويب تشكيل الفريق)</span>')}${tb(RH.team,ro('team'),'لا يوجد أعضاء - أضفهم من تبويب تشكيل الفريق')}</div>
  ${cd(REP_SEC.proj+' <span style="font-weight:400;color:#889">(يُدار من تبويب مشاريع التحسين)</span>')}${tb(RH.proj,ro('proj'),'لا توجد مشاريع')}</div>
  ${cd(REP_SEC.risk5+' <span style="font-weight:400;color:#889">(من إعدادات التقرير)</span>')}${tb(RH.risk5,ro('risk5'))}</div>
  ${cd(REP_SEC.risk)}${tb(RH.risk,riskRow)}</div>
  ${cd(REP_SEC.kp+' <span style="font-weight:400;color:#889">(أسماء المسؤولين من إعدادات التقرير)</span>')}<div style="margin:6px 0;font-size:13px">الالتزام بالحصر الشامل للمؤشرات المطلوبة كمرحلة أولى لجميع المستشفيات بالمحافظة (شهريًا).</div>${tb(RH.kp,kpU())}</div>
  <div class="card" style="margin-bottom:10px"><div class="f"><label>ملاحظات</label>${ta('m_notes',M.notes)}</div><div class="err" id="rp_err"></div><div style="display:flex;gap:8px;flex-wrap:wrap">${lk?'<div style="flex:1 1 100%;background:#fdecea;border:1px solid #e6b0aa;border-radius:10px;padding:10px 12px;color:#922b21;font-weight:700">🔒 هذا التقرير معتمد ومقفل: لا يمكن تعديله أو حذفه. للتعديل يجب أن يعيد المدير الرئيسي فتحه (يُسجل في سجل العمليات).</div>':'<button class="btn gold" id="rp_save">حفظ</button>'}<button class="btn" id="rp_print">طباعة / PDF</button><button class="btn" id="rp_xls">تنزيل Excel</button>${lk&&isSuper()?'<button class="btn" id="rp_reopen" style="background:#922b21;color:#fff">🔓 إعادة فتح التقرير</button>':''}</div>`;
  const collect=()=>{const m={capa:{},trn:{}};document.querySelectorAll('.m_obst').forEach(i=>{(m.capa[i.dataset.id]=m.capa[i.dataset.id]||{}).obst=i.value});document.querySelectorAll('.m_done').forEach(i=>{(m.capa[i.dataset.id]=m.capa[i.dataset.id]||{}).done=i.value});document.querySelectorAll('.m_place').forEach(i=>{(m.trn[i.dataset.id]=m.trn[i.dataset.id]||{}).place=i.value});m.risk={assessed:$('#m_ra').value,method:$('#m_rm').value,prior:$('#m_rpr').value,fmea:$('#m_rfm').value,plansDone:$('#m_rpd').value,plans:$('#m_rpt').value,owner:$('#m_rown').value};m.notes=$('#m_notes').value;m.plans=(d.manual&&d.manual.plans)||[];return m};
  const apply=async()=>{d.manual=collect();const ok=await repSaveManual(d,d.manual);if(!ok){$('#rp_err').textContent='تعذر الحفظ';return false}return true};
  const _sv=$('#rp_save');if(_sv)_sv.onclick=async()=>{const ok=await apply();$('#rp_err').textContent=ok?'تم الحفظ':'';if(ok){const x=await repGather(st.fac,st.y,st.q);d.rep=x.rep}};
  const _ro=$('#rp_reopen');if(_ro)_ro.onclick=async()=>{if(!await PSM_UI.ask('إعادة فتح التقرير الربع سنوي المعتمد؟\n\nسيصبح التقرير قابلاً للتعديل مرة أخرى، وسيُسجل اسمك ووقت إعادة الفتح في سجل العمليات.'))return;if(!await PSM_UI.ask('تأكيد أخير: هل أنت متأكد من إعادة فتح التقرير؟'))return;_ro.disabled=true;const rr=await sb.rpc('q_report_reopen',{p_id:d.rep.id,p_reason:'إعادة فتح من شاشة التقرير'});_ro.disabled=false;if(rr.error){$('#rp_err').textContent='تعذر إعادة الفتح: '+rr.error.message;return}draw()};
  const _pr=$('#rp_print');if(_pr)_pr.onclick=async()=>{d.manual=collect();const _h=repHtml(d,logo),_nm='تقرير الربع سنوي - '+facName(st.fac)+' - '+st.y+' Q'+st.q+'.pdf';if(window.htmlToPdf){try{await window.htmlToPdf(_h,_nm)}catch(e){$('#rp_err').textContent='تعذر توليد ملف PDF'}return}const w=window.open('','_blank');if(!w){$('#rp_err').textContent='اسمح بالنوافذ المنبثقة';return}w.document.write(_h);w.document.close()};
  const _xl=$('#rp_xls');if(_xl)_xl.onclick=async()=>{d.manual=collect();await repXls(d)};
 }else if(st.tab==='team'||st.tab==='proj'){
  const C=REP_CRUD[st.tab];const {data}=await sb.from(C.tbl).select('*').eq('facility_id',st.fac).order('created_at');const rows=data||[];
  const _lg=location.origin+location.pathname.replace(/[^\/]*$/,'')+'logo.webp';const _bn=st.tab==='team'?`<style>.rtt th{background:#0f3270!important;color:#fff!important;padding:10px 6px}.rtt td{padding:10px 6px}.rtt tbody tr:nth-child(even){background:#f3f6fc}</style><div style="background:#fff;color:#111;padding:8px 10px 0;border-radius:10px 10px 0 0">${repHead({fac:st.fac},_lg)}</div><div style="text-align:center;color:#fff;background:linear-gradient(90deg,#0f3270,#1b4fa3);padding:9px;font-weight:700;font-size:17px;border-bottom:3px solid #d9a521;margin-bottom:10px">تشكيل فريق سلامة المرضى بالمستشفى</div>`:'';body.innerHTML=`<div class="card">${_bn}<div style="overflow:auto"><table class="t ${st.tab==='team'?'rtt':''}"><thead><tr><th>م</th>${C.cols.map(c=>`<th>${c}</th>`).join('')}<th></th></tr></thead><tbody>${rows.map((r,i)=>`<tr><td>${i+1}</td>${C.pick(r).map(c=>`<td>${esc(c||'')}</td>`).join('')}<td><button class="btn sm ghost" data-e="${r.id}">تعديل</button> <button class="btn sm ghost" data-x="${r.id}">حذف</button></td></tr>`).join('')||`<tr><td colspan="9" style="color:#889">لا يوجد</td></tr>`}</tbody></table></div><button class="btn gold" id="rc_add" style="margin-top:10px">+ إضافة ${C.label}</button>${st.tab==='team'?' <button class="btn" id="rt_print">طباعة / PDF</button> <button class="btn" id="rt_doc">تنزيل Word</button>':''}</div>`;
  const form=r=>{const x=(r&&r.details)||{};openModal(`<h3>${r?'تعديل':'إضافة'} ${C.label}</h3>`+C.fields.map(f=>`<div class="f"><label>${f[1]}</label>${repFld(f,r,x)}</div>`).join('')+'<div class="err" id="rc_err"></div><button class="btn gold" id="rc_ok">حفظ</button>');
   $('#rc_ok').onclick=async()=>{const t=$('#rc_title').value.trim();if(!t){$('#rc_err').textContent='الحقل الأول مطلوب';return}const det={};C.fields.forEach(f=>{if(f[0]!=='title')det[f[0]]=$('#rc_'+f[0]).value.trim()});const row={facility_id:st.fac,title:t,details:det,status:'active'};const res=r?await sb.from(C.tbl).update(Object.assign({},row,{updated_at:new Date().toISOString()})).eq('id',r.id):await sb.from(C.tbl).insert(Object.assign({created_by:me&&me.id},row));if(res.error){$('#rc_err').textContent=saveErr(res.error);return}closeModal();draw()}};
  $('#rc_add').onclick=()=>form(null);
  if(st.tab==='team'){const lg=location.origin+location.pathname.replace(/[^\/]*$/,'')+'logo.webp';$('#rt_print').onclick=()=>{const _h=repTeamDoc(st.fac,rows,lg,false);if(window.htmlToPdf){window.htmlToPdf(_h,'تشكيل فريق سلامة المرضى - '+facName(st.fac)+'.pdf').catch(()=>{});return}const w=window.open('','_blank');if(!w)return;w.document.write(_h);w.document.close()};$('#rt_doc').onclick=()=>{const bl=new Blob(['\ufeff'+repTeamDoc(st.fac,rows,lg,true)],{type:'application/msword'});const a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download='تشكيل فريق سلامة المرضى - '+facName(st.fac)+'.doc';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}}
  body.querySelectorAll('button[data-e]').forEach(b=>b.onclick=()=>form(rows.find(x=>x.id===b.dataset.e)));
  body.querySelectorAll('button[data-x]').forEach(b=>b.onclick=async()=>{if(!await PSM_UI.ask('حذف هذا السجل؟'))return;await sb.from(C.tbl).delete().eq('id',b.dataset.x);draw()});
 }else if(st.tab==='set'){
  const {data}=await sb.from('ps_settings').select('*').eq('facility_id',st.fac).limit(1);const row=data&&data[0];const S=Object.assign({},RSET_DEF,(row&&row.details)||{});
  const fi=(id,l,v,t)=>`<div class="f"><label>${l}</label><input id="${id}" type="${t||'text'}" value="${esc(v||'')}"></div>`;
  body.innerHTML=`<div class="card">${fi('s_rn','اسم مسؤول المخاطر',S.risk_name)}${fi('s_rd','المديرية',S.risk_dir)}${fi('s_rp','الإدارة',S.risk_dept)}${fi('s_co','منسق سلامة المرضى (للتوقيع)',S.coord)}${fi('s_di','مدير المستشفى (للتوقيع)',S.director)}${fi('s_tn','المستهدف تدريبه من التمريض (عدد)',S.target_nur,'number')}${fi('s_td','المستهدف تدريبه من الأطباء (عدد)',S.target_dr,'number')}${fi('s_tt','المستهدف تدريبه من الفنيين (عدد)',S.target_tec,'number')}${fi('s_ta','المستهدف تدريبه من الإداريين (عدد)',S.target_adm,'number')}${fi('s_ts','المستهدف تدريبه من الخدمات المعاونة (عدد)',S.target_sup,'number')}${fi('s_to','المستهدف تدريبه من أخرى (عدد)',S.target_oth,'number')}${fi('s_tf','المستهدف تدريبه على مستوى المنشأة (عدد)',S.target_fac,'number')}
  <div style="margin:8px 0"><b>مسؤولو تجميع المؤشرات (القسم السابع)</b>${REP_G.map((n,i)=>{const c=(S.grp||{})['g'+(i+1)]||{};return `<div style="display:flex;gap:6px;margin:4px 0;flex-wrap:wrap"><span style="min-width:220px">${esc(n)}</span><input class="s_gn" data-k="g${i+1}" placeholder="الاسم" value="${esc(c.name||'')}"><input class="s_gj" data-k="g${i+1}" placeholder="الوظيفة" value="${esc(c.job||'')}"></div>`}).join('')}</div>

  <div class="err" id="s_err"></div><button class="btn gold" id="s_ok">حفظ الإعدادات</button></div>`;
  {const x0=await repGather(st.fac,st.y,st.q);const PL=((x0.manual||{}).plans||[]).map(p=>Object.assign({},p));
  const pc=document.createElement('div');pc.className='card';pc.style.marginTop='10px';body.appendChild(pc);
  const sync=()=>pc.querySelectorAll('.pl_i').forEach(i=>{PL[+i.dataset.i][i.dataset.k]=i.value});
  const sv=async()=>{const x=await repGather(st.fac,st.y,st.q);x.manual=Object.assign({},x.manual,{plans:PL.filter(p=>p.plan||p.owner||p.obst||p.done)});return await repSaveManual(x,x.manual)};
  const rd=(msg)=>{pc.innerHTML=`<b>أولًا: الخطط التصحيحية المستكملة - الربع ${QN[st.q-1]} ${st.y} - ${esc(facName(st.fac))}</b><div style="color:#667;font-size:13px;margin:4px 0 8px">تظهر في التقرير الربع سنوي والطباعة والإكسل. اسم المستشفى يُضاف تلقائيًا.</div>`+(PL.length?PL.map((p,i)=>`<div style="border:1px solid #dfe8f7;border-radius:8px;padding:8px;margin:6px 0"><div style="display:flex;gap:6px;flex-wrap:wrap">${[['plan','الخطة التصحيحية مستكملة'],['owner','المسؤول عن تنفيذ الخطة'],['obst','المعوقات'],['done','ما تم تنفيذه']].map(f=>`<div class="f" style="margin:0;flex:1;min-width:170px"><label>${f[1]}</label><input class="pl_i" data-i="${i}" data-k="${f[0]}" value="${esc(p[f[0]]||'')}"></div>`).join('')}</div><button class="btn sm ghost pl_del" data-i="${i}" style="margin-top:6px">حذف</button></div>`).join(''):'<div style="color:#889;margin:6px 0">لا توجد خطط مضافة</div>')+`<div class="err" id="pl_err">${msg||''}</div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn ghost" id="pl_add">+ إضافة خطة</button><button class="btn gold" id="pl_save">حفظ الخطط</button></div>`;
   pc.querySelector('#pl_add').onclick=()=>{sync();PL.push({plan:'',owner:'',obst:'',done:''});rd()};
   pc.querySelectorAll('.pl_del').forEach(b=>b.onclick=async()=>{sync();if(!await PSM_UI.ask('حذف هذه الخطة؟'))return;PL.splice(+b.dataset.i,1);const ok=await sv();rd(ok?'تم الحذف':'تعذر الحفظ')});
   pc.querySelector('#pl_save').onclick=async()=>{sync();const ok=await sv();rd(ok?'تم الحفظ':'تعذر الحفظ')}};
  rd()}
  $('#s_ok').onclick=async()=>{const det={risk_name:$('#s_rn').value.trim(),risk_dir:$('#s_rd').value.trim(),risk_dept:$('#s_rp').value.trim(),coord:$('#s_co').value.trim(),director:$('#s_di').value.trim(),target_nur:$('#s_tn').value,target_dr:$('#s_td').value,target_tec:$('#s_tt').value,target_adm:$('#s_ta').value,target_sup:$('#s_ts').value,target_oth:$('#s_to').value,target_fac:$('#s_tf').value,grp:(()=>{const g={};document.querySelectorAll('.s_gn').forEach(i=>{g[i.dataset.k]={name:i.value.trim(),job:''}});document.querySelectorAll('.s_gj').forEach(i=>{g[i.dataset.k].job=i.value.trim()});return g})()};const rr={facility_id:st.fac,title:'settings',status:'active',details:det,updated_at:new Date().toISOString()};const res=row?await sb.from('ps_settings').update(rr).eq('id',row.id):await sb.from('ps_settings').insert(Object.assign({created_by:me&&me.id},rr));$('#s_err').textContent=res.error?saveErr(res.error):'تم الحفظ'};
 }else{
  body.innerHTML='<div class="card" id="rp_files_host"></div>';
  const host=body.firstChild;
  const q=await sb.from('qfiles').select('*').eq('link_table','rep_files').eq('facility_id',st.fac).order('created_at',{ascending:false}).limit(100);const rows=q.data||[];
  host.innerHTML=`<div style="color:#667;font-size:13px;margin-bottom:8px">ارفع هنا التقرير بعد الطباعة والتوقيع والاعتماد (صورة أو PDF). ${canDlPlan()?'':'لا يمكن لمسؤول سلامة المرضى تنزيل الملفات المرفوعة؛ يمكنه تنزيل النسخة المولّدة من الموقع (غير المعتمدة) فقط.'}</div>
  <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:end"><div class="f" style="margin:0;flex:1;min-width:210px"><label>التقرير المعتمد - الربع ${QN[st.q-1]} ${st.y}</label><input type="file" id="rf_file" accept="image/*,application/pdf,.doc,.docx"></div><button class="btn gold" id="rf_up" style="min-height:44px">رفع الملف المعتمد</button></div><div class="err" id="rf_err" style="margin:8px 0"></div>
  <div>${rows.length?rows.map(f=>`<div style="display:flex;gap:8px;align-items:center;justify-content:space-between;padding:6px 0;border-bottom:1px solid #edf2fb;flex-wrap:wrap"><span>${esc(f.file_name||f.title)} <small style="color:#889">${PSM_DMY.disp(f.created_at)}</small></span>${canDlPlan()?`<button class="dlb" data-f="${f.id}">تحميل</button><button class="dlx" data-x="${f.id}" style="margin-inline-start:6px;background:#c0392b;color:#fff;border:0;border-radius:8px;padding:4px 10px">حذف</button>`:'<span style="color:#1e8449">✔ ملف مرفوع</span>'}</div>`).join(''):'<div style="color:#889">لا توجد ملفات معتمدة بعد</div>'}</div>`;
  host.querySelectorAll('button[data-f]').forEach(b=>b.onclick=async e=>{e.preventDefault();const f=rows.find(x=>x.id===b.dataset.f);if(f)await dl(f)});
  host.querySelectorAll('button[data-x]').forEach(b=>b.onclick=async e=>{e.preventDefault();if(await qfDel(b.dataset.x))draw()});
  $('#rf_up').onclick=async()=>{const f=$('#rf_file').files[0];const er=$('#rf_err');if(!f){er.textContent='اختر ملفاً';return}if(f.size>20*1024*1024){er.textContent='الحد 20 ميجا';return}$('#rf_up').disabled=true;er.textContent='جاري الرفع...';const nf=new File([f],st.y+'-Q'+st.q+'_'+f.name,{type:f.type});const r=await planUp('rep_files',st.fac,st.y+'-Q'+st.q,nf);$('#rf_up').disabled=false;if(r.ok){const y=await repGather(st.fac,st.y,st.q);if(y.rep&&y.rep.status==='approved'){er.textContent='تم رفع الملف المعتمد (التقرير مقفل ومحتفظ باعتماده)'}else{await repSaveManual(y,y.manual);const z=await repGather(st.fac,st.y,st.q);if(z.rep){const up=await sb.from('ps_reports').update({status:'approved'}).eq('id',z.rep.id);er.textContent=up.error?'تم رفع الملف، لكن تعذر الاعتماد: '+up.error.message:'تم رفع الملف المعتمد'}}draw()}else er.textContent=(r.dup?r.e:('تعذر الرفع ('+(r.e||'')+')'))};
 }
};
try{const GM2=(0,eval)('MODS');if(Array.isArray(GM2)&&!GM2.some(m=>m[0]==='rep'))GM2.push(['rep','🗂️','التقارير'])}catch(e){}

/* ---- nav ---- */
const ins=[['inc','⚠️','الإبلاغ عن الأحداث العارضة (OVR)'],['capa','🔄','خطط التحسين'],['risk','🛡️','إدارة المخاطر'],['aud','✅','التقييم الذاتي (SAT)'],['pol','📄','السياسات'],['trn','🎓','التدريب'],['cs','📋','تقييم أداء اللجان'],['psikpi','📊','مؤشرات سلامة المرضى']];
const at=NAV.findIndex(n=>n[0]==='audit');
ins.forEach((n,i)=>NAV.splice((at<0?NAV.length:at)+i,0,[n[0],n[1],n[2],()=>true]));
NAV.splice((NAV.findIndex(n=>n[0]==='audit')+1)||NAV.length,0,['rep','🗂️','التقارير',()=>true]);
NAV.splice(NAV.findIndex(n=>n[0]==='audit')+1||NAV.length,0,['space','💾','مساحة التخزين',()=>!!(me&&((typeof modAllowed==='function')?modAllowed('space'):(me.role==='master_admin')))]);
if(typeof me!=='undefined'&&me)buildNav();
/* ---- all-hospitals indicators report: table + charts, PDF + Excel ---- */
(function(){
const CN=i=>{let s='';i=i+1;while(i>0){const m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=Math.floor((i-1)/26)}return s};
const HEXC=p=>(p===null||p===undefined)?'999999':p>=80?'1a8f4c':p>=50?'c9a100':'c0392b';
const PAL=['1b4fa3','d9a521','1a8f4c','c0392b','7b3fa0','16a2b8','e67e22','6c757d','e84393','2d3436','0f3270','8e6b00'];
async function build(){
 const st=PAGES._kpi;
 const r=await sb.from('psikpi_values').select('*').limit(20000);
 if(r.error)throw new Error('load');
 const map={};(r.data||[]).forEach(x=>map[x.facility_id+'|'+x.month+'|'+x.kpi]=x);
 const range=st.to&&st.to>st.month;
 const ms=range?rangeMonths(st.month,st.to):[st.month];
 const fl=facs.slice();
 const pct=(f,k,mm)=>{let sn=0,sd=0;mm.forEach(m=>{const x=map[f.id+'|'+m+'|'+k[0]];if(x&&x.den>0&&x.num!==null&&x.num!==''){sn+=+x.num;sd+=+x.den}});return sd>0?kPct(sn,sd):null};
 const M=fl.map(f=>KPIS.map(k=>pct(f,k,ms)));
 const sum=fl.map((f,i)=>{const v=M[i];const n=v.filter(x=>x!==null).length;let lo=null,li=-1;v.forEach((x,j)=>{if(x!==null&&(lo===null||x<lo)){lo=x;li=j}});return [f.name_ar,n+' / '+KPIS.length,avgArr(v,1),li>=0?KPIS[li][1]:'-',lo]});
 const mat=KPIS.map((k,j)=>{const col=fl.map((f,i)=>M[i][j]);return [k[1],...col,avgArr(col,1)]});
 const label=range?('عن الفترة من '+mTxt(st.month)+' إلى '+mTxt(ms[ms.length-1])):('عن شهر '+mTxt(st.month));
 const charts=[
  {title:'متوسط مؤشرات سلامة المرضى بكل مستشفى',catCol:'A',valCol:'C',valTitle:'المتوسط العام %',colors:sum.map(x=>HEXC(x[2]))},
  {title:'متوسط كل مؤشر على مستوى المستشفيات',rows:mat.map(x=>[x[0],x[x.length-1]]),catCol:'A',valCol:'B',valTitle:'المتوسط %',colors:mat.map(x=>HEXC(x[x.length-1])),rh:21}
 ];
 if(range){
  const tr=ms.map(m=>[mTxt(m),...fl.map(f=>avgArr(KPIS.map(k=>pct(f,k,[m])),1))]);
  charts.push({title:'تطور المتوسط العام لكل مستشفى خلال الفترة',kind:'multi',rows:tr,series:fl.map((f,i)=>({name:f.name_ar,col:CN(i+1),color:PAL[i%PAL.length]}))});
 }
 const o=Object.assign(await tbx('k','مؤشرات سلامة المرضى بالمستشفيات '+label,'all'),{pretty:true,headerH:40,
  sheetName:'ملخص المستشفيات',header:['المستشفى','المؤشرات المسجلة','المتوسط العام %','أقل مؤشر','نسبة أقل مؤشر %'],rows:sum,
  detail:{sheetName:'المؤشرات حسب المستشفى',header:['المؤشر',...fl.map(f=>f.name_ar),'متوسط المستشفيات %'],rows:mat},
  chart:{title:'متوسط مؤشرات سلامة المرضى بكل مستشفى',catCol:'A',valCol:'C',valTitle:'المتوسط العام %',colors:sum.map(x=>HEXC(x[2])),anchorCol:0,anchorRow:sum.length+3,height:3600000},
  charts:charts});
 return {o:o,name:'kpi-all-'+st.month+(range?'_'+st.to:'')+'.xlsx'};
}
async function run(mode){
 const go=async()=>{const b=await build();dlXlsx(XB.build(b.o),b.name)};
 if(mode==='prn')return prnRun(go);
 return go();
}
const _p=PAGES.psikpi;
PAGES.psikpi=async function(){
  var __tok=(window.PSM_NAV?window.PSM_NAV.seq:0); /* منع كتابة صفحة قديمة بعد التنقل */
 await _p.apply(this,arguments);
 try{
  if(!isHQ()||!PAGES._kpi||PAGES._kpi.fac!=='all')return;
  const a=document.getElementById('kp_prn');if(!a||document.getElementById('kp_full'))return;
  a.insertAdjacentHTML('afterend',' <button class="btn sm gold" id="kp_full">تقرير شامل بالرسومات (PDF)</button> <button class="btn sm ghost" id="kp_fullx">تقرير شامل (Excel)</button>');
  document.getElementById('kp_full').onclick=()=>run('prn');
  document.getElementById('kp_fullx').onclick=()=>run('xl');
 }catch(e){}
};
/* ---- all-hospitals SAT report: table + charts, PDF + Excel ---- */
(function(){
const CN=i=>{let s='';i=i+1;while(i>0){const m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=Math.floor((i-1)/26)}return s};
const HEXC=p=>(p===null||p===undefined)?'999999':p>=80?'1a8f4c':p>=50?'c9a100':'c0392b';
const CH=[['PCC','PCC الرعاية المتمركزة حول المريض'],['ACT','ACT الوصول والاستمرارية وانتقال الرعاية'],['ICD','ICD تقديم الرعاية المتكاملة'],['CSS','CSS خدمات الرعاية الحرجة والخاصة'],['DAS','DAS'],['SAS','SAS الجراحة والتخدير والتهدئة'],['MMS','MMS إدارة الدواء والسلامة'],['EFS','EFS'],['IPC','IPC الوقاية من العدوى ومكافحتها'],['OGM','OGM الحوكمة وإدارة المنظمة'],['CAI','CAI تقييم المجتمع وإشراكه'],['WFM','WFM'],['IMT','IMT'],['QPI','QPI تحسين الجودة والأداء'],['ATH','ATH']];
const CT=['GSR','EQR','MS','PSFH'],CTC=['c0392b','1b4fa3','d9a521','1a8f4c'];
const mo=c=>new Date(c).toLocaleDateString('en-CA',{timeZone:'Africa/Cairo'}).slice(0,7);
const PAL=['1b4fa3','d9a521','1a8f4c','c0392b','7b3fa0','16a2b8','e67e22','6c757d'];
async function build(m1,m2){
 const r=await sb.from('audits').select('facility_id,title,details,created_at').order('created_at',{ascending:false}).limit(5000);
 if(r.error)throw new Error('load');
 const rows=(r.data||[]).filter(a=>a.details&&a.details.source==='excel');
 const ms=rangeMonths(m1,(m2&&m2>m1)?m2:m1);
 const range=ms.length>1;
 const fl=facs.filter(f=>f.status!=='archived');
 const pick=(fid,mm)=>rows.find(a=>a.facility_id===fid&&mm.includes(mo(a.created_at)));
 const A=fl.map(f=>pick(f.id,ms));
 const tot=A.map(a=>a&&a.details?a.details.score!==undefined?parseFloat(String(a.details.score)):null:null).map(v=>isNaN(v)?null:v);
 const chv=(a,c)=>a&&a.details&&a.details.chapters&&a.details.chapters[c]!==undefined?a.details.chapters[c]:null;
 const ctv=(a,c)=>{const k=a&&a.details?(a.details.cats||a.details.categories):null;return k&&k[c]!==undefined?k[c]:null};
 const sum=fl.map((f,i)=>{const a=A[i];let lo=null,lc=null;CH.forEach(c=>{const v=chv(a,c[0]);if(v!==null&&(lo===null||v<lo)){lo=v;lc=c[0]}});return [f.name_ar,tot[i],...CT.map(c=>ctv(a,c)),lc||'-',lo]});
 const mat=CH.map(c=>{const col=fl.map((f,i)=>chv(A[i],c[0]));return [c[1],...col,avgArr(col,1)]});
 const haveI=fl.map((f,i)=>i).filter(i=>tot[i]!==null);
 const meanOf=arr=>{const v=arr.filter(x=>x!==null&&x!==undefined);return v.length?Math.round(v.reduce((a,b)=>a+b,0)/v.length*10)/10:null};
 const sumT=['متوسط المستشفيات ('+haveI.length+' من '+fl.length+' مستشفى)',meanOf(haveI.map(i=>tot[i])),...CT.map(c=>meanOf(haveI.map(i=>ctv(A[i],c)))),'-',null];
 const label=range?('عن الفترة من '+mTxt(ms[0])+' إلى '+mTxt(ms[ms.length-1])):('عن شهر '+mTxt(ms[0]));
 const charts=[
  {title:'النتيجة الإجمالية للتقييم الذاتي بكل مستشفى',catCol:'A',valCol:'B',valTitle:'الإجمالي %',nrows:sum.length,colors:sum.map(x=>HEXC(x[1]))},
  {title:'مقارنة المستشفيات حسب المحاور الأربعة',kind:'multi',nrows:sum.length,series:CT.map((c,i)=>({name:c,col:CN(2+i),color:CTC[i]}))},
  {title:'متوسط كل فصل على مستوى المستشفيات',rows:mat.map(x=>[x[0],x[x.length-1]]),catCol:'A',valCol:'B',valTitle:'المتوسط %',nrows:mat.length,colors:mat.map(x=>HEXC(x[x.length-1])),rh:24}
 ];
 if(range){
  const tr=ms.map(mm=>[mTxt(mm),...fl.map(f=>{const a=pick(f.id,[mm]);const v=a&&a.details?parseFloat(String(a.details.score)):null;return isNaN(v)?null:v})]);
  charts.push({title:'تطور النتيجة الإجمالية لكل مستشفى خلال الفترة',kind:'multi',rows:tr,nrows:tr.length,series:fl.map((f,i)=>({name:f.name_ar,col:CN(i+1),color:PAL[i%PAL.length]}))});
 }
 const o=Object.assign(await tbx('k','التقييم الذاتي بالمستشفيات '+label,'all'),{pretty:true,headerH:40,signers:['مسؤول التقييم الذاتي','مدير إدارة سلامة المرضى','مدير مديرية مطروح'],
  sheetName:'ملخص المستشفيات',header:['المستشفى','الإجمالي %','GSR %','EQR %','MS %','PSFH %','أقل فصل','نسبة أقل فصل %'],rows:sum.concat([sumT]),
  detail:{sheetName:'الفصول حسب المستشفى',header:['الفصل',...fl.map(f=>f.name_ar),'متوسط المستشفيات %'],rows:mat},
  chart:{title:'النتيجة الإجمالية للتقييم الذاتي بكل مستشفى',catCol:'A',valCol:'B',valTitle:'الإجمالي %',colors:sum.map(x=>HEXC(x[1])),anchorCol:0,anchorRow:sum.length+4,height:3600000},
  charts:charts});
 return {o:o,name:'sat-all-'+ms[0]+(range?'_'+ms[ms.length-1]:'')+'.xlsx'};
}
async function run(mode){
 const m1=document.getElementById('sx_m').value,m2=document.getElementById('sx_m2').value;
 if(!m1){alert('اختر الشهر');return}
 const go=async()=>{const b=await build(m1,m2);dlXlsx(XB.build(b.o),b.name)};
 if(mode==='prn')return prnRun(go);
 return go();
}
const _p=PAGES.aud;
PAGES.aud=async function(){
 await _p.apply(this,arguments);
 try{
  if(!isHQ()||document.getElementById('sx_card'))return;
  const main=document.getElementById('main');if(!main)return;
  const d=document.createElement('div');d.className='card';d.id='sx_card';d.style.marginBottom='10px';
  const cur=PSM_DMY.curMonth();
  d.innerHTML='<b>تقرير التقييم الذاتي لكل المستشفيات (بالرسومات)</b><div style="display:flex;gap:12px;flex-wrap:wrap;align-items:end;margin-top:8px"><div class="f" style="margin:0"><label>من شهر</label>'+PSM_DMY.month({id:'sx_m',value:cur})+'</div><div class="f" style="margin:0"><label>إلى شهر (اختياري)</label>'+PSM_DMY.month({id:'sx_m2',value:''})+'</div><button class="btn gold" id="sx_prn">تقرير شامل (PDF)</button><button class="btn ghost" id="sx_xl">تقرير شامل (Excel)</button></div><div style="font-size:12px;color:#667;margin-top:6px">يعتمد على آخر ملف تقييم ذاتي مرفوع لكل مستشفى خلال الفترة.</div>';
  const top=main.querySelector('.top');
  if(top&&top.parentNode===main&&top.nextSibling)main.insertBefore(d,top.nextSibling);else main.insertBefore(d,main.firstChild);
  document.getElementById('sx_prn').onclick=()=>run('prn');
  document.getElementById('sx_xl').onclick=()=>run('xl');
 }catch(e){}
};
})();
})();

/* ---- إشراك المرضى (patient-engagement assessment): workbook upload like SAT ---- */
(function(){
const CN=i=>{let s='';i=i+1;while(i>0){const m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=Math.floor((i-1)/26)}return s};
const PRE='PCC|ACT|ICD|CSS|SAS|MMS|IPC|OGM|CAI|QPI|GSR';
const HEXC=p=>(p===null||p===undefined)?'999999':p>=80?'1a8f4c':p>=50?'c9a100':'c0392b';
const COL=p=>'#'+HEXC(p);
const ST=p=>p===null?'غير قابل للتطبيق':p>=80?'مطابق':p>=50?'مطابق جزئيا':'غير مطابق';
const CHP={PCC:'الرعاية المتمركزة حول المريض',ACT:'الوصول والاستمرارية',ICD:'الرعاية المتكاملة',CSS:'الرعاية الحرجة والخاصة',SAS:'الجراحة والتخدير',MMS:'الدواء والسلامة',IPC:'مكافحة العدوى',OGM:'الحوكمة',CAI:'المشاركة المجتمعية',QPI:'تحسين الجودة'};
const CHK=Object.keys(CHP);
const PAL=['1b4fa3','d9a521','1a8f4c','c0392b','7b3fa0','16a2b8','e67e22','6c757d','e84393','2d3436'];
const SCL={2:'مطابق',1:'مطابق جزئيا',0:'غير مطابق'};
const hq=()=>!!(me&&(me.role==='master_admin'||me.role==='super_admin'));
const r1=x=>Math.round(x*10)/10;
function codeOf(t){
 t=String(t);const re=new RegExp('('+PRE+')[ .:]*(\\d+)','g');let m,c=null,g=null;
 while((m=re.exec(t))){const k=m[1]+'.'+String(+m[2]).padStart(2,'0');if(m[1]==='GSR'){if(!g)g=k}else if(!c)c=k}
 if(c)return c;
 const re2=new RegExp('(\\d+)[ .]*('+PRE+')');m=re2.exec(t);if(m&&m[2]!=='GSR')return m[2]+'.'+String(+m[1]).padStart(2,'0');
 return c||g;
}
const clean=s=>String(s==null?'':s).replace(/\s+/g,' ').trim();
async function peParse(file){
 await loadXlsx();
 const wb=XLSX.read(await file.arrayBuffer(),{type:'array'});
 const nm=wb.SheetNames.find(n=>/التفصيلية/.test(n))||wb.SheetNames[2];
 const ws=wb.Sheets[nm];
 if(!ws||!ws['!ref'])throw new Error('الملف ليس نموذج إشراك المرضى (لا توجد صفحة الخطة التصحيحية التفصيلية)');
 const rng=XLSX.utils.decode_range(ws['!ref']);
 const val=(r,c)=>{const x=ws[XLSX.utils.encode_cell({r:r,c:c})];return x?x.v:undefined};
 const mg={};(ws['!merges']||[]).forEach(m=>{for(let r=m.s.r;r<=m.e.r;r++)for(let c=m.s.c;c<=m.e.c;c++)mg[r+','+c]=[m.s.r,m.s.c]});
 const mval=(r,c)=>{const k=mg[r+','+c];return k?val(k[0],k[1]):val(r,c)};
 const stds=[];let cur=null;
 for(let r=1;r<=rng.e.r;r++){
  const a=val(r,0),c=val(r,2);
  const aS=a===undefined?'':clean(a);
  const isScore=c===0||c===1||c===2||(typeof c==='string'&&clean(c).toUpperCase()==='NA');
  if(aS&&!/^\d+$/.test(aS)&&!isScore&&val(r,1)===undefined){
   const cd=codeOf(aS);
   if(cd){const lines=String(a).split(/\n/).map(clean).filter(Boolean);let t=lines.filter(l=>codeOf(l)).pop()||aS;t=clean(t.replace(new RegExp('^[.: ]*\\d*[ .]*('+PRE+')?[ .:]*\\d*[ .:]*'),'').replace(/^[\s\-:.]+/,''))||aS;cur={c:cd,t:t,e:[]};stds.push(cur)}
   continue;
  }
  if(!cur||!isScore)continue;
  const s=(typeof c==='string')?null:c;
  cur.e.push({i:aS||'',s:s,t:clean(mval(r,1)),a:clean(mval(r,5)),o:clean(mval(r,6)),f:clean(mval(r,7)),w:clean(mval(r,8))});
 }
 const out=[];
 stds.forEach(s=>{
  const sc=s.e.filter(x=>x.s!==null);
  const p=sc.length?r1(sc.reduce((a,x)=>a+x.s,0)/(2*sc.length)*100):null;
  out.push({c:s.c,t:s.t,p:p,n:sc.length,k:s.e.length,m:sc.filter(x=>x.s<2).length,e:s.e});
 });
 if(!out.length)throw new Error('لم يتم العثور على معايير في الملف');
 const pv=out.map(x=>x.p).filter(x=>x!==null);
 const total=pv.length?r1(pv.reduce((a,b)=>a+b,0)/pv.length):null;
 let hd={};
 const d0=wb.Sheets[wb.SheetNames[0]];
 if(d0){const g=a=>d0[a]&&d0[a].v!==undefined?clean(d0[a].v):'';hd={officer:g('B13'),manager:g('B15'),ps:g('B16')};const v=d0['B14'];if(v&&v.v!==undefined){if(typeof v.v==='number'){const d=new Date(Math.round((v.v-25569)*86400000));hd.visit=d.toISOString().slice(0,10)}else hd.visit=clean(v.v).slice(0,10)}}
 let errs=0;wb.SheetNames.forEach(n=>{const w=wb.Sheets[n];Object.keys(w).forEach(k=>{if(k[0]!=='!'&&w[k]&&w[k].t==='e')errs++})});
 return {stds:out,total:total,hd:hd,errs:errs};
}
const chapOf=c=>String(c).slice(0,3);
function chapAvg(stds){const o={};CHK.forEach(k=>{const v=stds.filter(s=>chapOf(s.c)===k&&s.p!==null).map(s=>s.p);o[k]=v.length?r1(v.reduce((a,b)=>a+b,0)/v.length):null});return o}
function pePreview(r){
 const nm=r.stds.reduce((a,s)=>a+s.m,0);
 return (r.errs?'<div style="background:#fff6dd;border:1px solid #e8c86a;border-radius:10px;padding:8px 10px;font-size:12.5px;margin:8px 0">⚠️ الملف فيه '+r.errs+' خلية بها خطأ في المعادلات (#NAME? أو غيرها). تم تجاهل النسب المحسوبة داخل الملف وإعادة حسابها من درجات العناصر، والنتيجة أدناه هي المعتمدة.</div>':'<div style="font-size:12px;color:#556;margin:6px 0">ℹ️ النسب أعيد حسابها من درجات العناصر (2/1/0/NA).</div>')+'<div style="text-align:center;margin:10px 0"><span style="font-size:13px;color:var(--mut)">النتيجة الإجمالية</span><br><span style="display:inline-block;margin-top:4px;padding:6px 22px;border-radius:999px;font-size:20px;font-weight:800;color:#fff;background:'+COL(r.total)+'">'+(r.total===null?'—':r.total+'%')+'</span></div>'+
 '<div style="text-align:center;font-size:12.5px;color:#556;margin-bottom:8px">'+r.stds.length+' معيار · '+r.stds.reduce((a,s)=>a+s.k,0)+' عنصر · عناصر غير مطابقة أو جزئية: '+nm+'</div>'+
 '<div style="max-height:260px;overflow:auto;border:1px solid #edf2fb;border-radius:10px"><table style="width:100%;border-collapse:collapse">'+r.stds.map(s=>'<tr><td style="padding:5px 8px;border-bottom:1px solid #edf2fb;font-size:12.5px"><b>'+esc(s.c)+'</b> '+esc(s.t.slice(0,60))+'</td><td style="padding:5px 8px;border-bottom:1px solid #edf2fb;text-align:center"><span style="display:inline-block;padding:2px 12px;border-radius:999px;font-size:12.5px;font-weight:700;color:#fff;background:'+COL(s.p)+'">'+(s.p===null?'NA':s.p+'%')+'</span></td></tr>').join('')+'</table></div>';
}
function peUpModal(){
 if(!(me&&me.role!=='viewer'))return;
 const sup=hq();
 const fl=facs.filter(f=>f.status!=='archived').slice().sort((a,b)=>String(a.name_ar).localeCompare(String(b.name_ar),'ar'));
 openModal('<h3>🤝 رفع ملف إشراك المرضى (Excel)</h3>'+
 '<div class="f"><label>ملف Excel المعبأ (.xlsx)</label><input type="file" id="pe_f" accept=".xlsx"></div>'+
 '<div class="f"><label>الشهر</label>'+PSM_DMY.month({id:'pe_mo',value:PSM_DMY.curMonth()})+'</div>'+
 (sup?'<div class="f"><label>المنشأة</label><select id="pe_fac">'+fl.map(f=>'<option value="'+f.id+'">'+esc(f.name_ar)+'</option>').join('')+'</select></div>':'')+
 '<div class="err" id="pe_e"></div><div id="pe_p"></div>'+
 '<div id="pe_btns" style="display:none;margin-top:10px"><button class="btn gold" id="pe_ok">اعتماد ورفع</button> <span id="pe_s" style="font-size:13px;color:var(--mut)"></span></div>');
 $('#pe_f').onchange=async e=>{
  const f=e.target.files[0];if(!f)return;
  $('#pe_e').textContent='';$('#pe_btns').style.display='none';$('#pe_p').innerHTML='جارٍ قراءة الملف…';
  try{const r=await peParse(f);window.__pe={file:f,parsed:r};$('#pe_p').innerHTML=pePreview(r);$('#pe_btns').style.display='block'}
  catch(x){$('#pe_p').innerHTML='';$('#pe_e').textContent=x.message||'تعذر قراءة الملف'}
 };
 $('#pe_ok').onclick=peCommit;
}
async function peCommit(){
 const btn=$('#pe_ok'),st=$('#pe_s'),er=$('#pe_e');er.textContent='';btn.disabled=true;
 try{
  const fid=hq()?$('#pe_fac').value:me.facility_id;
  if(!fid)throw new Error('لا توجد منشأة مرتبطة');
  if(!window.__pe)throw new Error('اختر الملف أولًا');
  const m=$('#pe_mo').value;if(!m)throw new Error('اختر الشهر');
  const file=window.__pe.file,parsed=window.__pe.parsed;
  st.textContent='جارٍ رفع الملف…';
  let s=(await sb.auth.getSession()).data.session;
  if(!s||(s.expires_at&&s.expires_at*1000-Date.now()<300000)){const rr=await sb.auth.refreshSession();if(rr.data.session)s=rr.data.session}
  if(!s)throw new Error('انتهت الجلسة — سجل الدخول من جديد');
  const _pd=await qDupRow('pe_files',fid,m);if(_pd){er.textContent=dupMsg(mLabelOf(m));return}
  const b64=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]);r.onerror=no;r.readAsDataURL(file)});
  const mime=file.type||'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  const send=async t=>(await fetch('https://script.google.com/macros/s/AKfycbyszAWquKRgFtwdHOP_619TK90cS5T9h2uFgPp6_FHcQGmiElSu5cg56o4ppN4xomZQlA/exec',{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({token:t,facility_id:fid,section:'إشراك المرضى',name:m+'_'+file.name,mime:mime,data:b64})})).json();
  let j=await send(s.access_token);
  if(j&&j.ok===false&&j.e==='auth'){const rr=await sb.auth.refreshSession();if(rr.data.session)s=rr.data.session;j=await send(s.access_token)}
  if(!j||!j.ok)throw new Error('تعذر رفع الملف'+(j&&j.e?' ('+j.e+')':''));
  const ins=await sb.from('qfiles').insert({facility_id:fid,title:file.name,file_name:file.name,mime:mime,size_bytes:file.size,drive_file_id:j.id,drive_url:j.url,link_table:'pe_files',link_id:fid,category:'pe_files',details:{month:m}});
  if(ins.error)throw new Error('تم الرفع لكن تعذر تسجيل الملف');
  st.textContent='جارٍ حفظ النتائج…';
  const det={source:'pe_excel',month:m,file:file.name,total:parsed.total,hd:parsed.hd,items:parsed.stds.reduce((a,s)=>a.concat(s.e.map(y=>({c:s.c,o:y.i,s:y.s,t:y.t,a:y.a,eo:y.o,fo:y.f,tf:y.w,lk:'',ow:'',du:''}))),[]),stds:parsed.stds.map(x=>({c:x.c,t:x.t,p:x.p,n:x.n,k:x.k,m:x.m,e:x.e.map(y=>y.s<2&&y.s!==null?y:{i:y.i,s:y.s})}))};
  const row={facility_id:fid,title:'PE-'+m,status:'draft',details:det,updated_at:new Date().toISOString()};
  const r2=await sb.from('ps_reports').upsert(Object.assign({created_by:me&&me.id},row),{onConflict:'facility_id,title'});
  if(r2.error)throw new Error('تعذر حفظ النتائج: '+(r2.error.message||''));
  st.textContent='تم ✔';
  setTimeout(()=>{closeModal();PAGES.pe()},900);
 }catch(e){er.textContent=e.message||'حدث خطأ'}finally{btn.disabled=false}
}
async function peLoad(){
 let q=sb.from('ps_reports').select('id,facility_id,title,details,updated_at').like('title','PE-%').order('title',{ascending:false}).limit(2000);
 if(!hq()&&me&&me.facility_id)q=q.eq('facility_id',me.facility_id);
 const r=await q;if(r.error)throw new Error('load');
 return (r.data||[]).filter(x=>x.details&&x.details.source==='pe_excel');
}
const PEH=['الكود','المعيار','العناصر المقيمة','النسبة %','التقييم'];
const stdRows=rec=>(rec.details.stds||[]).map(s=>[s.c,s.t,s.n+' / '+s.k,s.p,ST(s.p)]);
const peTot=stds=>{const pv=stds.filter(s=>s.p!==null).map(s=>s.p);return {pct:pv.length?r1(pv.reduce((a,b)=>a+b,0)/pv.length):null,ns:pv.length,nt:stds.length,n:stds.reduce((a,s)=>a+s.n,0),k:stds.reduce((a,s)=>a+s.k,0),m:stds.reduce((a,s)=>a+s.m,0)}};
const totRow=T=>['الإجمالي العام (متوسط المعايير)','متوسط '+T.ns+' معيار فيها عناصر مقيّمة من '+T.nt+' (غير قابل للتطبيق مستبعد)',T.n+' / '+T.k,T.pct,ST(T.pct)];
const PEMH='عناصر غير مطابق + جزئي (العدد من الإجمالي)';
const SIG=['مسؤول إشراك المرضى','مدير إدارة سلامة المرضى','مدير مديرية مطروح'];
async function repHosp(rec,mode){
 const f=facs.find(x=>x.id===rec.facility_id);const d=rec.details;const m=d.month;
 const ca=chapAvg(d.stds);const crow=CHK.map(k=>[CHP[k]+' ('+k+')',ca[k]]).filter(x=>x[1]!==null);
 const go=async()=>{
  const sr=[totRow(peTot(d.stds))].concat(stdRows(rec));
  const o=Object.assign(await tbx('k','إشراك المرضى - '+(f?f.name_ar:'')+' عن شهر '+mTxt(m),rec.facility_id),{pretty:true,headerH:40,signers:SIG,
   sheetName:'المعايير',header:PEH,rows:sr,colW:18,
   chart:{title:'متوسط نسبة كل فصل - '+(f?f.name_ar:''),rows:crow,catCol:'A',valCol:'B',valTitle:'%',colors:crow.map(x=>HEXC(x[1])),anchorCol:0,anchorRow:sr.length+3,height:3600000}});
  dlXlsx(XB.build(o),'pe-'+(f?f.name_ar:'')+'-'+m+'.xlsx');
 };
 return mode==='prn'?prnRun(go):go();
}
async function repAll(recs,m1,m2,mode){
 const ms=rangeMonths(m1,(m2&&m2>m1)?m2:m1);const range=ms.length>1;
 const fl=facs.filter(f=>f.status!=='archived');
 const pick=(fid,mm)=>recs.find(r=>r.facility_id===fid&&mm.includes(r.details.month));
 const R=fl.map(f=>pick(f.id,ms));
 const CA=R.map(r=>r?chapAvg(r.details.stds):null);
 const sum=fl.map((f,i)=>{const r=R[i];let lo=null,lc='-';if(r){CHK.forEach(k=>{const v=CA[i][k];if(v!==null&&(lo===null||v<lo)){lo=v;lc=k}})}return [f.name_ar,r?peTot(r.details.stds).pct:null,r?(peTot(r.details.stds).m+' من '+peTot(r.details.stds).k):null,lc,lo]});
 const have=R.filter(Boolean).map(r=>peTot(r.details.stds));const hv=have.map(t=>t.pct).filter(v=>v!==null);
 const sumT=['متوسط المستشفيات ('+have.length+' من '+fl.length+' مستشفى)',hv.length?r1(hv.reduce((a,b)=>a+b,0)/hv.length):null,have.length?(have.reduce((a,t)=>a+t.m,0)+' من '+have.reduce((a,t)=>a+t.k,0)):null,'-',null];
 const codes=[];const seen={};recs.forEach(r=>r.details.stds.forEach(s=>{if(!seen[s.c]){seen[s.c]=s.t;codes.push(s.c)}}));
 codes.sort();
 const mat=codes.map(c=>[c+' '+String(seen[c]).slice(0,50),...fl.map((f,i)=>{const r=R[i];const s=r&&r.details.stds.find(x=>x.c===c);return s?s.p:null}),null]);
 mat.forEach(x=>{const v=x.slice(1,-1).filter(y=>y!==null);x[x.length-1]=v.length?r1(v.reduce((a,b)=>a+b,0)/v.length):null});
 const chrows=CHK.map((k,j)=>[CHP[k]+' ('+k+')',...fl.map((f,i)=>CA[i]?CA[i][k]:null)]);
 const chavg=chrows.map(x=>{const v=x.slice(1).filter(y=>y!==null);return [x[0],v.length?r1(v.reduce((a,b)=>a+b,0)/v.length):null]});
 const label=range?('عن الفترة من '+mTxt(ms[0])+' إلى '+mTxt(ms[ms.length-1])):('عن شهر '+mTxt(ms[0]));
 const charts=[
  {title:'النتيجة الإجمالية لإشراك المرضى بكل مستشفى',catCol:'A',valCol:'B',valTitle:'%',nrows:sum.length,colors:sum.map(x=>HEXC(x[1]))},
  {title:'مقارنة المستشفيات حسب فصول المعايير',kind:'multi',rows:chrows,series:fl.map((f,i)=>({name:f.name_ar,col:CN(i+1),color:PAL[i%PAL.length]}))},
  {title:'متوسط كل فصل على مستوى المستشفيات',rows:chavg,catCol:'A',valCol:'B',valTitle:'%',colors:chavg.map(x=>HEXC(x[1]))}
 ];
 if(range){const tr=ms.map(mm=>[mTxt(mm),...fl.map(f=>{const r=pick(f.id,[mm]);return r?r.details.total:null})]);charts.push({title:'تطور النتيجة الإجمالية لكل مستشفى خلال الفترة',kind:'multi',rows:tr,series:fl.map((f,i)=>({name:f.name_ar,col:CN(i+1),color:PAL[i%PAL.length]}))})}
 const go=async()=>{
  const o=Object.assign(await tbx('k','إشراك المرضى بالمستشفيات '+label,'all'),{pretty:true,headerH:40,signers:SIG,
   sheetName:'ملخص المستشفيات',header:['المستشفى','الإجمالي %',PEMH,'أقل فصل','نسبة أقل فصل %'],rows:sum.concat([sumT]),
   detail:{sheetName:'المعايير حسب المستشفى',header:['المعيار',...fl.map(f=>f.name_ar),'متوسط المستشفيات %'],rows:mat},
   chart:{title:'النتيجة الإجمالية لإشراك المرضى بكل مستشفى',catCol:'A',valCol:'B',valTitle:'%',nrows:sum.length,colors:sum.map(x=>HEXC(x[1])),anchorCol:0,anchorRow:sum.length+4,height:3600000},charts:charts});
  dlXlsx(XB.build(o),'pe-all-'+ms[0]+(range?'_'+ms[ms.length-1]:'')+'.xlsx');
 };
 return mode==='prn'?prnRun(go):go();
}
PAGES.pe=async function(){
  var __tok=(window.PSM_NAV?window.PSM_NAV.seq:0); /* منع كتابة صفحة قديمة بعد التنقل */
 await loadFacs();
 const st=PAGES._pe=PAGES._pe||{month:PSM_DMY.curMonth()};
 const sup=hq();
 if(window.PSM_STALE&&window.PSM_STALE(__tok))return;
 $('#main').innerHTML=title('🤝 إشراك المرضى',(me&&me.role!=='viewer'?'<button class="btn gold" id="pe_up">📊 رفع ملف إشراك المرضى (Excel)</button>':''))+'<div class="card">جاري التحميل...</div>';
 let recs=[];try{recs=await peLoad()}catch(e){if(window.PSM_STALE&&window.PSM_STALE(__tok))return;$('#main').innerHTML=title('🤝 إشراك المرضى','')+'<div class="err">تعذر التحميل</div>';return}
 const fl=sup?facs.filter(f=>f.status!=='archived'):facs.filter(f=>f.id===me.facility_id);
 const nm=id=>{const f=facs.find(x=>x.id===id);return f?f.name_ar:''};
 const mrecs=recs.filter(r=>r.details.month===st.month);
 const byF={};mrecs.forEach(r=>byF[r.facility_id]=r);
 const sel=st.fac&&byF[st.fac]?byF[st.fac]:(!sup&&mrecs[0]?mrecs[0]:null);
 let h='<div class="card" style="margin-bottom:10px;display:flex;gap:12px;flex-wrap:wrap;align-items:end"><div class="f" style="margin:0"><label>الشهر</label>'+PSM_DMY.month({id:'pe_m',value:st.month})+'</div></div>';
 {const hh=mrecs.map(r=>peTot(r.details.stds).pct).filter(v=>v!==null);if(sup&&hh.length)h+='<div class="card" style="margin-bottom:10px"><b>متوسط المستشفيات: <span style="color:'+COL(r1(hh.reduce((a,b)=>a+b,0)/hh.length))+'">'+r1(hh.reduce((a,b)=>a+b,0)/hh.length)+'%</span></b> <small style="color:#6b7a99">('+hh.length+' من '+fl.length+' مستشفى مرفوع)</small></div>'}
 h+='<div class="card" style="overflow:auto"><table class="t"><thead><tr><th>المنشأة</th><th>النتيجة الإجمالية</th><th>'+PEMH+'</th><th></th></tr></thead><tbody>'+fl.map(f=>{const r=byF[f.id];const tt=r?peTot(r.details.stds):null;const nmn=tt?(tt.m+' من '+tt.k):null;return '<tr><td>'+esc(f.name_ar)+'</td><td>'+(r?'<b style="color:'+COL(tt.pct)+'">'+(tt.pct===null?'—':tt.pct+'%')+'</b>':'<span style="color:#999">لم يُرفع</span>')+'</td><td>'+(r?nmn:'-')+'</td><td>'+(r?'<button class="btn sm ghost" data-v="'+f.id+'">عرض</button>':'')+'</td></tr>'}).join('')+'</tbody></table></div>';
 if(sel){const d=sel.details;const T=peTot(d.stds);
  h+='<div class="card" style="margin-top:10px"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center"><b>'+esc(nm(sel.facility_id))+' - '+esc(d.month)+' - الإجمالي: <span style="color:'+COL(T.pct)+'">'+(T.pct===null?'—':T.pct+'%')+'</span></b>'+(sup?'<span><button class="btn sm ghost" id="pe_hp">طباعة / PDF</button> <button class="btn sm ghost" id="pe_hx">Excel</button></span>':'')+'</div>'+
  '<div style="margin-top:10px;background:#f3f7fd;border-radius:12px;padding:10px;display:flex;gap:14px;flex-wrap:wrap;align-items:center"><div style="font-size:26px;font-weight:800;color:'+COL(T.pct)+'">'+(T.pct===null?'—':T.pct+'%')+'</div><div style="font-size:13px;line-height:1.7">متوسط <b>'+T.ns+'</b> معيار فيها عناصر مقيّمة (من '+T.nt+'، غير قابل للتطبيق مستبعد)<br>عناصر مقيّمة: <b>'+T.n+'</b> من <b>'+T.k+'</b></div></div>'+
  '<div style="overflow:auto;margin-top:8px"><table class="t"><thead><tr>'+PEH.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+d.stds.map(s=>'<tr><td>'+esc(s.c)+'</td><td>'+esc(s.t)+'</td><td>'+s.n+' / '+s.k+'</td><td><b style="color:'+COL(s.p)+'">'+(s.p===null?'NA':s.p+'%')+'</b></td><td>'+ST(s.p)+'</td></tr>').join('')+'</tbody></table></div></div>';
 }
 h+='<div class="card" style="margin-top:10px"><b>'+(sup?'تقارير كل المستشفيات':'تقارير')+'</b><div style="display:flex;gap:12px;flex-wrap:wrap;align-items:end;margin-top:8px"><div class="f" style="margin:0"><label>من شهر</label>'+PSM_DMY.month({id:'pe_r1',value:st.month})+'</div><div class="f" style="margin:0"><label>إلى شهر (اختياري)</label>'+PSM_DMY.month({id:'pe_r2',value:''})+'</div>'+(sup?'<button class="btn gold" id="pe_ap">تقرير شامل (PDF)</button><button class="btn ghost" id="pe_ax">تقرير شامل (Excel)</button>':'')+'</div></div>';
 const files=await (async()=>{let q=sb.from('qfiles').select('*').eq('category','pe_files').order('created_at',{ascending:false}).limit(100);if(!sup&&me&&me.facility_id)q=q.eq('facility_id',me.facility_id);const r=await q;return r.data||[]})();
 h+='<div class="card" style="margin-top:10px"><b>ملفات إشراك المرضى المرفوعة</b><div style="margin-top:8px">'+(files.length?files.map((f,i)=>'<div style="display:flex;gap:10px;align-items:center;justify-content:space-between;padding:6px 0;border-bottom:1px solid #edf2fb;flex-wrap:wrap"><span style="word-break:break-all">'+esc(f.file_name||f.title)+' <small style="color:#889">'+esc(nm(f.facility_id))+(f.details&&f.details.month?' · '+esc(f.details.month):'')+'</small></span>'+(sup?'<button class="dlb" data-fi="'+i+'">تحميل</button><button class="dlx" data-fd="'+f.id+'" style="margin-inline-start:6px;background:#c0392b;color:#fff;border:0;border-radius:8px;padding:4px 10px">حذف</button>':'<small style="color:#889">✔ ملف مرفوع</small>')+'</div>').join(''):'<span style="color:#889">لا توجد ملفات مرفوعة بعد</span>')+'</div></div>';
 if(window.PSM_STALE&&window.PSM_STALE(__tok))return;
 $('#main').innerHTML=title('🤝 إشراك المرضى',(me&&me.role!=='viewer'?'<button class="btn gold" id="pe_up">📊 رفع ملف إشراك المرضى (Excel)</button>':''))+h;
 const u=$('#pe_up');if(u)u.onclick=peUpModal;
 $('#pe_m').onchange=e=>{if(e.target.value){st.month=e.target.value;st.fac=null;PAGES.pe()}};
 document.querySelectorAll('#main button[data-v]').forEach(b=>b.onclick=()=>{st.fac=b.dataset.v;PAGES.pe()});
 document.querySelectorAll('#main button[data-fi]').forEach(b=>b.onclick=()=>satDl(files[+b.dataset.fi]));
 document.querySelectorAll('#main button[data-fd]').forEach(b=>b.onclick=async e=>{e.preventDefault();if(await qfDel(b.dataset.fd))PAGES.pe()});
 if(sel&&sup&&$('#pe_hp')){$('#pe_hp').onclick=()=>repHosp(sel,'prn');$('#pe_hx').onclick=()=>repHosp(sel,'xl')}
 const rr=()=>{const a=$('#pe_r1').value,b=$('#pe_r2').value;if(!a){alert('اختر الشهر');return null}return [a,b]};
 const ap=$('#pe_ap');if(ap){ap.onclick=()=>{const x=rr();if(x)repAll(recs,x[0],x[1],'prn')};$('#pe_ax').onclick=()=>{const x=rr();if(x)repAll(recs,x[0],x[1],'xl')}}
};
/* users management: officer has no access (UI); data layer enforced by RLS + create-user function */
/* module permissions are decided only by modAllowed(k) and the database has_mod(k) */
/* report print/PDF/Excel buttons: master + super only (quarterly report page keeps officer print) */
(function(){const IDS=['cs_exp','cs_prn','kp_exp','kp_prn','kp_full','kp_fullx','pe_hp','pe_hx','pe_ap','pe_ax','inc_exp','inc_prn'];
 const strip=()=>{if(!me||hq())return;IDS.forEach(i=>{const e=document.getElementById(i);if(e)e.remove()})};
 try{new MutationObserver(strip).observe(document.body,{childList:true,subtree:true})}catch(e){}})();

/* review button next to every print button (master/super only) */
(function(){const IDS=[];/* moved to PSM_RV2 block at end of file: review button now first in each report */
 const sup=()=>{try{return typeof isSuper==='function'&&isSuper()}catch(e){return false}};
 const add=()=>{if(!sup())return;IDS.forEach(i=>{const e=document.getElementById(i);if(!e||document.getElementById(i+'_rv'))return;
  const b=document.createElement('button');b.className=e.className||'btn sm ghost';b.id=i+'_rv';b.type='button';b.textContent='👁 مراجعة';b.title='مراجعة البيانات داخل البرنامج بدون طباعة';
  b.onclick=()=>{window.__RVNEXT=true;setTimeout(()=>{window.__RVNEXT=false},10000);e.click()};
  e.insertAdjacentElement('afterend',b);e.insertAdjacentText('afterend',' ')})};
 try{new MutationObserver(add).observe(document.body,{childList:true,subtree:true})}catch(e){}})();
/* sidebar = Home modules */
(function(){
 const sync=()=>{try{
  const MD=(0,eval)('MODS');const have=new Set(NAV.map(n=>n[0]));let add=0;
  const at=()=>{const i=NAV.findIndex(n=>n[0]==='me');return i<0?NAV.length:i};
  MD.forEach(m=>{if(have.has(m[0])||typeof PAGES[m[0]]!=='function')return;NAV.splice(at(),0,[m[0],m[1],m[2],()=>true]);have.add(m[0]);add++});
  if(!have.has('kfu')&&typeof PAGES.kfu==='function'){NAV.splice(at(),0,['kfu','📊','متابعة الأقسام',()=>isSuper()]);add++}
  if(add&&me)buildNav();
 }catch(e){}};
 sync();setTimeout(sync,1500);setTimeout(sync,4000);window.addEventListener('load',()=>setTimeout(sync,500));
})();
try{const GM=(0,eval)('MODS');if(Array.isArray(GM)&&!GM.some(m=>m[0]==='pe'))GM.push(['pe','🤝','إشراك المرضى']);const OD=(0,eval)('OFFICER_DEFAULT');if(Array.isArray(OD)&&!OD.includes('pe'))OD.push('pe')}catch(e){}
})();

})();
;(function(){
if(window.__OFFV)return;window.__OFFV=1;
const isOff=()=>typeof me!=='undefined'&&me&&me.role==='patient_safety_officer';
const FILT=new Set(['kp_m','kp_m2','kp_f','cs_m','cs_m2','cs_f','trn_m','trn_f','inc_f','pl_f','pl_q','pl_l','gq','gms','rp_fac','rp_y','rp_q','avs','cbx_i','kfu_m','cs_file','m_obst','m_notes']);
const st=document.createElement('style');st.textContent='.psm-bad{border:2px solid #c0392b!important;background:#fff5f5!important}.psm-msg{color:#c0392b;font-size:12px;margin-top:3px;font-weight:700}.psm-ban{background:#fdecea;color:#c0392b;border:1px solid #c0392b;border-radius:8px;padding:8px 10px;margin:8px 0;font-weight:700;text-align:center}';document.head.appendChild(st);
const vis=e=>e.offsetParent!==null||e.getClientRects().length>0;
const optional=e=>{const w=e.closest('.f');const l=w&&w.querySelector('label');const t=((l&&l.textContent)||'')+' '+(e.placeholder||'');return /ملاحظ|اختياري/.test(t)||/بحث/.test(e.placeholder||'')||e.type==='search'};
function kfExisting(){return (document.body.innerText.match(/✔ ملف مرفوع/g)||[]).length}
function fields(scope){
 return [...scope.querySelectorAll('input:not([type=hidden]):not([type=button]):not([type=checkbox]):not([type=submit]),select,textarea')].filter(e=>vis(e)&&!e.disabled&&!e.readOnly&&!FILT.has(e.id)&&!optional(e)&&!e.closest('.psm-skip'));
}
const missing=e=>{if(e.type==='file'){if((e.id==='kp_f1'||e.id==='kp_f2')&&kfExisting()>=2)return false;return !(e.files&&e.files.length)}return String(e.value).trim()===''};
const evid=e=>e.tagName!=='SELECT'&&!/^(date|month|time|datetime-local)$/.test(e.type)&&!['s_rd','s_rp'].includes(e.id)&&(e.type==='file'?(e.files&&e.files.length):String(e.value).trim()!=='');
function clear(scope){scope.querySelectorAll('.psm-bad').forEach(x=>x.classList.remove('psm-bad'));scope.querySelectorAll('.psm-msg,.psm-ban').forEach(x=>x.remove())}
function mark(scope,list,msg){
 clear(scope);
 list.forEach(e=>{e.classList.add('psm-bad');const m=document.createElement('div');m.className='psm-msg';const lb=((e.closest('.f')&&e.closest('.f').querySelector('label'))||{textContent:''}).textContent.replace(/[*:]/g,'').replace(/\(.*?\)/g,'').trim().slice(0,40);m.textContent=e.type==='file'?('لازم ترفع الملف'+(lb?' «'+lb+'»':'')):(e.tagName==='SELECT'?('لازم تختار'+(lb?' «'+lb+'»':'')):('لازم تكتب'+(lb?' «'+lb+'»':'')));(e.closest('.f')||e).insertAdjacentElement(e.closest('.f')?'beforeend':'afterend',m);
  const rm=()=>{e.classList.remove('psm-bad');m.remove();e.removeEventListener('input',rm);e.removeEventListener('change',rm)};e.addEventListener('input',rm);e.addEventListener('change',rm)});
 const b=document.createElement('div');b.className='psm-ban';b.textContent=list.length?('ناقص '+(list.length===1?'حقل واحد مطلوب':list.length===2?'حقلين مطلوبين':list.length<=10?list.length+' حقول مطلوبة':list.length+' حقل مطلوب')+' (متعلّم عليه بالأحمر). كمّله و Post-Test ثم اضغط حفظ.'):msg;
 const host=scope.id==='mb'?scope:(scope.id==='main'?scope:scope);host.insertBefore(b,host.firstChild);
 const f=list[0];if(f&&f.scrollIntoView)f.scrollIntoView({block:'center',behavior:'smooth'});
}
window.__psmDirty=new WeakSet();document.addEventListener('input',e=>{if(e.isTrusted&&e.target&&e.target.tagName)window.__psmDirty.add(e.target)},true);document.addEventListener('change',e=>{if(e.isTrusted&&e.target&&e.target.tagName)window.__psmDirty.add(e.target)},true);
const inInc=()=>/^#inc/.test(location.hash);
const modalOpen=()=>{const md=document.getElementById('md');return md&&md.style.display!=='none'&&md.style.display!==''&&vis(md)};
function plansCount(){return document.querySelectorAll('.pl_i[data-k=plan]').length}
function rowsCount(){return [...document.querySelectorAll('#main table.t tbody tr')].filter(tr=>tr.children.length>1).length}
function repTab(){const b=[...document.querySelectorAll('#main button[data-t]')].find(x=>x.classList.contains('gold'));return b?b.dataset.t:''}
function zeroRule(){
 if(!/^#rep/.test(location.hash)||modalOpen())return '';
 const t=repTab();
 if(t==='set'&&document.querySelector('#pl_add')&&plansCount()===0)return 'أضف خطة تصحيحية واحدة على الأقل قبل الخروج';
 if((t==='team'||t==='proj')&&rowsCount()===0)return t==='team'?'أضف عضو فريق واحد على الأقل قبل الخروج':'أضف مشروع تحسين واحد على الأقل قبل الخروج';
 return '';
}
const SUB=/(^|\s)(حفظ|رفع)/;
document.addEventListener('click',function(ev){
 if(!isOff()||inInc())return;
 const b=ev.target.closest&&ev.target.closest('button,a,[data-r]');if(!b||b.closest('#psm-cf'))return;
 const mb=document.getElementById('mb');
 const inM=mb&&mb.contains(b);
 const txt=(b.textContent||'').trim();
 const isClose=b.classList.contains('mclose');
 const isNav=!!b.closest('#nav,#bnav,.bnav,.tabbar')||b.id==='bk_btn'||(b.tagName==='A'&&/^#/.test(b.getAttribute('href')||''));
 let scope=null,kind='';
 if(!isClose&&!isNav&&!/^\+/.test(txt)&&!['pl_new','q_new','trn_add','pl_add'].includes(b.id)&&(SUB.test(txt)||/_(save|ok)$/.test(b.id))&&!b.classList.contains('dlb')){
  scope=inM?mb:(['kp_save','rp_save'].includes(b.id)?document.getElementById('main'):(b.closest('.card')||document.getElementById('main')));kind='save';
 }else if(isClose||isNav){scope=modalOpen()?mb:document.getElementById('main');kind='leave'}
 if(!scope)return;
 if(kind==='save'&&b.id==='pl_save'&&plansCount()===0){ev.preventDefault();ev.stopImmediatePropagation();mark(scope,[],'لازم تضيف خطة تصحيحية واحدة على الأقل قبل الحفظ');return}
 const fl=fields(scope),miss=fl.filter(missing);
 if(kind==='save'){
  if(miss.length){ev.preventDefault();ev.stopImmediatePropagation();mark(scope,miss,'أكمل الحقول المطلوبة (باللون الأحمر) قبل الحفظ')}else clear(scope);
 }else{
  if(window.__offAllow){window.__offAllow=false;return}
  const filled=fl.some(e=>window.__psmDirty.has(e)&&evid(e));
  const z='';
  if((filled&&miss.length)||z){ev.preventDefault();ev.stopImmediatePropagation();
   const old0=document.getElementById('psm-cf');if(old0)old0.remove();
   const bd=document.createElement('div');bd.id='psm-cf';bd.style.cssText='position:fixed;inset:0;background:rgba(10,20,50,.55);z-index:100000;display:flex;align-items:center;justify-content:center;padding:16px';
   bd.innerHTML='<div style="background:#fff;border-radius:14px;max-width:360px;width:100%;padding:20px;text-align:center;font-family:Cairo,Tahoma,sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.3)"><div style="font-size:34px">⚠️</div><div style="font-weight:800;font-size:17px;color:#0f3270;margin:6px 0">البيانات ما اتحفظتش، متأكد؟</div>'+((!filled||!miss.length)&&z?'<div style="color:#c0392b;font-size:13px;margin-bottom:6px">'+z+'</div>':'')+'<div style="display:flex;gap:10px;margin-top:14px"><button type="button" id="psm-cf-ok" style="flex:1;padding:11px;border-radius:10px;border:0;background:#c0392b;color:#fff;font-weight:700;font-family:inherit;font-size:15px">متأكد، اخرج</button><button type="button" id="psm-cf-no" style="flex:1;padding:11px;border-radius:10px;border:1px solid #0f3270;background:#fff;color:#0f3270;font-weight:700;font-family:inherit;font-size:15px">إلغاء</button></div></div>';
   document.body.appendChild(bd);
   const kd0=e=>{if(e.key==='Escape')cl0()};const cl0=()=>{bd.remove();document.removeEventListener('keydown',kd0,true);window.removeEventListener('hashchange',cl0)};document.addEventListener('keydown',kd0,true);window.addEventListener('hashchange',cl0);
   bd.addEventListener('click',e=>{if(e.target===bd)cl0()});
   bd.querySelector('#psm-cf-no').onclick=cl0;
   bd.querySelector('#psm-cf-ok').onclick=()=>{cl0();window.__offAllow=true;b.click();window.__offAllow=false};
  }
 }
},true);
})();

/* ---- strong warning before any delete / overwrite ---- */
(function(){
 if(window.__psmWarn)return;window.__psmWarn=true;
 const DEL_TXT=/(^|\s|[^\u0600-\u06FF])(حذف|إزالة|مسح|أرشفة|تصفير)/;
 const SKIP=/(إغلاق|إلغاء|رجوع|مسح (البحث|الفلتر|الفلاتر|التصفية|الاختيار))/;
 const DEL_IDS=['sp_del','f_lx','t_reset'];
 const SAVE_IDS=['s_ok','cs_save','kp_save','rp_save','pl_save','pe_ok','sat_ok','fs','us','urn','rf_up'];
 const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 window.__psmEditCtx=false;
 function label(b){
  let t='';
  const tr=b.closest('tr');
  if(tr){t=[...tr.children].slice(0,3).map(c=>c.innerText.replace(/\s+/g,' ').trim()).filter(Boolean).join(' - ')}
  if(!t){const c=b.closest('.card,.mbody,.modal');const h=c&&c.querySelector('h1,h2,h3,b,.ttl');if(h)t=h.innerText.replace(/\s+/g,' ').trim()}
  if(!t){let p=b.parentElement;for(let i=0;i<5&&p&&!t;i++,p=p.parentElement){const h=p.querySelector('.fname,.name,.ttl,.title,h4,h3,h2,strong');if(h&&!h.contains(b)&&h.innerText.trim())t=h.innerText.replace(/\s+/g,' ').trim()}}
  if(!t)t=(b.dataset&&(b.dataset.dc||b.dataset.dn))||b.innerText.replace(/\s+/g,' ').trim();
  return t.slice(0,110);
 }
 function kindOf(b){
  const txt=(b.innerText||'').replace(/\s+/g,' ').trim(),oc=b.getAttribute('onclick')||'';
  if(b.closest('#psm-w,#psm-cf,#qr_ov'))return null;
  if(SKIP.test(txt)&&!DEL_TXT.test(txt))return null;
  if(b.hasAttribute('data-qd'))return null;
   if(DEL_IDS.includes(b.id)||b.hasAttribute('data-del')||b.hasAttribute('data-x')||b.classList.contains('pl_del')||/masterRemove|masterDelete|deleteRow|delRow/.test(oc)||DEL_TXT.test(txt)||/🗑/.test(txt))return 'del';
  if(b.hasAttribute('data-fs')||SAVE_IDS.includes(b.id)||(b.id==='rc_ok'&&window.__psmEditCtx))return 'edit';
  return null;
 }
 document.addEventListener('click',function(ev){
  const b=ev.target.closest&&ev.target.closest('button,a.btn,[onclick]');
  if(!b)return;
  if(b.tagName!=='BUTTON'&&!(b.tagName==='A'&&b.classList.contains('btn'))&&(b.innerText||'').length>40)return;
  if(b.hasAttribute('data-e')){window.__psmEditCtx=true;return}
  if(b.classList.contains('mclose')||(b.getAttribute('onclick')||'').indexOf('closeModal')>=0){window.__psmEditCtx=false;return}
  if(window.__psmOK)return;
  const k=kindOf(b);if(!k)return;
  ev.preventDefault();ev.stopImmediatePropagation();
  const old1=document.getElementById('psm-w');if(old1)old1.remove();
  let what;try{what=label(b)}catch(e){what=''}const del=k==='del';
  const bd=document.createElement('div');bd.id='psm-w';
  bd.style.cssText='position:fixed;inset:0;background:rgba(20,10,10,.65);z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:16px;direction:rtl';
  bd.innerHTML='<div role="alertdialog" aria-modal="true" style="background:#fff;border-radius:16px;max-width:400px;width:100%;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.4);font-family:inherit">'
   +'<div style="background:#c0392b;color:#fff;padding:14px 18px;font-weight:800;font-size:17px">⚠ تحذير: '+(del?'حذف / إزالة':'تعديل وتغيير بيانات')+'</div>'
   +'<div style="padding:18px;line-height:1.9;font-size:15px;color:#222"><div style="text-align:center;margin-bottom:6px"><img src="ico-oh.png?v=20261206ao" alt="" style="width:96px;height:96px;object-fit:contain"></div>'+(del?'أنت على وشك <b style="color:#c0392b">حذف</b> ':'أنت على وشك <b style="color:#c0392b">تعديل واستبدال</b> بيانات ')+'<b>«'+esc(what)+'»</b>.<br>'+(del?'قد لا يمكن التراجع عن هذا الإجراء.':'البيانات الحالية سيتم استبدالها بما تم إدخاله.')+'<br>هل أنت متأكد؟</div>'
   +'<div style="display:flex;gap:10px;padding:0 18px 18px"><button type="button" id="psm-w-ok" style="flex:1;padding:12px;border-radius:10px;border:0;background:#c0392b;color:#fff;font-weight:800;font-family:inherit;font-size:15px">'+(del?'نعم، احذف':'نعم، استبدل')+'</button><button type="button" id="psm-w-no" style="flex:1;padding:12px;border-radius:10px;border:1px solid #0f3270;background:#fff;color:#0f3270;font-weight:800;font-family:inherit;font-size:15px">إلغاء</button></div></div>';
  if(b.id==='t_reset'){const ch=bd.firstChild.children;ch[0].textContent='⚠ تأكيد: تصفير التدوير';ch[1].innerHTML='سيتم تصفير التدوير لهذا القسم وهذه الفئة، فيبدأ السحب القادم من بنك الأسئلة كاملًا.<br>يُمسح فقط سجل الأسئلة المسحوبة سابقًا، ولا تُحذف أي أسئلة ولا اختبارات منشورة.<br>هل تريد المتابعة؟';bd.querySelector('#psm-w-ok').textContent='نعم، صفّر التدوير'}
  document.body.appendChild(bd);
  bd.addEventListener('click',e=>{if(e.target===bd)close()});
  const close=()=>{bd.remove();document.removeEventListener('keydown',kd,true)};
  const kd=e=>{if(e.key==='Escape')close()};document.addEventListener('keydown',kd,true);
  bd.querySelector('#psm-w-no').onclick=close;bd.querySelector('#psm-w-no').focus();
  bd.querySelector('#psm-w-ok').onclick=()=>{close();window.__psmOK=true;const oc=window.confirm;window.confirm=()=>true;try{b.click()}finally{window.confirm=oc;window.__psmOK=false;if(k==='edit'&&b.id==='rc_ok')window.__psmEditCtx=false}};
 },true);
})();

;(function(){
 if(window.__psmAlert)return;window.__psmAlert=true;
 const MAP=[['اسمح بالنوافذ','المتصفح منع فتح نافذة جديدة. اسمح بالنوافذ المنبثقة للموقع وجرّب تاني.'],['تعذر فتح الملف','الملف ما اتفتحش. جرّب تاني، ولو المشكلة مستمرة بلّغ المسؤول.'],['غير مسموح لك بفتح','مش مسموح لك تفتح الملف ده.'],['تعذر التحميل (','التحميل ما تمش. جرّب تاني بعد شوية.'],['تعذر التحميل','التحميل ما تمش. اتأكد من النت وجرّب تاني.'],['تعذر التنفيذ','العملية ما تمتش. جرّب تاني، ولو المشكلة مستمرة بلّغ المسؤول.'],['تعذر الحفظ','البيانات ما اتحفظتش. اتأكد من النت وجرّب تاني.'],['تعذر التغيير','التغيير ما اتحفظش. جرّب تاني.'],['تعذر رفع اللوجو','اللوجو ما اترفعش. اتأكد إنه PNG أو JPG أو WEBP وأقل من 1 ميجا.'],['تعذر تصدير','ملف التصدير ما اتعملش. حدّث الصفحة وجرّب تاني.'],['تعذر تحميل مكتبة التصدير','مكتبة التصدير ما اتحمّلتش. حدّث الصفحة وجرّب تاني.'],['تعذر قراءة','مقدرناش نقرأ البيانات المرتبطة. جرّب تاني.'],['سجل الدخول من جديد','الجلسة خلصت. سجّل دخول من جديد.'],['اختر الشهر','اختار الشهر الأول.'],['تعذر إنشاء رمز QR','رمز QR ما اتعملش. جرّب تاني.']];
 const fix=m=>{m=String(m==null?'':m);for(const [k,v] of MAP){if(m.indexOf(k)===0)return v}return m};
 window.alert=function(msg){
  try{
   const t=fix(msg);const bad=/ما ات|مش مسموح|الجلسة خلصت|لازم|منع/.test(t);
   const old=document.getElementById('psm-al');if(old)old.remove();
   const bd=document.createElement('div');bd.id='psm-al';bd.style.cssText='position:fixed;inset:0;background:rgba(10,20,50,.55);z-index:2147482000;display:flex;align-items:center;justify-content:center;padding:16px;direction:rtl';
   const box=document.createElement('div');box.setAttribute('role','alertdialog');box.style.cssText='background:#fff;border-radius:14px;max-width:380px;width:100%;overflow:hidden;box-shadow:0 10px 40px rgba(0,0,0,.35);font-family:Cairo,Tahoma,sans-serif';
   const hd=document.createElement('div');hd.style.cssText='padding:12px 16px;color:#fff;font-weight:800;background:'+(bad?'#c0392b':'#0f3270');hd.textContent=bad?'⚠ تنبيه':'ℹ️ معلومة';
   const bodyd=document.createElement('div');bodyd.style.cssText='padding:16px;line-height:1.9;font-size:15px;color:#222;white-space:pre-line';bodyd.textContent=t;
   const ft=document.createElement('div');ft.style.cssText='padding:0 16px 16px';
   const ok=document.createElement('button');ok.type='button';ok.textContent='حسناً';ok.style.cssText='width:100%;padding:12px;border-radius:10px;border:0;background:#0f3270;color:#fff;font-weight:800;font-family:inherit;font-size:15px';
   ft.appendChild(ok);box.append(hd,bodyd,ft);bd.appendChild(box);document.body.appendChild(bd);
   const kd=e=>{if(e.key==='Escape'||e.key==='Enter')cl()};const cl=()=>{bd.remove();document.removeEventListener('keydown',kd,true);window.removeEventListener('hashchange',cl)};
   document.addEventListener('keydown',kd,true);window.addEventListener('hashchange',cl);
   bd.addEventListener('click',e=>{if(e.target===bd)cl()});ok.onclick=cl;ok.focus();
   setTimeout(()=>{if(document.getElementById('psm-al')===bd)cl()},60000);
  }catch(e){}
 };
})();

/* ---- per-lecture attendance panel (check-in links, list, CSV, window settings) ---- */
(function(){
 if(window.__trnAttHooked)return;window.__trnAttHooked=1;
 var NL='\n';
 function esc2(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
 function baseUrl(){return location.origin+location.pathname.replace(/[^\/]*$/,'')}
 function linkFor(id){return baseUrl()+'attendance.html?t='+id}
 function canSet(){try{return (typeof isSuper==='function'&&isSuper())||(me&&/master|super/i.test(String(me.role||'')))}catch(e){return false}}
 function fmtDT(iso){try{return new Date(iso).toLocaleString('ar-EG-u-nu-latn',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}catch(e){return iso}}
 function flash(b,t){var o=b.textContent;b.textContent=t;setTimeout(function(){b.textContent=o},1400)}
 async function copyText(t){
  try{await navigator.clipboard.writeText(t);return true}catch(e){}
  try{var a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();var ok=document.execCommand('copy');a.remove();return ok}catch(e){return false}
 }
 function csv(rows,topic){
  var head=['الاسم','الوظيفة','المنشأة','وقت التسجيل'];
  var body=rows.map(function(r){return [r.person_name,r.job_title||'',r.facility||'',fmtTS(r.checked_in_at)]});
  var all=[head].concat(body);
  var txt=all.map(function(r){return r.map(function(c){return '"'+String(c).replace(/"/g,'""')+'"'}).join(',')}).join('\r\n');
  var b=new Blob(['\ufeff'+txt],{type:'text/csv;charset=utf-8'});
  var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='حضور - '+(topic||'محاضرة')+'.csv';a.click();
 }
 async function loadRows(id){
  var r=await sb.from('training_attendance').select('person_name,person_code,facility,job_title,checked_in_at,ip,device_id').eq('training_id',id).order('checked_in_at');
  return (r.data||[]);
 }
 function fmtTS(iso){try{var d=new Date(iso);var p=function(n){return (n<10?'0':'')+n};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes())}catch(e){return iso||''}}
 function arN(n){try{return Number(n).toLocaleString('ar-EG-u-nu-latn')}catch(e){return String(n)}}
 function arDay(sd){return (window.PSM_DMY&&PSM_DMY.dispFull)?PSM_DMY.dispFull(sd):String(sd||'')}
 function arTime(tm){try{var p=String(tm).split(':');var h=+p[0],m=+p[1];var h12=h%12;if(h12===0)h12=12;return arN(h12)+':'+arN((m<10?'0':'')+m)+' '+(h<12?'صباحاً':'مساءً')}catch(e){return tm}}
 function attFlags(rows){
  var byIp={},byDev={},flag={},byName={};
  (rows||[]).forEach(function(r){
   var nm=String(r.person_name||'').trim();
   var k=nm+'|'+String(r.checked_in_at||'');
   byName[k]=nm;
   var ip=String(r.ip||'').trim(); if(ip){(byIp[ip]=byIp[ip]||[]).push(k)}
   var dv=String(r.device_id||'').trim(); if(dv){(byDev[dv]=byDev[dv]||[]).push({k:k,n:nm})}
  });
  Object.keys(byIp).forEach(function(ip){
   var n={};byIp[ip].forEach(function(k){n[byName[k]]=1});
   if(Object.keys(n).length>=4){byIp[ip].forEach(function(k){if(!flag[k])flag[k]='ip'})}
  });
  Object.keys(byDev).forEach(function(dv){
   var n={};byDev[dv].forEach(function(o){n[o.n]=1});
   if(Object.keys(n).length>=2){byDev[dv].forEach(function(o){if(!flag[o.k])flag[o.k]='device'})}
  });
  return {flag:flag,count:Object.keys(flag).length};
 }
 function attIpFlag(rows){return attFlags(rows).flag}
 function attIpGroups(rows){var c=attFlags(rows).count;return c?[{n:c}]:[]}
 var __attLogos=null;
 async function attLogos(){
  if(__attLogos)return __attLogos;
  var b2u=function(b){if(!b||!b.length)return '';var s='';for(var i=0;i<b.length;i+=8192){s+=String.fromCharCode.apply(null,b.subarray(i,Math.min(b.length,i+8192)))}try{return 'data:image/jpeg;base64,'+btoa(s)}catch(e){return ''}};
  var o={l1:'',l2:''};
  try{var PX=window.PSM_XLSX;if(PX&&PX.tbx){var tb=await PX.tbx('t','كشف حضور','all');o.l1=b2u(tb.logo);o.l2=b2u(tb.logo2)}}catch(e){}
  __attLogos=o;return o;
 }
 function attPagesHtml(rows,det,pageNo,pages,logos){
  var ipf=attIpFlag(rows),ipg=attIpGroups(rows);
  var base=baseUrl();
  var topic=esc2(det.topic||'محاضرة');
  var sd=String(det.session_date||'').slice(0,10), tm=det.session_time||'', trainer=(det.trainer||'').trim();
  var head='<div class="attp-hd"><img class="attp-lg" src="'+((logos&&logos.l1)||(base+'logo.webp'))+'" alt=""><div class="attp-ht">محافظة مطروح<br>مديرية الشئون الصحية<br>إدارة سلامة المرضى</div><img class="attp-lg" src="'+((logos&&logos.l2)||'')+'" alt=""></div>';
  var top='';
  if(pageNo===1){
   var f=rows.length?fmtDT(rows[0].checked_in_at):'—', l=rows.length?fmtDT(rows[rows.length-1].checked_in_at):'—';
   top='<div class="attp-ttl">كشف حضور محاضرة تدريبية</div><div class="attp-sub">تسجيل إلكتروني عبر رابط الحضور</div>'+
    '<table class="attp-meta">'+
     '<tr><th>موضوع المحاضرة</th><td>'+topic+'</td></tr>'+
     '<tr><th>اليوم والتاريخ</th><td>'+(sd?esc2(arDay(sd)):'—')+'</td></tr>'+
     '<tr><th>الوقت</th><td>'+(tm?esc2(arTime(tm)):'—')+'</td></tr>'+
     (trainer?'<tr><th>المحاضر</th><td>'+esc2(trainer)+'</td></tr>':'')+
    '</table>'+
    '<div class="attp-stats">'+
     '<div class="attp-chip"><b>'+arN(rows.length)+'</b><span>عدد الحاضرين</span></div>'+
     '<div class="attp-chip"><b>'+esc2(f)+'</b><span>أول تسجيل</span></div>'+
     '<div class="attp-chip"><b>'+esc2(l)+'</b><span>آخر تسجيل</span></div>'+(ipg.length?'<div class="attp-chip attp-chip-warn"><b>'+arN(ipg[0].n)+'</b><span>عدد التنبيهات</span></div>':'')+
    '</div>';
  }else{
   top='<div class="attp-ttl2">كشف حضور محاضرة تدريبية — '+topic+' (تابع)</div>';
  }
  var start=pageNo===1?0:12+(pageNo-2)*20;
  var pageRows=rows.slice(start, pageNo===1?12:start+20);
  var trs=pageRows.map(function(r,i){
   var idx=start+i+1;
   return '<tr><td class="c">'+arN(idx)+'</td><td>'+esc2(r.person_name||'')+(ipf[String(r.person_name||'').trim()+'|'+String(r.checked_in_at||'')]?' <span class="attp-wn">⚠</span>':'')+'</td><td>'+esc2(r.job_title||'—')+'</td><td>'+esc2(r.facility||'—')+'</td><td class="c">'+esc2(fmtDT(r.checked_in_at))+'</td></tr>';
  }).join('');
  if(!trs)trs='<tr><td colspan="5" class="c">لم يسجّل أحد الحضور بعد.</td></tr>';
  var body='<table class="attp-tbl"><thead><tr><th class="c" style="width:34px">م</th><th>الاسم</th><th style="width:140px">الوظيفة</th><th style="width:190px">المنشأة</th><th style="width:150px">وقت التسجيل</th></tr></thead><tbody>'+trs+'</tbody></table>';
  var ft='<div class="attp-sg"><div><b>مسؤول التدريب</b><div class="attp-ln">التوقيع: ....................</div></div><div><b>مدير إدارة سلامة المرضى</b><div class="attp-ln">التوقيع: ....................</div></div></div>'+
   '<div class="attp-ft"><span>صفحة '+arN(pageNo)+' من '+arN(pages)+'</span><span>تم التوليد: '+esc2(fmtDT(new Date().toISOString()))+'</span></div>';
  return head+top+body+'<div class="attp-grow"></div>'+ft;
 }
 var ATTP_CSS='.attp-pg{width:794px;height:1123px;background:#fff;color:#12233d;font-family:Tahoma,Arial,sans-serif;padding:26px 28px 16px;box-sizing:border-box;display:flex;flex-direction:column;direction:rtl;overflow:hidden}'+
  '.attp-hd{display:flex;align-items:center;justify-content:space-between;border-bottom:4px double #d9a521;padding-bottom:8px}'+
  '.attp-lg{height:74px;width:96px;object-fit:contain}'+
  '.attp-ht{text-align:center;font-weight:700;font-size:15px;line-height:1.75;color:#0f3270}'+
  '.attp-ttl{text-align:center;font-size:24px;font-weight:800;color:#0f3270;margin:16px 0 2px}'+
  '.attp-ttl2{text-align:center;font-size:17px;font-weight:800;color:#0f3270;margin:10px 0 4px}'+
  '.attp-sub{text-align:center;font-size:12.5px;color:#6b7a99;margin-bottom:12px}'+
  '.attp-meta{width:100%;border-collapse:collapse;margin:0 0 12px;font-size:13.5px}'+
  '.attp-meta th{width:132px;background:#0f3270;color:#fff;padding:8px 10px;text-align:right;font-weight:700;border:1px solid #0f3270}'+
  '.attp-meta td{padding:8px 10px;border:1px solid #dbe4f3;background:#f7fafe;font-weight:700}'+
  '.attp-stats{display:flex;gap:10px;margin:0 0 14px}'+
  '.attp-chip{flex:1;border:1px solid #dbe4f3;border-radius:10px;padding:8px 6px;text-align:center;background:#fbfdff}'+
  '.attp-chip b{display:block;font-size:18px;color:#0f3270}'+
  '.attp-chip span{font-size:11.5px;color:#6b7a99}'+
  '.attp-chip-warn{border-color:#f0c2c2;background:#fff5f5}'+
  '.attp-chip-warn b{color:#b42318}'+
  '.attp-wn{color:#b42318;font-weight:700;font-size:12px}'+
  '.attp-grow{flex:1}'+
  '.attp-tbl{width:100%;border-collapse:collapse;font-size:13px}'+
  '.attp-tbl th{background:#0f3270;color:#fff;padding:8px 6px;font-size:12.5px;border:1px solid #0f3270}'+
  '.attp-tbl td{padding:7px 6px;border-bottom:1px solid #e3ebf7;border-inline:1px solid #eef3fb}'+
  '.attp-tbl tbody tr:nth-child(even) td{background:#f6f9fe}'+
  '.attp-tbl td.c,.attp-tbl th.c{text-align:center}.attp-tbl td.c{white-space:nowrap}'+
  '.attp-sg{display:flex;justify-content:space-between;gap:40px;margin-top:22px;font-size:13px}'+
  '.attp-sg>div{flex:1;text-align:center}'+
  '.attp-ln{color:#6b7a99;margin-top:6px;font-size:12px}'+
  '.attp-ft{display:flex;justify-content:space-between;margin-top:14px;padding-top:8px;border-top:1px solid #e3ebf7;font-size:11.5px;color:#6b7a99}';
 async function attPdfReport(rows,det){
  var host=null;
  try{
   if(typeof loadPdfLibs!=='function')throw new Error('pdf libs');
   await loadPdfLibs();
   var lg=await attLogos();
   var topic=det.topic||'محاضرة';
   var per1=12,perN=20;
   var pages=1+Math.max(0,Math.ceil((rows.length-per1)/perN));
   host=document.createElement('div');host.style.cssText='position:fixed;left:-12000px;top:0;z-index:-1';
   var st=document.createElement('style');st.textContent=ATTP_CSS;host.appendChild(st);
   for(var k=1;k<=pages;k++){var dv=document.createElement('div');dv.className='attp-pg';dv.innerHTML=attPagesHtml(rows,det,k,pages,lg);host.appendChild(dv)}
   document.body.appendChild(host);
   var doc=new window.jspdf.jsPDF({unit:'mm',format:'a4',orientation:'portrait'});
   var els=host.querySelectorAll('.attp-pg');
   for(var j=0;j<els.length;j++){
    var canvas=await window.html2canvas(els[j],{scale:2,useCORS:true,backgroundColor:'#ffffff',logging:false});
    if(j)doc.addPage();
    doc.addImage(canvas.toDataURL('image/jpeg',0.93),'JPEG',0,0,210,297);
   }
   doc.save('حضور - '+topic+'.pdf');
  }finally{if(host)host.remove()}
 }
 async function attXlsxReport(rows,det){
  var PX=window.PSM_XLSX;
  if(!PX||!PX.XB||!PX.dlXlsx)throw new Error('xlsx');
  var topic=det.topic||'محاضرة';
  var tb=await PX.tbx('t','كشف حضور - '+topic,'all');
  tb.signers=['مسؤول التدريب','مدير إدارة سلامة المرضى'];
  PX.dlXlsx(PX.XB.buildSheets({titleLines:tb.titleLines,signers:tb.signers,logo:tb.logo,logo2:tb.logo2,hdr:tb.hdr,logoExt:tb.logoExt,colW:16,sheets:[
   {sheetName:'الحضور',title:'كشف حضور محاضرة تدريبية - '+topic,header:['م','الاسم','الوظيفة','المنشأة','وقت التسجيل','تنبيه'],rows:(function(){var fl=attFlags(rows).flag;return rows.map(function(r,i){var w=fl[String(r.person_name||'').trim()+'|'+String(r.checked_in_at||'')];return [i+1,r.person_name||'',r.job_title||'—',r.facility||'—',fmtTS(r.checked_in_at),w?'⚠ تنبيه':'']})})(),col1W:6,colW:22}
  ]}),'حضور - '+topic+'.xlsx');
 }
 async function drawList(id,host){
  host.innerHTML='<div style="font-size:12px;color:#6b7a99;padding:6px 0">جارٍ التحميل…</div>';
  var rows=await loadRows(id);
  var _fl=attFlags(rows).flag,_fn=attFlags(rows).count;
  var tr=await sb.from('trainings').select('details').eq('id',id).limit(1);
  var det=(tr.data&&tr.data[0]&&tr.data[0].details)||{};
  var ob=det.checkin_open_min||'', ca=det.checkin_close_min||'';
  host.innerHTML='<div style="margin-top:8px;border-top:1px solid #edf2fb;padding-top:8px">'+
   '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:6px">'+
    '<b style="font-size:13px;color:#0f3270">عدد الحاضرين: '+rows.length+'</b>'+(_fn?'<b style="font-size:13px;color:#b42318">⚠ عدد التنبيهات: '+_fn+'</b>':'')+
    '<button class="btn sm" data-pdf="'+id+'">🖨 كشف الحضور PDF</button>'+
    '<button class="btn sm ghost" data-xlsx="'+id+'">⬇ Excel منسق</button>'+
    '<button class="btn sm ghost" data-csv="'+id+'">⬇ CSV</button>'+
    (canSet()?'<span style="font-size:12px;color:#6b7a99;margin-inline-start:auto">استثناء لهذه المحاضرة: يفتح قبل <input type="number" min="0" max="240" class="trnatt_ob" data-id="'+id+'" value="'+esc2(ob)+'" placeholder="افتراضي" style="width:64px"> دقيقة ويغلق بعد <input type="number" min="0" max="240" class="trnatt_ca" data-id="'+id+'" value="'+esc2(ca)+'" placeholder="افتراضي" style="width:64px"> دقيقة <button class="btn sm ghost" data-ovr="'+id+'">حفظ</button></span>':'')+
   '</div>'+
   (rows.length?'<div style="overflow:auto"><table style="width:100%;border-collapse:collapse;font-size:13px"><tr><th style="padding:6px;background:#0f3270;color:#fff">#</th><th style="padding:6px;background:#0f3270;color:#fff">الاسم</th><th style="padding:6px;background:#0f3270;color:#fff">الوظيفة</th><th style="padding:6px;background:#0f3270;color:#fff">المنشأة</th><th style="padding:6px;background:#0f3270;color:#fff">وقت التسجيل</th></tr>'+
     rows.map(function(r,i){return '<tr><td style="padding:6px;border-bottom:1px solid #edf2fb;text-align:center">'+(i+1)+'</td><td style="padding:6px;border-bottom:1px solid #edf2fb">'+esc2(r.person_name)+(_fl[String(r.person_name||'').trim()+'|'+String(r.checked_in_at||'')]?' <span style="color:#b42318;font-weight:700" title="اسم مشترك في الجهاز أو الشبكة مع اسم آخر — تنبيه للمراجعة">⚠</span>':'')+'</td><td style="padding:6px;border-bottom:1px solid #edf2fb">'+esc2(r.job_title||'—')+'</td><td style="padding:6px;border-bottom:1px solid #edf2fb">'+esc2(r.facility||'—')+'</td><td style="padding:6px;border-bottom:1px solid #edf2fb;text-align:center;white-space:nowrap">'+fmtDT(r.checked_in_at)+'</td></tr>'}).join('')+
    '</table></div>':'<div style="font-size:13px;color:#6b7a99">لم يسجّل أحد الحضور بعد.</div>')+
   '</div>';
  var cb=host.querySelector('[data-csv]');
  if(cb)cb.onclick=function(){csv(rows,det.topic||'')};
  var pbtn=host.querySelector('[data-pdf]');
  if(pbtn)pbtn.onclick=async function(){var t0=pbtn.textContent;pbtn.disabled=true;pbtn.textContent='جارٍ التوليد…';try{await attPdfReport(rows,det)}catch(e){alert('تعذر توليد ملف PDF: '+(e&&e.message?e.message:e))}finally{pbtn.disabled=false;pbtn.textContent=t0}};
  var xbtn=host.querySelector('[data-xlsx]');
  if(xbtn)xbtn.onclick=async function(){var t0=xbtn.textContent;xbtn.disabled=true;xbtn.textContent='جارٍ التوليد…';try{await attXlsxReport(rows,det)}catch(e){alert('تعذر تصدير ملف Excel: '+(e&&e.message?e.message:e))}finally{xbtn.disabled=false;xbtn.textContent=t0}};
  var ob2=host.querySelector('[data-ovr]');
  if(ob2)ob2.onclick=async function(){
   var o=host.querySelector('.trnatt_ob').value, c=host.querySelector('.trnatt_ca').value;
   var d2=Object.assign({},det);
   if(o!=='')d2.checkin_open_min=+o; else delete d2.checkin_open_min;
   if(c!=='')d2.checkin_close_min=+c; else delete d2.checkin_close_min;
   var up=await sb.from('trainings').update({details:d2,updated_at:new Date().toISOString()}).eq('id',id);
   flash(ob2,up.error?'تعذر الحفظ':'تم ✓');
  };
 }
 async function panel(){
  var host=document.getElementById('main');if(!host||document.getElementById('trnatt_card'))return;
  var fac=(me&&me.facility_id)||'';
  var q=sb.from('trainings').select('id,title,details,facility_id').order('created_at',{ascending:false}).limit(300);
  if(fac)q=q.eq('facility_id',fac);
  var res=await q;if(res.error)return;
  var rows=(res.data||[]).filter(function(r){return (r.details||{}).kind==='session'});
  var sres=await sb.from('attendance_settings').select('*').eq('id',1).limit(1);
  var S=(sres.data&&sres.data[0])||{open_before_min:15,close_after_min:30};
  var card=document.createElement('div');card.className='card';card.id='trnatt_card';card.style.margin='0 0 12px';
  card.innerHTML='<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">'+
    '<b style="color:#0f3270;font-size:15px">🎟️ حضور المحاضرات</b>'+
    '<span style="color:#6b7a99;font-size:12px">رابط لكل محاضرة · يفتح التسجيل قبلها '+esc2(S.open_before_min)+' دقيقة ويغلق بعدها '+esc2(S.close_after_min)+' دقيقة</span>'+
    (canSet()?'<button class="btn sm ghost" id="trnatt_cfg" style="margin-inline-start:auto">⚙ ضبط المدة</button>':'')+
   '</div><div id="trnatt_list" style="margin-top:8px"></div>';
  host.insertBefore(card,host.firstChild);
  var list=card.querySelector('#trnatt_list');
  if(!rows.length){list.innerHTML='<div style="font-size:13px;color:#6b7a99">لا توجد جلسات تدريب مسجّلة بعد. أضف جلسة من زر «+ جديد».</div>';return}
  list.innerHTML=rows.slice(0,60).map(function(r){
   var d=r.details||{};var dt=String(d.session_date||'').slice(0,10);var tm=d.session_time||'';
   return '<div style="border:1px solid #dfe8f7;border-radius:10px;padding:8px 10px;margin:6px 0">'+
    '<input class="trnatt_tp" data-id="'+r.id+'" value="'+esc2(d.topic||r.title)+'" placeholder="موضوع المحاضرة" style="width:100%;padding:8px 10px;border:1px solid #cdd8e8;border-radius:9px;font:inherit;font-size:14px;margin-bottom:6px;background:#fbfdff">'+
    '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:space-between">'+
     '<div style="min-width:150px"><b>'+esc2(d.topic||r.title)+'</b><div style="font-size:12px;color:#6b7a99">'+(dt?PSM_DMY.ar(dt):'بدون تاريخ')+(tm?' · '+esc2(tm):' · الوقت غير محدد')+'</div></div>'+
     '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">'+
      PSM_DMY.cell({cls:'trnatt_d',attr:' data-id="'+r.id+'"',value:dt,sm:true})+
      '<input type="time" class="trnatt_t" data-id="'+r.id+'" value="'+esc2(tm)+'" style="width:118px" title="وقت المحاضرة">'+
      '<button class="btn sm ghost" data-save="'+r.id+'">حفظ الموضوع والتاريخ والوقت</button>'+
      '<button class="btn sm" data-copy="'+r.id+'">نسخ رابط الحضور</button>'+
      '<button class="btn sm ghost" data-list="'+r.id+'">الحضور</button>'+
     '</div></div><div id="trnrows_'+r.id+'"></div></div>';
  }).join('');
  list.querySelectorAll('[data-save]').forEach(function(b){b.onclick=async function(){
   var id=b.dataset.save;var inp2=list.querySelector('.trnatt_t[data-id="'+id+'"]');
   var tr=await sb.from('trainings').select('details').eq('id',id).limit(1);
   var det=(tr.data&&tr.data[0]&&tr.data[0].details)||{};
   var d2=Object.assign({},det);var v=(inp2.value||'').trim();
   var inpD=list.querySelector('.trnatt_d[data-id="'+id+'"]'),inpT=list.querySelector('.trnatt_tp[data-id="'+id+'"]');
   var dv=inpD?(inpD.value||'').trim():'',tp=inpT?(inpT.value||'').trim():'';
   if(v)d2.session_time=v;else delete d2.session_time;
   if(dv)d2.session_date=dv;else delete d2.session_date;
   if(tp)d2.topic=tp;
   var upd={details:d2,updated_at:new Date().toISOString()};
   if(tp)upd.title=tp;
   var up=await sb.from('trainings').update(upd).eq('id',id);
   flash(b,up.error?'تعذر الحفظ':'تم ✓');
   if(!up.error)PAGES.trn();
  }});
  list.querySelectorAll('[data-copy]').forEach(function(b){b.onclick=async function(){
   var id=b.dataset.copy;var inp2=list.querySelector('.trnatt_t[data-id="'+id+'"]');
   var ok=await copyText(linkFor(id));
   flash(b,ok?'تم النسخ ✓':'تعذر النسخ');
   if(ok&&!(inp2.value||'').trim()){inp2.style.borderColor='#c0392b';inp2.focus();alert('الرابط انسخ، لكن يوم ووقت المحاضرة غير محددين بعد: عيّن التاريخ والوقت واضغط «حفظ الموضوع والتاريخ والوقت» حتى يقبل الرابط تسجيل الحضور.')}
  }});
  list.querySelectorAll('[data-list]').forEach(function(b){b.onclick=function(){
   var id=b.dataset.list;drawList(id,document.getElementById('trnrows_'+id));
  }});
  var cfg=card.querySelector('#trnatt_cfg');
  if(cfg)cfg.onclick=function(){
   openModal('<h3>⚙ مدة فتح تسجيل الحضور</h3>'+
    '<div style="font-size:13px;color:#6b7a99;margin-bottom:8px">تنطبق على كل المحاضرات، ويمكن استثناء محاضرة واحدة من قائمة الحضور.</div>'+
    '<div class="f"><label>يفتح قبل المحاضرة (دقيقة)</label><input id="trnatt_ob" type="number" min="0" max="240" value="'+esc2(S.open_before_min)+'"></div>'+
    '<div class="f"><label>يغلق بعد المحاضرة (دقيقة)</label><input id="trnatt_ca" type="number" min="0" max="240" value="'+esc2(S.close_after_min)+'"></div>'+
    '<div class="err" id="trnatt_err"></div><button class="btn gold" id="trnatt_ok">حفظ</button>');
   document.getElementById('trnatt_ok').onclick=async function(){
    var o=+document.getElementById('trnatt_ob').value, c=+document.getElementById('trnatt_ca').value;
    if(!(o>=0)||!(c>=0)){document.getElementById('trnatt_err').textContent='اكتب أرقامًا صحيحة';return}
    var up=await sb.from('attendance_settings').update({open_before_min:o,close_after_min:c,updated_at:new Date().toISOString()}).eq('id',1);
    if(up.error){document.getElementById('trnatt_err').textContent='تعذر الحفظ';return}
    closeModal();PAGES.trn();
   };
  };
 }
 function trnActive(){
  var h=(location.hash||'').replace('#','');
  if(h==='trn')return true;
  var m=document.getElementById('main');
  return !!(m&&(m.innerText||'').indexOf('\u0645\u0646\u0638\u0648\u0645\u0629 \u0627\u0644\u062a\u062f\u0631\u064a\u0628')>-1);
 }
 var _busy=false;
 async function tick(){
  if(_busy)return;
  if(!trnActive())return;
  if(document.getElementById('trnatt_card'))return;
  _busy=true;try{await panel()}catch(e){}_busy=false;
 }
 window.addEventListener('hashchange',function(){setTimeout(tick,300)});
 var mo=new MutationObserver(function(){if(trnActive()&&!document.getElementById('trnatt_card'))setTimeout(tick,150)});
 function arm(){var m=document.getElementById('main');if(m)mo.observe(m,{childList:true});else setTimeout(arm,500)}
 arm();
 setTimeout(tick,800);
})();

/* ---------- responsive report tables: stacked cards on a phone, scroll hint when a table still overflows ---------- */
(function(){
 if(window.__psmCardify)return;window.__psmCardify=1;
 var css='@media (max-width:820px){'
  +'table.t.cf,table.tt.cf{display:block;width:100%!important;max-width:100%!important;border:0;table-layout:auto}'
  +'table.t.cf thead,table.tt.cf thead{display:none}'
  +'table.t.cf tbody,table.tt.cf tbody{display:block;width:100%}'
  +'table.t.cf tr,table.tt.cf tr{display:block;border:1px solid #dbe4f5;border-radius:14px;background:#fff;margin:0 0 10px;padding:6px 12px;box-shadow:0 1px 3px #0f32700f}'
  +'table.t.cf td,table.tt.cf td{display:flex;gap:10px;align-items:flex-start;border:0!important;padding:5px 0;text-align:right!important;white-space:normal!important;word-break:break-word;font-size:13px;line-height:1.7}'
  +'table.t.cf td:before,table.tt.cf td:before{content:attr(data-l);flex:0 0 40%;max-width:40%;font-weight:800;color:#0f3270;font-size:12.5px}'
  +'table.t.cf td[data-l=""]:before,table.tt.cf td[data-l=""]:before{display:none}'
  +'table.t.cf td[data-l=""]{display:block}'
  +'}'
  +'.psm_scroll{overflow-x:auto;-webkit-overflow-scrolling:touch;max-width:100%}'
  +'.psm_hint{font-size:11.5px;color:#6b7a99;margin:0 0 6px;text-align:right;direction:rtl}';
 var st=document.createElement('style');st.id='psm_cf_css';st.textContent=css;(document.head||document.documentElement).appendChild(st);
 function cardify(tb){
  if(tb.dataset.cf)return;
  var headRows=tb.querySelectorAll('thead tr');
  var ths=headRows.length?[].slice.call(headRows[headRows.length-1].children).map(function(x){return (x.textContent||'').trim()}):[];
  if(!ths.length)return;
  [].slice.call(tb.querySelectorAll('tbody tr')).forEach(function(tr){
   var tds=[].slice.call(tr.children);
   if(tds.length===1&&tds[0].colSpan>1){tds[0].setAttribute('data-l','');return}
   tds.forEach(function(td,i){if(!td.hasAttribute('data-l'))td.setAttribute('data-l',ths[i]||'')});
  });
  tb.classList.add('cf');tb.dataset.cf='1';
 }
 function hint(tb){
  if(tb.dataset.hint)return;tb.dataset.hint='1';
  var par=tb.parentNode;if(!par||(par.classList&&par.classList.contains('psm_scroll')))return;
  var wrap=document.createElement('div');wrap.className='psm_scroll';
  par.insertBefore(wrap,tb);wrap.appendChild(tb);
  try{if(tb.scrollWidth>wrap.clientWidth+4){var h=document.createElement('div');h.className='psm_hint';h.textContent='← اسحب الجدول أفقيًا لرؤية بقية الأعمدة';wrap.parentNode.insertBefore(h,wrap)}}catch(e){}
 }
 function run(){
  var main=document.getElementById('main');if(!main)return;
  var phone=window.matchMedia('(max-width:820px)').matches;
  [].slice.call(main.querySelectorAll('table.t,table.tt')).forEach(function(tb){
   if(phone){cardify(tb)}else{hint(tb)}
  });
 }
 var tmr=null;
 function sched(){clearTimeout(tmr);tmr=setTimeout(run,180)}
 try{new MutationObserver(sched).observe(document.getElementById('main'),{childList:true,subtree:true})}catch(e){}
 window.addEventListener('resize',sched);
 if(document.readyState!=='loading')sched();else document.addEventListener('DOMContentLoaded',sched);
})();
/* ---- أدلة المعايير (SAT evidence map) ----
   Reads the SAT Excel the hospital uploads into sat_standards / sat_evidence,
   and stores the corrective plan in sat_plans. Gated by the 'aud' module. */
(function(){
const CHS=[['PCC','الرعاية المتمركزة حول المريض'],['ACT','الوصول إلى الرعاية واستمراريتها'],['ICD','تقديم الرعاية المتكاملة'],['CSS','خدمات الرعاية الحرجة والمتخصصة'],['DAS','الخدمات التشخيصية والمساندة'],['SAS','الجراحة والتخدير والتهدئة'],['MMS','إدارة وسلامة الدواء'],['EFS','سلامة البيئة والمنشأة'],['IPC','مكافحة ومنع انتشار العدوى'],['OGM','الإدارة والحوكمة المؤسسية'],['CAI','تقييم ومشاركة المجتمع'],['WFM','إدارة الموارد البشرية'],['IMT','إدارة وتكنولوجيا المعلومات'],['QPI','الجودة وتحسين الأداء'],['ATH','المستشفيات الجامعية والتعليمية']];
const CHN={};CHS.forEach(c=>CHN[c[0]]=c[1]);
const S={users:[],fac:'',tab:'std',code:'',q:'',own:'',ch:'',open:'',stds:[],ev:[],plans:{},busy:''};
const cl=s=>String(s==null?'':s).replace(/\s+/g,' ').trim();
const fmtPct=p=>p==null?'—':(Math.round(p*1000)/10)+'%';

function parseBook(wb){
 const out=[];
 CHS.forEach(([ch])=>{
  const ws=wb.Sheets[ch];if(!ws||!ws['!ref'])return;
  const rg=XLSX.utils.decode_range(ws['!ref']);
  let cur=null;
  for(let r=3;r<=rg.e.r;r++){
   const g=c=>{const cell=ws[XLSX.utils.encode_cell({r:r,c:c})];return cell?cell.v:null};
   const cCode=cl(g(2)),txt=g(3),deg=g(4),cat=g(1),pctv=g(8),conf=g(9);
   if(/^[A-Z]{2,3}\.\d+$/.test(cCode)){
    cur={chapter:ch,code:cCode,title:cl(txt),category:cl(cat),pct:(typeof pctv==='number'?pctv:null),conformity:cl(conf),lines:[]};
    out.push(cur);
   }else if(cur&&/^\d+$/.test(cCode)){
    let d=null;if(deg===0||deg===1||deg===2)d=deg;else if(typeof deg==='string'&&/^[012]$/.test(deg.trim()))d=+deg.trim();
    cur.lines.push({ord:+cCode,text:cl(txt),degree:d});
   }
  }
 });
 return out;
}

async function importFile(facId,fid,name){
 const U=(window.PSM_DRIVE_URL||'https://script.google.com/macros/s/AKfycbyszAWquKRgFtwdHOP_619TK90cS5T9h2uFgPp6_FHcQGmiElSu5cg56o4ppN4xomZQlA/exec');
 const ses=await sb.auth.getSession();const tok=ses&&ses.data&&ses.data.session&&ses.data.session.access_token;
 if(!tok)throw new Error('auth');
 const r=await fetch(U,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({op:'get',token:tok,fid:fid})});
 const j=await r.json();if(!j||!j.ok)throw new Error(j&&j.e?j.e:'get');
 await loadXlsx();
 const bin=atob(j.data);const u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
 const wb=XLSX.read(u8,{type:'array'});
 const stds=parseBook(wb);
 if(!stds.length)throw new Error('empty');
 const rows=stds.map(s=>({facility_id:facId,chapter:s.chapter,code:s.code,title:s.title,category:s.category,pct:s.pct,conformity:s.conformity,src_file:name||''}));
 const up=await sb.from('sat_standards').upsert(rows,{onConflict:'facility_id,code'}).select('id,code');
 if(up.error)throw new Error(up.error.message);
 const map={};(up.data||[]).forEach(x=>map[x.code]=x.id);
 let evs=[],cnt={};
 stds.forEach(s=>{const sid=map[s.code];if(!sid)return;s.lines.forEach(l=>{cnt[sid]=(cnt[sid]||0)+1;evs.push({standard_id:sid,ord:cnt[sid],text:l.text,degree:l.degree})})});
 const seen={};evs=evs.filter(x=>{const k=x.standard_id+'|'+x.ord;if(seen[k])return false;seen[k]=1;return true});
 for(let i=0;i<evs.length;i+=300){
  const ch=evs.slice(i,i+300);
  const rr=await sb.from('sat_evidence').upsert(ch,{onConflict:'standard_id,ord'});
  if(rr.error)throw new Error(rr.error.message);
 }
 return {std:rows.length,ev:evs.length};
}

async function loadAll(){
 if(!S.users||!S.users.length){const uu=await sb.from('profiles').select('id,full_name,role,status,facility_id').order('full_name');if(!uu.error)S.users=uu.data||[]}
 const q=await sb.from('sat_standards').select('id,chapter,code,title,category,pct,conformity,src_file').eq('facility_id',S.fac).order('code');
 if(q.error)throw new Error(q.error.message);
 S.stds=q.data||[];
 S.ev=[];S.plans={};
 if(!S.stds.length)return;
 const ids=S.stds.map(x=>x.id);
 for(let i=0;i<ids.length;i+=150){
  const part=ids.slice(i,i+150);
  const e=await sb.from('sat_evidence').select('id,standard_id,ord,text,degree,link,owner,owner_id,due_date').in('standard_id',part).order('ord');
  if(!e.error)S.ev=S.ev.concat(e.data||[]);
  const p=await sb.from('sat_plans').select('*').in('standard_id',part);
  if(!p.error)(p.data||[]).forEach(x=>S.plans[x.standard_id]=x);
 }
}
const evOf=code=>{const s=S.stds.find(x=>x.code===code);if(!s)return [];return S.ev.filter(e=>e.standard_id===s.id)};
const countsOf=code=>{const l=evOf(code);let ok=0,no=0,un=0;l.forEach(e=>{if(e.degree===0)no++;else if(e.degree===1||e.degree===2)ok++;else un++});return {ok,no,un,n:l.length}};
const uName=id=>{const x=(S.users||[]).find(u=>u.id===id);return x?x.full_name:''};
const ownLabel=e=>e.owner_id?(uName(e.owner_id)||e.owner||'—'):(e.owner||'—');
const missTotal=()=>{const c={};S.ev.forEach(e=>{if(e.degree===0){const s=S.stds.find(x=>x.id===e.standard_id);if(s)c[s.chapter]=(c[s.chapter]||0)+1}});return c};
const chOf=id=>{const s=S.stds.find(x=>x.id===id);return s?s.chapter:''};

function head(extra){
 return '<div class="top"><h2>📋 أدلة المعايير</h2>'+(extra||'')+'</div>';
}
function facBar(){
 const fl=(typeof facs!=='undefined'?facs:[]).filter(f=>f.status!=='archived');
 if(!(typeof isHQ==='function'&&isHQ()))return '';
 return '<div class="card" style="margin-bottom:10px"><div class="f" style="margin:0"><label>المنشأة</label><select id="ev_fac">'+fl.map(f=>'<option value="'+f.id+'"'+(f.id===S.fac?' selected':'')+'>'+esc(f.name_ar)+'</option>').join('')+'</select></div></div>';
}
function tabsBar(){
 const t=(k,l)=>'<button class="btn sm '+(S.tab===k?'gold':'ghost')+'" data-t="'+k+'">'+l+'</button>';
 return '<div style="display:flex;gap:6px;margin:0 0 10px;flex-wrap:wrap">'+t('std','معيار')+t('miss','الأدلة الناقصة')+t('plan','الخطة التصحيحية')+'</div>';
}
function stdTab(){
 if(!S.stds.length)return '<div class="card">لا توجد معايير محمّلة لهذه المنشأة. استخدم زر الاستيراد.</div>';
 const cur=S.code||S.stds[0].code;S.code=cur;
 const st=S.stds.find(x=>x.code===cur)||S.stds[0];
 const c=countsOf(cur);
 const pill=(n,l,col)=>'<div style="flex:1;background:#fff;border-radius:14px;box-shadow:0 2px 10px #0f32700f;padding:10px 6px;text-align:center"><div style="font-size:20px;font-weight:800;color:'+col+'">'+n+'</div><div style="font-size:11px;color:#6b7a99">'+l+'</div></div>';
 const rows=evOf(cur).map(e=>{
  const dg=[0,1,2].map(d=>'<button class="btn sm '+(e.degree===d?(d===0?'':'gold'):'ghost')+'" data-deg="'+e.id+'|'+d+'" style="min-width:30px;padding:2px 6px;font-size:11px'+(e.degree===d&&d===0?';background:#c0392b;color:#fff;border-color:#c0392b':'')+'">'+d+'</button>').join('');
  return '<div class="card" style="margin-bottom:8px;border-right:4px solid '+(e.degree===0?'#e0a9a1':'#cfd8e6')+'">'+
   '<div style="font-size:13px;line-height:1.6"><b style="color:#0f3270">'+e.ord+'.</b> '+esc(e.text)+'</div>'+
   '<div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap;align-items:center">'+
    '<span style="font-size:11px;color:#6b7a99">الدرجة</span>'+dg+
    '<input data-link="'+e.id+'" value="'+esc(e.link||'')+'" placeholder="🔗 رابط الملف" style="flex:1;min-width:130px;font-size:11.5px;direction:ltr;border:1px dashed #b9c8e0;border-radius:8px;padding:4px 8px">'+
    '<select data-ownsel="'+e.id+'" style="width:132px;font-size:11.5px;border:1px solid #e6ecf6;border-radius:8px;padding:4px 6px"><option value=""'+((e.owner_id||e.owner)?'':' selected')+'>👤 المسؤول</option>'+S.users.map(u=>'<option value="'+u.id+'"'+(e.owner_id===u.id?' selected':'')+'>'+esc(u.full_name)+'</option>').join('')+'<option value="free"'+((!e.owner_id&&e.owner)?' selected':'')+'>✍️ اسم غير مسجل</option></select>'+
    '<input data-own="'+e.id+'" value="'+esc(e.owner||'')+'" placeholder="اكتب الاسم" style="'+((!e.owner_id&&e.owner)?'':'display:none;')+'width:105px;font-size:11.5px;border:1px solid #e6ecf6;border-radius:8px;padding:4px 8px">'+
    PSM_DMY.cell({attr:' data-due="'+e.id+'"',value:e.due_date||'',sm:true})+
   '</div></div>';
 }).join('');
 return '<div class="card" style="margin-bottom:10px"><span style="font-size:11.5px;font-weight:700;color:#8a6d00;background:#fdf3d6;border:1px solid #f0dca0;border-radius:8px;padding:3px 8px;direction:ltr">'+esc(st.code)+'</span>'+
  '<div style="font-size:18px;font-weight:700;margin:8px 0 6px">'+esc(st.title)+'</div>'+
  '<div style="font-size:11.5px;color:#6b7a99">الفئة '+esc(st.category||'—')+' · <span style="background:#fff4e0;color:#8a6d00;border-radius:999px;padding:2px 9px;font-weight:700">'+esc(st.conformity||'—')+' '+fmtPct(st.pct)+'</span></div>'+
  '<div style="margin-top:8px"><select id="ev_std" style="width:100%;font-size:12.5px;padding:7px;border:1px solid #e2e9f4;border-radius:10px">'+S.stds.map(x=>'<option value="'+x.code+'"'+(x.code===cur?' selected':'')+'>'+esc(x.code)+' — '+esc(x.title.slice(0,60))+'</option>').join('')+'</select></div></div>'+
  '<div style="display:flex;gap:6px;margin-bottom:10px">'+pill(c.ok,'موجود','#1a8f4c')+pill(c.no,'ناقص','#c0392b')+pill(c.un,'غير محدد','#6b7a99')+'</div>'+
  (rows||'<div class="card">لا توجد أدلة لهذا المعيار.</div>');
}
function missTab(){
 const miss=missTotal();
 const tot=Object.values(miss).reduce((a,b)=>a+b,0);
 const fl=(k,v,l)=>'<div style="flex:1;min-width:0;background:#fff;border:1px solid #e2e9f4;border-radius:11px;padding:8px 9px"><div style="font-size:10px;color:#8fa0bd">'+l+'</div><b style="font-size:11.5px">'+esc(v||'الكل')+'</b></div>';
 const ownList=[...new Set(S.ev.map(e=>ownLabel(e)).filter(x=>x&&x!=='—'))];
 const q=S.q.trim().toLowerCase();
 const match=e=>{const st=S.stds.find(x=>x.id===e.standard_id);if(!st)return false;if(S.ch&&st.chapter!==S.ch)return false;if(S.own&&ownLabel(e)!==S.own)return false;if(q&&!(st.code.toLowerCase().includes(q)||String(e.text).toLowerCase().includes(q)||String(st.title).toLowerCase().includes(q)))return false;return true};
 const groups=CHS.filter(c=>miss[c[0]]).map(([ch])=>{
  const rows=S.ev.filter(e=>e.degree===0&&chOf(e.standard_id)===ch&&match(e));
  const open=S.open===ch;
  const body=open?('<div style="padding:2px 10px 8px">'+(rows.slice(0,40).map(e=>{
    const st=S.stds.find(x=>x.id===e.standard_id)||{code:'—'};
    return '<div style="display:flex;gap:8px;padding:9px 2px;border-bottom:1px solid #f1f5fb;align-items:flex-start">'+
     '<span style="font-size:10.5px;font-weight:800;color:#8a6d00;background:#fdf3d6;border:1px solid #f0dca0;border-radius:7px;padding:2px 6px;direction:ltr">'+esc(st.code)+'</span>'+
     '<div style="flex:1;min-width:0"><div style="font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+esc(e.text)+'</div>'+
     '<div style="display:flex;gap:6px;margin-top:5px;font-size:10.5px;color:#6b7a99"><span style="background:#c0392b;color:#fff;font-weight:800;border-radius:6px;padding:1px 7px">0</span>'+
     '<span style="border:1px solid #e6ecf6;border-radius:6px;padding:1px 7px">مسؤول: '+esc(ownLabel(e))+'</span>'+
     '<span style="border:1px solid #e6ecf6;border-radius:6px;padding:1px 7px">تاريخ: '+(e.due_date||'—')+'</span>'+
     '<span data-openstd="'+esc(st.code)+'" style="border:1px dashed #b9c8e0;border-radius:6px;padding:1px 7px;color:#3b5c92;cursor:pointer">📎 ملف</span></div></div></div>'}).join('')||'<div style="font-size:12px;color:#8fa0bd;padding:8px 2px">لا نتائج مطابقة للفلتر.</div>')+
   (rows.length>40?'<div style="font-size:11px;color:#8fa0bd;padding:6px 2px">أول 40 من '+rows.length+'</div>':'')+'</div>'):'';
  return '<div class="card" style="margin-bottom:7px;padding:0;overflow:hidden"><div data-ch="'+ch+'" style="display:flex;align-items:center;gap:8px;padding:11px 12px;cursor:pointer'+(open?';border-bottom:1px solid #eef2f8':'')+'">'+
   '<span style="font-size:10.5px;font-weight:800;color:#8a6d00;background:#fdf3d6;border:1px solid #f0dca0;border-radius:7px;padding:2px 6px;direction:ltr">'+ch+'</span>'+
   '<span style="flex:1;font-size:13px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+esc(CHN[ch])+'</span>'+
   '<span style="background:#fdecea;color:#c0392b;font-weight:800;font-size:11.5px;border-radius:999px;padding:3px 9px">'+rows.length+'</span>'+
   '<span style="color:#9fb0c9;font-size:12px">'+(open?'▴':'▾')+'</span></div>'+body+'</div>';
 }).join('');
 const none=CHS.filter(c=>!miss[c[0]]).map(c=>c[0]);
 return '<div class="card" style="margin-bottom:10px;display:flex;gap:6px;align-items:center"><b style="font-size:13px">كل الأدلة الناقصة</b><span style="background:#d9a521;color:#1b2b45;font-weight:800;border-radius:999px;padding:3px 11px;font-size:12px;margin-inline-start:auto">'+tot+'</span></div>'+
  '<div style="display:flex;gap:6px;margin-bottom:8px">'+fl('own',S.own,'المسؤول')+fl('ch',S.ch?CHN[S.ch]:'','الباب')+'</div>'+
  '<div class="card" style="margin-bottom:10px;padding:9px 11px"><input id="ev_q" value="'+esc(S.q)+'" placeholder="ابحث برقم المعيار أو كلمة…" style="width:100%;border:0;outline:0;font-size:12.5px;font-family:inherit"></div>'+
  (groups||'<div class="card">لا توجد أدلة ناقصة مطابقة.</div>')+
  (none.length?'<div style="font-size:10.5px;color:#8fa0bd;text-align:center;margin-top:8px">أبواب بدون أدلة ناقصة: '+none.join(' · ')+'</div>':'');
}
function planTab(){
 if(!S.stds.length)return '<div class="card">لا توجد معايير محمّلة.</div>';
 const cur=S.code||S.stds[0].code;S.code=cur;
 const st=S.stds.find(x=>x.code===cur)||S.stds[0];
 const p=S.plans[st.id]||{};
 const f=(id,l,v,ph)=>'<div class="f"><label>'+l+'</label><input id="'+id+'" value="'+esc(v||'')+'" placeholder="'+(ph||'')+'" style="width:100%"></div>';
 return '<div class="card" style="margin-bottom:10px"><div style="font-size:12px;color:#6b7a99;margin-bottom:6px">اختر المعيار</div><select id="ev_std" style="width:100%;font-size:12.5px;padding:7px;border:1px solid #e2e9f4;border-radius:10px">'+S.stds.map(x=>'<option value="'+x.code+'"'+(x.code===cur?' selected':'')+'>'+esc(x.code)+' — '+esc(x.title.slice(0,60))+'</option>').join('')+'</select>'+
  '<div style="font-size:16px;font-weight:700;margin-top:8px">'+esc(st.code)+' — '+esc(st.title)+'</div></div>'+
  '<div class="card">'+f('pl_a','الإجراء التصحيحي',p.action)+f('pl_e','المسؤول عن التنفيذ',p.owner_exec)+f('pl_f','المسؤول عن المتابعة',p.owner_follow)+f('pl_t','الإطار الزمني',p.timeframe,'مثال: 2026-03-31')+
  '<div style="display:flex;gap:8px;align-items:center;margin-top:10px"><button class="btn gold" id="pl_save">حفظ الخطة</button><span id="pl_m" style="font-size:12.5px;color:#1a8f4c"></span></div></div>';
}
function draw(){
 const M=$('#main');if(!M)return;
 M.innerHTML=head()+'<div style="padding:0 12px">'+facBar()+tabsBar()+(S.busy?'<div class="card">'+esc(S.busy)+'</div>':(S.tab==='std'?stdTab():(S.tab==='miss'?missTab():planTab())))+
  '<div class="card" style="margin-top:6px"><b style="font-size:13px">استيراد ملف التقييم الذاتي</b><div style="font-size:11.5px;color:#6b7a99;margin-top:4px">يقرأ المعايير وأدلة التطابق ودرجاتها من ملف SAT المرفوع. لا ينسخ أي ملف — تبقى المستندات كما هي.</div><div class="f" style="margin-top:8px"><label>أو الصق رقم الملف (File id)</label><input id="ev_fid" placeholder="1gnerV7-..." style="width:100%"></div><button class="btn sm ghost" id="ev_imp" style="margin-top:8px">استيراد من ملف SAT</button> <span id="ev_msg" style="font-size:12px;color:#6b7a99"></span></div>'+
  '</div>';
 const ebk=$('#ev_back');if(ebk)ebk.onclick=()=>{if(typeof go==='function')go('aud')};
 const fs=$('#ev_fac');if(fs)fs.onchange=async()=>{S.fac=fs.value;S.code='';S.open='';S.busy='جارٍ التحميل…';draw();await loadAll();S.busy='';draw()};
 M.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{S.tab=b.dataset.t;draw()});
 const ss=$('#ev_std');if(ss)ss.onchange=()=>{S.code=ss.value;draw()};
 const q=$('#ev_q');if(q)q.oninput=()=>{S.q=q.value;clearTimeout(window.__evT);window.__evT=setTimeout(()=>{const v=q.value;draw();const n=$('#ev_q');if(n){n.focus();n.value=v}},350)};
 M.querySelectorAll('[data-ch]').forEach(b=>b.onclick=()=>{S.open=S.open===b.dataset.ch?'':b.dataset.ch;draw()});
 M.querySelectorAll('[data-openstd]').forEach(b=>b.onclick=()=>{S.code=b.dataset.openstd;S.tab='std';draw()});
 M.querySelectorAll('[data-deg]').forEach(b=>b.onclick=async()=>{
  const [id,d]=b.dataset.deg.split('|');
  const e=S.ev.find(x=>x.id===id);if(!e)return;
  const nd=(e.degree===+d)?null:+d;
  const r=await sb.from('sat_evidence').update({degree:nd,updated_at:new Date().toISOString()}).eq('id',id);
  if(!r.error){e.degree=nd;draw()}
 });
 const saveField=async(el,col,cast)=>{
  const id=el.dataset[col==='link'?'link':(col==='owner'?'own':'due')];
  const e=S.ev.find(x=>x.id===id);if(!e)return;
  const val=el.value.trim()===''?null:el.value.trim();
  const upd={};upd[col==='owner'?'owner':(col==='due'?'due_date':col)]=val;
  const r=await sb.from('sat_evidence').update(upd).eq('id',id);
  if(!r.error){e[col==='owner'?'owner':(col==='due'?'due_date':col)]=val;const m=$('#ev_msg');if(m)m.textContent='تم الحفظ ✓'}
 };
 M.querySelectorAll('[data-link]').forEach(el=>el.onchange=()=>saveField(el,'link'));
 M.querySelectorAll('[data-own]').forEach(el=>el.onchange=()=>saveField(el,'owner'));
 M.querySelectorAll('[data-ownsel]').forEach(el=>el.onchange=async()=>{
  const id=el.dataset.ownsel;const e=S.ev.find(x=>x.id===id);if(!e)return;
  const inp=M.querySelector('[data-own="'+id+'"]');const v=el.value;
  const done=r=>{if(!r.error){const m=$('#ev_msg');if(m)m.textContent='تم الحفظ ✓'}};
  if(v==='free'){if(inp){inp.style.display='';inp.focus()}e.owner_id=null;done(await sb.from('sat_evidence').update({owner_id:null}).eq('id',id));return}
  if(v===''){if(inp){inp.style.display='none';inp.value=''}e.owner=null;e.owner_id=null;done(await sb.from('sat_evidence').update({owner:null,owner_id:null}).eq('id',id));return}
  if(inp){inp.style.display='none';inp.value=''}e.owner=null;e.owner_id=v;done(await sb.from('sat_evidence').update({owner_id:v,owner:null}).eq('id',id));
 });
 M.querySelectorAll('[data-due]').forEach(el=>el.onchange=()=>saveField(el,'due'));
 const ps=$('#pl_save');if(ps)ps.onclick=async()=>{
  const st=S.stds.find(x=>x.code===S.code)||S.stds[0];
  const body={standard_id:st.id,action:$('#pl_a').value.trim()||null,owner_exec:$('#pl_e').value.trim()||null,owner_follow:$('#pl_f').value.trim()||null,timeframe:$('#pl_t').value.trim()||null,updated_at:new Date().toISOString()};
  const r=await sb.from('sat_plans').upsert(body,{onConflict:'standard_id'});
  $('#pl_m').textContent=r.error?('تعذر الحفظ: '+r.error.message):'تم الحفظ ✓';
  if(!r.error)S.plans[st.id]=body;
 };
 const ib=$('#ev_imp');if(ib)ib.onclick=async()=>{
  const msg=$('#ev_msg');msg.textContent='';
  const typed=($('#ev_fid')&&$('#ev_fid').value.trim())||'';
  let pick=null;
  if(typed){pick={drive_file_id:typed,file_name:'SAT ('+typed.slice(0,8)+')'}}
  else{
   const qf=await sb.from('qfiles').select('id,file_name,drive_file_id,created_at,category,link_table').eq('category','sat_files').eq('facility_id',S.fac).order('created_at',{ascending:false}).limit(10);
   const rows=(qf.data||[]).filter(x=>x.drive_file_id);
   if(!rows.length){msg.textContent='لا يوجد ملف SAT مرفوع لهذه المنشأة. الصق رقم الملف أو ارفع الملف أولاً.';return}
   pick=rows[0];
  }
  msg.textContent='جارٍ استيراد '+pick.file_name+' …';
  try{const r=await importFile(S.fac,pick.drive_file_id,pick.file_name);msg.textContent='تم استيراد '+r.std+' معيار و'+r.ev+' دليل ✓';await loadAll();draw()}
  catch(e){msg.textContent='تعذر الاستيراد ('+(e.message||e)+')'}
 };
}
async function open(){
 if(typeof modAllowed==='function'&&!modAllowed('aud')){if(typeof go==='function')go('home');return}
 const M=$('#main');if(M)M.innerHTML='<div class="card">جارٍ التحميل…</div>';
 if(!S.fac)S.fac=(typeof me!=='undefined'&&me&&me.facility_id)?me.facility_id:((typeof facs!=='undefined'&&facs[0])?facs[0].id:'');
 try{await loadAll()}catch(e){}
 S.busy='';draw();
}
window.SATEV={open:open,_S:S};
const _aud=PAGES.aud;
PAGES.aud=async function(){
 await _aud.apply(this,arguments);
 try{
  if(typeof modAllowed==='function'&&!modAllowed('aud'))return;
  const main=$('#main');if(!main||document.getElementById('ev_bar'))return;
  const bar=document.createElement('div');bar.className='card';bar.id='ev_bar';bar.style.marginBottom='10px';
  bar.innerHTML='<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><button class="btn gold" id="ev_open" style="min-height:44px">📋 أدلة المعايير</button><span style="font-size:12px;color:#6b7a99">درجة ومستند ومسؤول وتاريخ لكل دليل، وقائمة بكل الناقص</span></div>';
  const top=main.querySelector('.top');
  if(top&&top.parentNode===main&&top.nextSibling)main.insertBefore(bar,top.nextSibling);else main.insertBefore(bar,main.firstChild);
  document.getElementById('ev_open').onclick=open;
 }catch(e){}
};
})();

/* ---- مؤشرات إشراك المريض (PE evidence screens) ----
   Two screens over the PE Excel the hospital uploads (ps_reports details.items):
   1) معيار: the standard with its items - degree, evidence link, owner, date.
   2) العناصر الناقصة: every non-conforming item grouped by chapter, with filters and search.
   3) الخطة التصحيحية: the corrective plans already written in the uploaded file.
   Degrees come from the file and are read-only; link/owner/date/plan text are saved into
   details.items of the same ps_reports row. Scores and percentages are never touched. */
(function(){
const CHP={PCC:'الرعاية المتمركزة حول المريض',ACT:'الوصول والاستمرارية',ICD:'الرعاية المتكاملة',CSS:'الرعاية الحرجة والخاصة',SAS:'الجراحة والتخدير',MMS:'الدواء والسلامة',IPC:'مكافحة العدوى',OGM:'الحوكمة',CAI:'المشاركة المجتمعية',QPI:'تحسين الجودة'};
const CHK=Object.keys(CHP);
const S={fac:'',rec:null,D:null,tab:'std',code:'',q:'',own:'',ch:'',open:'',busy:'',msg:'',deg:0};
const chOf=c=>String(c).slice(0,3);
const items=()=>((S.D&&S.D.items)||[]);
const stds=()=>((S.D&&S.D.stds)||[]);
const stOf=c=>stds().find(x=>x.c===c);
const pOf=c=>{const s=stOf(c);return s?s.p:null};
const tOf=c=>{const s=stOf(c);return s?s.t:''};
const DC=d=>d===null||d===undefined?'#8fa0bd':d===2?'#1a8f4c':d===1?'#c9a100':'#c0392b';
const DL=d=>d===null||d===undefined?'NA':d===2?'مطابق':d===1?'مطابق جزئي':'غير مطابق';
const keyOf=it=>it.c+'|'+it.o;
function countsOf(c){const l=items().filter(x=>x.c===c);let ok=0,pa=0,no=0,na=0;l.forEach(x=>{if(x.s===2)ok++;else if(x.s===1)pa++;else if(x.s===0)no++;else na++});return {ok,pa,no,na,n:l.length}}
function msg(t,bad){S.msg=t;const m=$('#pev_m');if(m){m.textContent=t;m.style.color=bad?'#c0392b':'#1a8f4c'}}
async function saveOne(it,upd){
 Object.assign(it,upd);
 const nd=Object.assign({},S.D,{items:items()});
 const r=await sb.from('ps_reports').update({details:nd,updated_at:new Date().toISOString()}).eq('id',S.rec.id);
 msg(r.error?('تعذر الحفظ: '+r.error.message):'تم الحفظ ✓',!!r.error);
}
async function load(){
 const r=await sb.from('ps_reports').select('id,facility_id,title,details,updated_at').like('title','PE-%').eq('facility_id',S.fac).order('title',{ascending:false}).limit(50);
 if(r.error)throw new Error(r.error.message);
 const rows=(r.data||[]).filter(x=>x.details&&x.details.source==='pe_excel');
 S.rec=rows[0]||null;S.D=S.rec?S.rec.details:null;
}
function top(){
 const fl=(typeof facs!=='undefined'?facs:[]).filter(f=>f.status!=='archived');
 const fac=(typeof isHQ==='function'&&isHQ())?'<div class="f" style="margin:0"><label>المنشأة</label><select id="pev_fac">'+fl.map(f=>'<option value="'+f.id+'"'+(f.id===S.fac?' selected':'')+'>'+esc(f.name_ar)+'</option>').join('')+'</select></div>':'';
 const rec=S.rec?'<div style="font-size:11.5px;color:#6b7a99;margin-top:8px">ملف: '+esc((S.D.file||''))+' · '+(S.D.month||'')+' · '+(stds().length)+' معيار · '+items().length+' عنصر · <b style="color:'+DC((S.D.total>=80?2:S.D.total>=50?1:0))+';background:#f4f7fc;border-radius:7px;padding:1px 7px">'+S.D.total+'%</b></div>':'';
 return '<div class="top"><h2>📋 مؤشرات إشراك المريض</h2></div><div class="card" style="margin-bottom:10px">'+fac+rec+'<div id="pev_m" style="font-size:12px;color:#1a8f4c;margin-top:6px"></div></div>';
}
function tabs(){
 const t=(k,l)=>'<button class="btn sm '+(S.tab===k?'gold':'ghost')+'" data-t="'+k+'">'+l+'</button>';
 return '<div style="display:flex;gap:6px;margin:0 0 10px;flex-wrap:wrap">'+t('std','معيار')+t('miss','العناصر الناقصة')+t('plan','الخطة التصحيحية')+'</div>';
}
function stdTab(){
 if(!stds().length)return '<div class="card">لا توجد معايير محمّلة لهذه المنشأة.</div>';
 const cur=S.code||stds()[0].c;S.code=cur;
 const c=countsOf(cur);
 const pill=(n,l,col)=>'<div style="flex:1;background:#fff;border-radius:14px;box-shadow:0 2px 10px #0f32700f;padding:10px 6px;text-align:center"><div style="font-size:20px;font-weight:800;color:'+col+'">'+n+'</div><div style="font-size:11px;color:#6b7a99">'+l+'</div></div>';
 const chips=d=>[0,1,2].map(v=>'<span style="min-width:30px;text-align:center;border-radius:9px;padding:3px 7px;font-size:11.5px;font-weight:800;border:1px solid #e6ecf6;'+(d===v?'background:'+DC(v)+';border-color:'+DC(v)+';color:#fff':'color:#3b5c92;background:#fff')+'">'+v+'</span>').join('');
 const rows=items().filter(x=>x.c===cur).map(it=>{
  const k=keyOf(it);
  return '<div class="card" style="margin-bottom:8px;border-right:4px solid '+(it.s===0?'#e0a9a1':'#cfd8e6')+'">'+
   '<div style="font-size:13px;line-height:1.65"><b style="color:#0f3270">'+esc(it.o)+'.</b> '+esc(it.t)+'</div>'+
   '<div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap;align-items:center">'+
    '<span style="font-size:11px;color:#6b7a99">الدرجة</span>'+chips(it.s)+
    '<input data-lk="'+esc(k)+'" value="'+esc(it.lk||'')+'" placeholder="🔗 رابط الملف" style="flex:1;min-width:130px;font-size:11.5px;direction:ltr;border:1px dashed #b9c8e0;border-radius:8px;padding:4px 8px">'+
    '<input data-ow="'+esc(k)+'" value="'+esc(it.ow||'')+'" placeholder="👤 المسؤول" style="width:132px;font-size:11.5px;border:1px solid #e6ecf6;border-radius:8px;padding:4px 8px">'+
    PSM_DMY.cell({attr:' data-du="'+esc(k)+'"',value:it.du||'',sm:true})+
   '</div></div>';
 }).join('');
 return '<div class="card" style="margin-bottom:10px"><span style="font-size:11.5px;font-weight:700;color:#8a6d00;background:#fdf3d6;border:1px solid #f0dca0;border-radius:8px;padding:3px 8px;direction:ltr">'+esc(cur)+'</span>'+
  '<div style="font-size:18px;font-weight:700;margin:8px 0 6px">'+esc(tOf(cur))+'</div>'+
  '<div style="font-size:11.5px;color:#6b7a99">النسبة <span style="background:#fff4e0;color:#8a6d00;border-radius:999px;padding:2px 9px;font-weight:700">'+(pOf(cur)===null?'NA':pOf(cur)+'%')+' · '+DL(pOf(cur)===null?null:(pOf(cur)>=80?2:pOf(cur)>=50?1:0))+'</span> · '+c.n+' عناصر</div>'+
  '<div style="margin-top:8px"><select id="pev_std" style="width:100%;font-size:12.5px;padding:7px;border:1px solid #e2e9f4;border-radius:10px">'+stds().map(x=>'<option value="'+x.c+'"'+(x.c===cur?' selected':'')+'>'+esc(x.c)+' — '+esc(String(x.t||'').slice(0,60))+'</option>').join('')+'</select></div></div>'+
  '<div style="display:flex;gap:6px;margin-bottom:10px">'+pill(c.ok,'موجود','#1a8f4c')+pill(c.pa,'جزئي','#c9a100')+pill(c.no,'ناقص','#c0392b')+'</div>'+
  (rows||'<div class="card">لا توجد عناصر لهذا المعيار.</div>');
}
function missTab(){
 const deg=S.deg;
 const base=items().filter(x=>x.s===deg);
 const tot=base.length;
 const fl=(l,v)=>'<div style="flex:1;min-width:0;background:#fff;border:1px solid #e2e9f4;border-radius:11px;padding:8px 9px"><div style="font-size:10px;color:#8fa0bd">'+l+'</div><b style="font-size:11.5px">'+esc(v||'الكل')+'</b></div>';
 const owners=[...new Set(items().map(x=>x.ow).filter(Boolean))];
 const q=S.q.trim().toLowerCase();
 const match=x=>{if(S.ch&&chOf(x.c)!==S.ch)return false;if(S.own&&(x.ow||'')!==S.own)return false;if(q&&!(x.c.toLowerCase().indexOf(q)>=0||String(x.t).toLowerCase().indexOf(q)>=0||String(tOf(x.c)).toLowerCase().indexOf(q)>=0))return false;return true};
 const groups=CHK.map(ch=>{
  const rows=base.filter(x=>chOf(x.c)===ch&&match(x));
  if(!rows.length)return '';
  const open=S.open===ch;
  const body=open?('<div style="padding:2px 10px 8px">'+rows.slice(0,60).map(x=>
    '<div style="display:flex;gap:8px;padding:9px 2px;border-bottom:1px solid #f1f5fb;align-items:flex-start">'+
     '<span style="font-size:10.5px;font-weight:800;color:#8a6d00;background:#fdf3d6;border:1px solid #f0dca0;border-radius:7px;padding:2px 6px;direction:ltr">'+esc(x.c)+'</span>'+
     '<div style="flex:1;min-width:0"><div style="font-size:12px;line-height:1.55">'+esc(x.t)+'</div>'+
     '<div style="display:flex;gap:6px;margin-top:5px;font-size:10.5px;color:#6b7a99;flex-wrap:wrap">'+
      '<span style="background:'+DC(x.s)+';color:#fff;font-weight:800;border-radius:6px;padding:1px 7px">'+x.s+'</span>'+
      '<span style="border:1px solid #e6ecf6;border-radius:6px;padding:1px 7px">مسؤول: '+esc(x.ow||'—')+'</span>'+
      '<span style="border:1px solid #e6ecf6;border-radius:6px;padding:1px 7px">تاريخ: '+esc(x.du||'—')+'</span>'+
      '<span data-openstd="'+esc(x.c)+'" style="border:1px dashed #b9c8e0;border-radius:6px;padding:1px 7px;color:#3b5c92;cursor:pointer">'+(x.lk?'📎 ملف':'📎 ملف')+'</span>'+
     '</div></div></div>').join('')+(rows.length>60?'<div style="font-size:11px;color:#8fa0bd;padding:6px 2px">أول 60 من '+rows.length+'</div>':'')+'</div>'):'';
  return '<div class="card" style="margin-bottom:7px;padding:0;overflow:hidden"><div data-ch="'+ch+'" style="display:flex;align-items:center;gap:8px;padding:11px 12px;cursor:pointer'+(open?';border-bottom:1px solid #eef2f8':'')+'">'+
   '<span style="font-size:10.5px;font-weight:800;color:#8a6d00;background:#fdf3d6;border:1px solid #f0dca0;border-radius:7px;padding:2px 6px;direction:ltr">'+ch+'</span>'+
   '<span style="flex:1;font-size:13px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+esc(CHP[ch])+'</span>'+
   '<span style="background:#fdecea;color:#c0392b;font-weight:800;font-size:11.5px;border-radius:999px;padding:3px 9px">'+rows.length+'</span>'+
   '<span style="color:#9fb0c9;font-size:12px">'+(open?'▴':'▾')+'</span></div>'+body+'</div>';
 }).join('');
 const none=CHK.filter(ch=>!base.some(x=>chOf(x.c)===ch&&match(x)));
 const all=items();
 const nNo=all.filter(x=>x.s===0).length,nPa=all.filter(x=>x.s===1).length,nNa=all.filter(x=>x.s===null||x.s===undefined).length;
 const dsel=(v,l)=>'<button class="btn sm '+(S.deg===v?'gold':'ghost')+'" data-deg="'+v+'" style="padding:3px 9px;font-size:11.5px">'+l+'</button>';
 return '<div class="card" style="margin-bottom:10px;display:flex;gap:6px;align-items:center;flex-wrap:wrap"><b style="font-size:13px">'+(deg===0?'كل العناصر الناقصة':'كل العناصر الجزئية')+'</b><span style="background:#d9a521;color:#1b2b45;font-weight:800;border-radius:999px;padding:3px 11px;font-size:12px;margin-inline-start:auto">'+tot+'</span></div>'+
  '<div style="display:flex;gap:6px;margin-bottom:8px">'+dsel(0,'غير مطابق')+dsel(1,'جزئي')+'</div>'+
  '<div style="display:flex;gap:6px;margin-bottom:8px"><select id="pev_own" style="flex:1;font-size:12px;padding:7px;border:1px solid #e2e9f4;border-radius:10px"><option value="">المسؤول: الكل</option>'+owners.map(o=>'<option value="'+esc(o)+'"'+(S.own===o?' selected':'')+'>'+esc(o)+'</option>').join('')+'</select>'+
   '<select id="pev_ch" style="flex:1;font-size:12px;padding:7px;border:1px solid #e2e9f4;border-radius:10px"><option value="">الباب: الكل</option>'+CHK.map(ch=>'<option value="'+ch+'"'+(S.ch===ch?' selected':'')+'>'+esc(CHP[ch])+'</option>').join('')+'</select></div>'+
  '<div class="card" style="margin-bottom:10px;padding:9px 11px"><input id="pev_q" value="'+esc(S.q)+'" placeholder="ابحث في نص العنصر أو كود المعيار…" style="width:100%;border:0;outline:0;font-size:12.5px;font-family:inherit"></div>'+
  (groups||'<div class="card">لا توجد عناصر مطابقة للفلتر.</div>')+
  (none.length?'<div style="font-size:10.5px;color:#8fa0bd;text-align:center;margin-top:8px">أبواب بدون عناصر: '+none.join(' · ')+'</div>':'')+
  '<div style="font-size:10.5px;color:#8fa0bd;text-align:center;margin:8px 0 14px">'+nNo+' غير مطابق · '+nPa+' مطابق جزئيًا · '+nNa+' غير قابل للتطبيق</div>';
}
function planTab(){
 const plans=items().filter(x=>x.a||x.eo||x.fo||x.tf);
 if(!plans.length)return '<div class="card">لا توجد خطط تصحيحية مكتوبة في الملف المرفوع.</div>';
 const byC={};plans.forEach(x=>{(byC[x.c]=byC[x.c]||[]).push(x)});
 const f=(k,l,v,ph)=>'<div class="f"><label>'+l+'</label><input data-pl="'+esc(k)+'" data-pf="'+l+'" value="'+esc(v||'')+'" placeholder="'+(ph||'')+'" style="width:100%"></div>';
 const box=Object.keys(byC).map(c=>'<div class="card" style="margin-bottom:10px"><span style="font-size:11.5px;font-weight:700;color:#8a6d00;background:#fdf3d6;border:1px solid #f0dca0;border-radius:8px;padding:3px 8px;direction:ltr">'+esc(c)+'</span><div style="font-size:14px;font-weight:700;margin:6px 0 8px">'+esc(tOf(c))+'</div>'+
  byC[c].map(x=>'<div style="border-top:1px solid #eef2f8;padding-top:8px;margin-top:8px"><div style="font-size:12px;color:#6b7a99;margin-bottom:6px">'+esc(x.o)+'. '+esc(x.t)+'</div>'+
   f(keyOf(x)+'|a','الإجراء التصحيحي',x.a)+f(keyOf(x)+'|eo','المسؤول عن التنفيذ',x.eo)+f(keyOf(x)+'|fo','المسؤول عن المتابعة',x.fo)+f(keyOf(x)+'|tf','الإطار الزمني',x.tf,'مثال: شهرين')+'</div>').join('')+'</div>').join('');
 return '<div class="card" style="margin-bottom:10px"><b style="font-size:13px">الخطة التصحيحية كما وردت في الملف</b><div style="font-size:11.5px;color:#6b7a99;margin-top:4px">'+plans.length+' إجراء على '+Object.keys(byC).length+' معيار · التعديل هنا يُحفظ في سجل المنشأة ولا يمس درجات العناصر</div></div>'+box;
}
function draw(){
 const M=$('#main');if(!M)return;
 M.innerHTML=top()+(S.busy?'<div class="card">'+esc(S.busy)+'</div>':(!S.D?'<div class="card">لا يوجد ملف إشراك مرضى مرفوع لهذه المنشأة. ارفع الملف من شاشة إشراك المرضى أولاً.</div>':(tabs()+(S.tab==='std'?stdTab():(S.tab==='miss'?missTab():planTab())))));
 bind();
}
function bind(){
 const M=$('#main');if(!M)return;
 const fs=$('#pev_fac');if(fs)fs.onchange=async()=>{S.fac=fs.value;S.code='';S.busy='جارٍ التحميل…';draw();try{await load()}catch(e){}S.busy='';draw()};
 M.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{S.tab=b.dataset.t;S.msg='';draw()});
 const ss=$('#pev_std');if(ss)ss.onchange=()=>{S.code=ss.value;draw()};
 M.querySelectorAll('[data-ch]').forEach(b=>b.onclick=()=>{S.open=S.open===b.dataset.ch?'':b.dataset.ch;draw()});
 M.querySelectorAll('[data-openstd]').forEach(b=>b.onclick=()=>{S.code=b.dataset.openstd;S.tab='std';draw()});
 M.querySelectorAll('[data-deg]').forEach(b=>b.onclick=()=>{S.deg=+b.dataset.deg;S.open='';draw()});
 const ow=$('#pev_own');if(ow)ow.onchange=()=>{S.own=ow.value;draw()};
 const ch=$('#pev_ch');if(ch)ch.onchange=()=>{S.ch=ch.value;draw()};
 const q=$('#pev_q');if(q)q.oninput=()=>{S.q=q.value;clearTimeout(window.__pevT);window.__pevT=setTimeout(()=>{const v=q.value;draw();const n=$('#pev_q');if(n){n.focus();n.value=v}},350)};
 M.querySelectorAll('[data-lk]').forEach(el=>el.onchange=()=>{const it=items().find(x=>keyOf(x)===el.dataset.lk);if(it)saveOne(it,{lk:el.value.trim()})});
 M.querySelectorAll('[data-ow]').forEach(el=>el.onchange=()=>{const it=items().find(x=>keyOf(x)===el.dataset.ow);if(it)saveOne(it,{ow:el.value.trim()})});
 M.querySelectorAll('[data-du]').forEach(el=>el.onchange=()=>{const it=items().find(x=>keyOf(x)===el.dataset.du);if(it)saveOne(it,{du:el.value})});
 M.querySelectorAll('[data-pl]').forEach(el=>el.onchange=()=>{const p=el.dataset.pl.split('|');const it=items().find(x=>x.c===p[0]&&x.o===p[1]);if(!it)return;const upd={};upd[p[2]]=el.value.trim();saveOne(it,upd)});
}
async function open(){
 if(typeof modAllowed==='function'&&!modAllowed('pe')){if(typeof go==='function')go('home');return}
 const M=$('#main');if(M)M.innerHTML='<div class="card">جارٍ التحميل…</div>';
 if(!S.fac)S.fac=(typeof me!=='undefined'&&me&&me.facility_id)?me.facility_id:((typeof facs!=='undefined'&&facs[0])?facs[0].id:'');
 S.tab='std';S.code='';S.busy='';
 try{await load()}catch(e){S.busy=''}
 draw();
}
window.PEEV={open:open,_S:S};
const _pe=PAGES.pe;
PAGES.pe=async function(){
  var __tok=(window.PSM_NAV?window.PSM_NAV.seq:0); /* منع كتابة صفحة قديمة بعد التنقل */
 await _pe.apply(this,arguments);
 try{
  if(typeof modAllowed==='function'&&!modAllowed('pe'))return;
  const main=$('#main');if(!main||document.getElementById('pev_bar'))return;
  const bar=document.createElement('div');bar.className='card';bar.id='pev_bar';bar.style.marginBottom='10px';
  bar.innerHTML='<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><button class="btn gold" id="pev_open" style="min-height:44px">📋 مؤشرات إشراك المريض</button><span style="font-size:12px;color:#6b7a99">درجة ومستند ومسؤول وتاريخ لكل عنصر، وقائمة بكل الناقص</span></div>';
  const top=main.querySelector('.top');
  if(top&&top.parentNode===main&&top.nextSibling)main.insertBefore(bar,top.nextSibling);else main.insertBefore(bar,main.firstChild);
  document.getElementById('pev_open').onclick=open;
 }catch(e){}
};
})();

/* ---- تنزيل ملف إشراك المرضى بقيم محسوبة ----
   When the uploaded PE workbook is downloaded, the formula cells that come down
   broken (#NAME?) are replaced with the values the app computes from the item
   scores: each standard's percentage (column D), its state (column E), the N
   helper column and the checklist percentages. Percentage cells get a 0.0%
   number format so they read like the screen (14.3%). Only those <c> elements
   and the added cell formats are touched, so sheets, layout, merges and logos
   stay as they are. The file in Drive is never modified. */
(function(){
let _zipP=null;
function loadZip(){
 if(_zipP)return _zipP;
 _zipP=new Promise((res,rej)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js';s.onload=()=>res(window.JSZip);s.onerror=()=>rej(new Error('zip'));document.head.appendChild(s)});
 return _zipP;
}
const DSH='الخطة التصحيحية التفصيلية', CSH='قائمة التحقق';
const xesc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
function setCell(xml,addr,value,isText,sNew){
 const re=new RegExp('<c r="'+addr+'"([^>]*?)(/>|>[\\s\\S]*?</c>)');
 const m=re.exec(xml);if(!m)return null;
 let attrs=m[1].replace(/\s+t="[^"]*"/g,'');
 if(sNew!==null&&sNew!==undefined)attrs=attrs.replace(/\s+s="[^"]*"/g,'')+' s="'+sNew+'"';
 const rep='<c r="'+addr+'"'+attrs+(isText?' t="str"':'')+'><v>'+(isText?xesc(value):value)+'</v></c>';
 return {xml:xml.slice(0,m.index)+rep+xml.slice(m.index+m[0].length),s:(function(){const q=/\bs="(\d+)"/.exec(m[1]);return q?+q[1]:0})()};
}
function pctXf(xf,id){
 let t=xf;
 if(/\bnumFmtId="[^"]*"/.test(t))t=t.replace(/\bnumFmtId="[^"]*"/,'numFmtId="'+id+'"');
 else t=t.replace(/^<xf\b/,'<xf numFmtId="'+id+'"');
 if(/\bapplyNumberFormat="[^"]*"/.test(t))t=t.replace(/\bapplyNumberFormat="[^"]*"/,'applyNumberFormat="1"');
 else t=t.replace(/^<xf\b/,'<xf applyNumberFormat="1"');
 return t;
}
async function fix(file,u8,name){
 try{
  const nm=String(name||(file&&file.file_name)||'');
  if(!u8||!/\.xlsx$/i.test(nm))return u8;
  await loadXlsx();
  const wb=XLSX.read(u8,{type:'array',cellFormula:true});
  const ws=wb.Sheets[DSH];
  if(!ws||!ws['!ref'])return u8;
  const rng=XLSX.utils.decode_range(ws['!ref']);
  const val=(r,c)=>{const x=ws[XLSX.utils.encode_cell({r:r,c:c})];return x?x.v:undefined};
  const rows=[];
  Object.keys(ws).forEach(k=>{
   if(k[0]==='!'||!/^N\d+$/.test(k))return;
   const f=ws[k]&&ws[k].f?String(ws[k].f):'';
   const m=/^D(\d+)$/.exec(f);
   if(m){const r=+m[1];if(rows.indexOf(r)<0)rows.push(r)}
  });
  rows.sort((a,b)=>a-b);
  if(!rows.length)return u8;
  const D={},E={},N={},pctOf={};
  rows.forEach((R,i)=>{
   const end=(i+1<rows.length?rows[i+1]:rng.e.r+2);
   let s=0,n=0;
   for(let r=R;r<end;r++){
    const c=val(r-1,2);
    if(c===0||c===1||c===2){s+=c;n++}
   }
   const p=n?Math.round(s/(2*n)*1000000)/1000000:'NA';
   pctOf[R]=p;
   D['D'+R]=p;
   E['E'+R]=n===0?'Not Applicable':(p>=0.8?'Met':(p>=0.5?'Partial Met':'Not Met'));
  });
  Object.keys(ws).forEach(k=>{
   if(k[0]==='!'||!/^N\d+$/.test(k))return;
   const f=ws[k]&&ws[k].f?String(ws[k].f):'';
   const m=/^D(\d+)$/.exec(f);
   if(m&&pctOf[+m[1]]!==undefined)N[k]=pctOf[+m[1]];
  });
  const C={};
  const cws=wb.Sheets[CSH];
  if(cws)Object.keys(cws).forEach(k=>{
   if(k[0]==='!'||!/^[A-Z]+\d+$/.test(k))return;
   const f=cws[k]&&cws[k].f?String(cws[k].f):'';
   const m=/^(?:'([^']+)'|([^!]+))!([A-Z]+\d+)$/.exec(f);
   if(!m)return;
   const sh=(m[1]||m[2]||'').trim(),ref=m[3];
   if(sh!==DSH)return;
   if(N[ref]!==undefined)C[k]=N[ref];else if(D[ref]!==undefined)C[k]=D[ref];
  });
  const JSZip=await loadZip();
  const zip=await JSZip.loadAsync(u8);
  const wbx=await zip.file('xl/workbook.xml').async('string');
  const relx=await zip.file('xl/_rels/workbook.xml.rels').async('string');
  const rel={};
  relx.replace(/<Relationship\b[^>]*>/g,t=>{const id=/Id="([^"]+)"/.exec(t);const tg=/Target="([^"]+)"/.exec(t);if(id&&tg)rel[id[1]]=tg[1].replace(/^\/?xl\//,'').replace(/^\//,'');return t});
  const paths={};
  wbx.replace(/<sheet\b[^>]*>/g,t=>{const n=/name="([^"]+)"/.exec(t);const ri=/r:id="([^"]+)"/.exec(t);if(n&&ri&&rel[ri[1]])paths[n[1].replace(/&amp;/g,'&')]='xl/'+rel[ri[1]];return t});
  const stPath='xl/styles.xml';
  let stx=zip.file(stPath)?await zip.file(stPath).async('string'):null;
  let pctId=null, xfs=null, smap={};
  if(stx){
   const mf=/<numFmt\b[^>]*formatCode="0\.0%"[^>]*>/.exec(stx);
   if(mf){const id=/numFmtId="(\d+)"/.exec(mf[0]);if(id)pctId=+id[1]}
   if(pctId===null){
    let mx=0;stx.replace(/<numFmt\b[^>]*numFmtId="(\d+)"/g,(m,i)=>{mx=Math.max(mx,+i);return m});
    pctId=Math.max(mx+1,164);
    const nf='<numFmt numFmtId="'+pctId+'" formatCode="0.0%"/>';
    if(/<numFmts\b[^>]*\/>/.test(stx))stx=stx.replace(/<numFmts\b[^>]*\/>/,'<numFmts count="1">'+nf+'</numFmts>');
    else if(/<numFmts\b[^>]*>/.test(stx))stx=stx.replace(/<numFmts\b([^>]*)>/,(m,a)=>{const c=/count="(\d+)"/.exec(a);const n=(c?+c[1]:0)+1;return '<numFmts'+(c?a.replace(/count="\d+"/,'count="'+n+'"'):' count="'+n+'"')+'>'+nf});
    else stx=stx.replace(/(<styleSheet\b[^>]*>)/,'$1<numFmts count="1">'+nf+'</numFmts>');
   }
   const mx=/<cellXfs\b[^>]*>([\s\S]*?)<\/cellXfs>/.exec(stx);
   if(mx){xfs=mx[1].match(/<xf\b[^>]*\/>|<xf\b[^>]*>[\s\S]*?<\/xf>/g)||[]}
  }
  const jobs=[[DSH,Object.assign({},D,E,N),true],[CSH,C,true]];
  let patched=0;
  for(const job of jobs){
   const p=paths[job[0]];if(!p||!zip.file(p))continue;
   let xml=await zip.file(p).async('string');
   let changed=false;
   Object.keys(job[1]).forEach(ad=>{
    const v=job[1][ad];
    const isText=(typeof v==='string');
    let sNew=null;
    if(!isText&&xfs&&xfs.length){
     const probe=setCell(xml,ad,v,false,null);
     if(probe&&probe.s!==null){
      const old=probe.s;
      if(smap[old]===undefined){
       smap[old]=xfs.length;
       xfs.push(pctXf(xfs[old]||xfs[0]||'<xf numFmtId="0"/>',pctId));
      }
      sNew=smap[old];
     }
    }
    const nx=setCell(xml,ad,v,isText,sNew);
    if(nx&&nx.xml!==xml){xml=nx.xml;changed=true;patched++}
   });
   if(changed)zip.file(p,xml);
  }
  if(!patched)return u8;
  if(stx&&xfs)zip.file(stPath,stx.replace(/<cellXfs\b[^>]*>[\s\S]*?<\/cellXfs>/,'<cellXfs count="'+xfs.length+'">'+xfs.join('')+'</cellXfs>'));
  if(zip.file('xl/calcChain.xml'))zip.remove('xl/calcChain.xml');
  return await zip.generateAsync({type:'uint8array',compression:'DEFLATE'});
 }catch(e){return u8}
}
window.PEXL={fix:fix};
/* ---- PE uploaded-files board: same shape as the SAT files board ---- */
async function peBoard(){
 const main=$('#main'); if(!main) return;
 [].slice.call(main.querySelectorAll('.card')).forEach(c=>{ if(c.id!=='pk_pe_files'&&c.textContent.indexOf('ملفات إشراك المرضى المرفوعة')>=0) c.remove(); });
 const old=document.getElementById('pk_pe_files'); if(old) old.remove();
 const mLabel=m=>{const MN=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];const p=String(m||'').split('-');const i=parseInt(p[1],10);return ((MN[i-1]||p[1]||'')+' '+(p[0]||'')).trim()};
 const monthsBetween=(a,b)=>{const out=[];let y=+a.slice(0,4),m=+a.slice(5,7);const ty=+b.slice(0,4),tm=+b.slice(5,7);while((y<ty||(y===ty&&m<=tm))&&out.length<240){out.push(y+'-'+String(m).padStart(2,'0'));m++;if(m>12){m=1;y++}}return out};
 const canDl=()=>!!(me&&['master_admin','super_admin'].indexOf(me.role)>=0);
 const list=(isHQ()?facs:facs.filter(f=>me&&f.id===me.facility_id)).filter(f=>f.status!=='archived');
 if(!list.length)return;
 const now=new Date(),cur=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0');
 const st=peBoard._st=peBoard._st||{fac:'all',from:'',to:'',pg:0,open:{}};
 const _cm=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0');if(!st.from)st.from=_cm;if(!st.to)st.to=_cm;
 if(!st.to)st.to=cur;
 if(st.open[cur]===undefined)st.open[cur]=true;
 const host=document.createElement('div'); host.id='pk_pe_files';
 host.innerHTML=`<div class="card" style="margin-bottom:10px">
   <b>ملفات إشراك المرضى المرفوعة</b>
   <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:end;margin-top:8px">
    <div class="f" style="margin:0;min-width:170px"><label>المنشأة</label><select class="pb_fac"><option value="all" ${st.fac==='all'?'selected':''}>كل المستشفيات</option>${list.map(f=>`<option value="${f.id}" ${f.id===st.fac?'selected':''}>${esc(f.name_ar)}</option>`).join('')}</select></div>
    <div class="f" style="margin:0"><label>من شهر</label>${PSM_DMY.month({cls:'pb_from',value:st.from})}</div>
    <div class="f" style="margin:0"><label>إلى شهر</label>${PSM_DMY.month({cls:'pb_to',value:st.to})}</div>
   </div>
   <div class="pb_board" style="margin-top:12px"></div>
   <div class="pb_pg" style="display:flex;gap:8px;justify-content:center;align-items:center;margin-top:12px;flex-wrap:wrap"></div>
  </div>`;
 const top=main.querySelector('.top');
 if(top&&top.parentNode===main&&top.nextSibling)main.insertBefore(host,top.nextSibling);else main.insertBefore(host,main.firstChild);
 const fs=host.querySelector('.pb_fac'),fr=host.querySelector('.pb_from'),to=host.querySelector('.pb_to'),bd=host.querySelector('.pb_board'),pg=host.querySelector('.pb_pg');
 const PER=4;
 const draw=async()=>{
  bd.innerHTML='<div style="color:#889">جاري التحميل...</div>';pg.innerHTML='';
  const r=await sb.from('qfiles').select('*').eq('category','pe_files').order('created_at',{ascending:false}).limit(2000);
  const all=r.data||[];
  const monthOf=f=>((f.details&&f.details.month)||String(f.created_at||'').slice(0,7)||'');
  const bym={};all.forEach(f=>{const m=monthOf(f);if(!m)return;(bym[m]=bym[m]||[]).push(f)});
  const ms=monthsBetween(st.from,st.to).reverse();
  const fsel=st.fac;
  const hits=f=>!fsel||fsel==='all'||f.facility_id===fsel;
  const facsToShow=fsel==='all'?list:list.filter(f=>f.id===fsel);
  const pages=Math.max(1,Math.ceil(ms.length/PER));if(st.pg>=pages)st.pg=pages-1;
  const shown=ms.slice(st.pg*PER,st.pg*PER+PER);
  let html='';
  if(!shown.length)html='<div style="color:#889">لا توجد شهور في هذا النطاق</div>';
  shown.forEach(m=>{
   const files=(bym[m]||[]).filter(hits);
   const got=facsToShow.filter(f=>files.some(x=>x.facility_id===f.id)).length;
   const op=st.open[m]!==false;
   html+=`<div style="border:1px solid #dfe8f7;border-radius:10px;margin-bottom:8px;overflow:hidden">
    <div class="pb_mh" data-m="${m}" style="display:flex;gap:10px;align-items:center;justify-content:space-between;padding:10px 12px;background:${m===cur?'linear-gradient(90deg,#0f3270,#1b4fa3)':'#f3f6fc'};color:${m===cur?'#fff':'#0f3270'};cursor:pointer;font-weight:700">
     <span>${esc(mLabel(m))} ${m===cur?'<small style="font-weight:400">(الشهر الحالي)</small>':''}</span>
     <span style="font-size:13px">${got} من ${facsToShow.length} ${op?'▾':'▸'}</span>
    </div>`;
   if(op){
    html+='<div style="padding:4px 8px 8px">';
    facsToShow.forEach(f=>{
     const mine=files.filter(x=>x.facility_id===f.id).sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)));
     const top1=mine[0];
     html+=`<div style="display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:7px 6px;border-bottom:1px solid #edf2fb">
      <span style="min-width:150px;font-weight:600">${esc(f.name_ar)}</span>
      <span style="min-width:90px;text-align:center;border-radius:20px;padding:2px 10px;font-size:12.5px;font-weight:700;${top1?'background:#e8f6ee;color:#1e8449':'background:#fdecea;color:#922b21'}">${top1?'✔ تم الرفع':'✖ لم يُرفع'}</span>
      <span style="flex:1;min-width:170px;color:#445;font-size:13px">${top1?esc(top1.file_name||top1.title)+' <small style="color:#889">'+PSM_DMY.disp(top1.created_at)+'</small>':'<span style="color:#889">لا يوجد ملف لهذا الشهر</span>'}</span>
      <span style="display:flex;gap:6px;align-items:center">${top1&&canDl()?`<button class="dlb" data-f="${top1.id}">تحميل</button>`:''}${top1&&typeof canDlPlan==='function'&&canDlPlan()?`<button class="dlx" data-x="${top1.id}" style="margin-inline-start:6px;background:#c0392b;color:#fff;border:0;border-radius:8px;padding:4px 10px">حذف</button>`:''}${mine.length>1?`<button class="btn sm ghost pb_more" data-m="${m}" data-f="${f.id}">نسخ أقدم (${mine.length-1})</button>`:''}</span>
     </div>`;
     if(mine.length>1&&st.open['v'+m+f.id]){
      mine.slice(1).forEach(o=>{
       html+=`<div style="display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:5px 6px 5px 22px;background:#fafcff;border-bottom:1px solid #edf2fb;font-size:12.5px;color:#667">
        <span>↳ ${esc(o.file_name||o.title)} <small>${PSM_DMY.disp(o.created_at)}</small></span>
        <span>${canDl()?`<button class="dlb" data-f="${o.id}">تحميل</button>`:''}</span></div>`;
      });
     }
    });
    html+='</div>';
   }
   html+='</div>';
  });
  bd.innerHTML=html;
  if(pages>1)pg.innerHTML=`<button class="btn sm ghost" data-pg="-1" ${st.pg<=0?'disabled':''}>السابق</button><span style="color:#445">${st.pg+1} / ${pages}</span><button class="btn sm ghost" data-pg="1" ${st.pg>=pages-1?'disabled':''}>التالي</button>`;
  bd.querySelectorAll('.pb_mh').forEach(h=>h.onclick=()=>{const m=h.dataset.m;st.open[m]=st.open[m]===false;draw()});
  bd.querySelectorAll('.pb_more').forEach(b=>b.onclick=e=>{e.preventDefault();const key='v'+b.dataset.m+b.dataset.f;st.open[key]=!st.open[key];draw()});
  bd.querySelectorAll('button[data-f]').forEach(b=>b.onclick=async e=>{e.preventDefault();const f=all.find(x=>x.id===b.dataset.f);if(f&&typeof dl==='function')await dl(f)});
  bd.querySelectorAll('button[data-x]').forEach(b=>b.onclick=async e=>{e.preventDefault();if(await qfDel(b.dataset.x))draw()});
  pg.querySelectorAll('button[data-pg]').forEach(b=>b.onclick=()=>{st.pg=Math.max(0,Math.min(pages-1,st.pg+ +b.dataset.pg));draw()});
 };
 fs.onchange=()=>{st.fac=fs.value;st.pg=0;draw()};
 fr.onchange=()=>{if(fr.value){st.from=fr.value;st.pg=0;draw()}};
 to.onchange=()=>{if(to.value){st.to=to.value;st.pg=0;draw()}};
 await draw();
}
const _peBoardBase=PAGES.pe;
PAGES.pe=async function(){
  var __tok=(window.PSM_NAV?window.PSM_NAV.seq:0); /* منع كتابة صفحة قديمة بعد التنقل */await _peBoardBase.apply(this,arguments);try{await peBoard()}catch(e){const h=document.getElementById('pk_pe_files');if(h)h.insertAdjacentHTML('beforeend','<div style="color:#b00;padding:8px">'+String(e&&e.message||e)+'</div>')}};

})();
/* ---- تقرير التقييم الذاتي لكل مستشفى (individual SAT report) ----
   Adds an Excel/PDF button on every SAT record in the audits table. The report
   shows the hospital's total first, then its 15 chapters, plus a chart of the
   chapter percentages. Numbers are the ones already stored in the record; the
   percentage rule is untouched. */
(function(){
const X=window.PSM_XLSX||{};const tbx=X.tbx,XB=X.XB,dlXlsx=X.dlXlsx,prnRun=X.prnRun;
const MN=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const mLabel=m=>{const p=String(m||'').split('-');const i=parseInt(p[1],10);return ((MN[i-1]||p[1]||'')+' '+(p[0]||'')).trim()};
const CHS=[['PCC','PCC الرعاية المتمركزة حول المريض'],['ACT','ACT الوصول والاستمرارية وانتقال الرعاية'],['ICD','ICD تقديم الرعاية المتكاملة'],['CSS','CSS خدمات الرعاية الحرجة والخاصة'],['DAS','DAS'],['SAS','SAS الجراحة والتخدير والتهدئة'],['MMS','MMS إدارة الدواء والسلامة'],['EFS','EFS'],['IPC','IPC الوقاية من العدوى ومكافحتها'],['OGM','OGM الحوكمة وإدارة المنظمة'],['CAI','CAI تقييم المجتمع وإشراكه'],['WFM','WFM'],['IMT','IMT'],['QPI','QPI تحسين الجودة والأداء'],['ATH','ATH']];
const HEXC=p=>(p===null||p===undefined)?'999999':p>=80?'1a8f4c':p>=50?'c9a100':'c0392b';
const ST=p=>p===null||p===undefined?'غير قابل للتطبيق':p>=80?'مطابق':p>=50?'مطابق جزئيا':'غير مطابق';
const nm=v=>{if(v===null||v===undefined||v==='')return null;const n=typeof v==='number'?v:parseFloat(String(v));return isNaN(n)?null:n};
async function facName(fid){
 try{const f=await sb.from('facilities').select('name_ar').eq('id',fid).single();return (f.data&&f.data.name_ar)||''}catch(e){return ''}
}
async function hosp(rec,mode){
 const d=rec.details||{};
 const month=d.month||String(rec.created_at||'').slice(0,7);
 const name=await facName(rec.facility_id);
 const tot=nm(d.score);
 const rows=[['الإجمالي العام (كما في ملف التقييم الذاتي)',tot,ST(tot)]];
 CHS.forEach(c=>{const v=(d.chapters&&d.chapters[c[0]]!==undefined)?nm(d.chapters[c[0]]):null;rows.push([c[1],v,ST(v)])});
 const crow=CHS.map(c=>{const v=(d.chapters&&d.chapters[c[0]]!==undefined)?nm(d.chapters[c[0]]):null;return [c[0],v]}).filter(x=>x[1]!==null);
 const go=async()=>{
  const o=Object.assign(await tbx('k','التقييم الذاتي - '+name+' عن شهر '+mLabel(month),rec.facility_id),{pretty:true,headerH:40,signers:['مسؤول التقييم الذاتي','مدير إدارة سلامة المرضى','مدير مديرية مطروح'],
   sheetName:'الفصول',header:['الفصل','النسبة %','التقييم'],rows:rows,colW:26,
   chart:{title:'نسبة كل فصل - '+name,rows:crow,catCol:'A',valCol:'B',valTitle:'%',colors:crow.map(x=>HEXC(x[1])),anchorCol:0,anchorRow:rows.length+3,height:3600000}});
  dlXlsx(XB.build(o),'sat-'+name+'-'+month+'.xlsx');
 };
 return mode==='prn'?prnRun(go):go();
}
async function decorate(){
 const R=(typeof me!=='undefined'?me:(window.me||null));
 if(!R||['master_admin','super_admin'].indexOf(R.role)<0)return;
 if(typeof route!=='undefined'&&route!=='aud')return;
 const main=document.getElementById('main');if(!main)return;
 const tbl=main.querySelector('table.t');if(!tbl||tbl.dataset.satx)return;
 tbl.dataset.satx='1';
 const r=await sb.from('audits').select('id,facility_id,title,details,created_at').order('created_at',{ascending:false}).limit(300);
 const recs={};(r.data||[]).forEach(x=>{if(x.details&&x.details.source==='excel')recs[x.id]=x});
 if(!Object.keys(recs).length)return;
 const hr=tbl.querySelector('thead tr');if(hr){const t=document.createElement('th');t.textContent='تقرير';hr.appendChild(t)}
 tbl.querySelectorAll('tbody tr[data-id]').forEach(tr=>{
  const rec=recs[tr.dataset.id];
  const td=document.createElement('td');
  if(rec){td.innerHTML='<button class="btn sm ghost" data-satrep="xl" style="margin:0 2px">Excel</button><button class="btn sm ghost" data-satrep="prn" style="margin:0 2px">PDF</button>'}
  tr.appendChild(td);
  td.querySelectorAll('[data-satrep]').forEach(b=>{b.onclick=ev=>{ev.stopPropagation();ev.preventDefault();hosp(rec,b.dataset.satrep)}});
 });
}
window.SATREP={hosp:hosp};
const _a=PAGES.aud;
PAGES.aud=async function(){
 await _a.apply(this,arguments);
 try{setTimeout(decorate,400)}catch(e){}
};
})();


(function(){
 if(window.PSM_UI)return;
 var V='?v=20261206ao';
 var ICO={oh:'ico-oh.png'+V,no:'ico-no.png'+V,ok:'ico-ok.png'+V};
 var q=[],cur=null;
 function build(kind){
  var o=document.createElement('div');
  o.style.cssText='position:fixed;inset:0;background:rgba(15,25,45,.55);z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:16px;direction:rtl';
  o.innerHTML='<div role="alertdialog" aria-modal="true" style="background:#fff;border-radius:16px;max-width:430px;width:100%;padding:20px 20px 16px;text-align:center;box-shadow:0 18px 50px rgba(0,0,0,.28);font-family:inherit">'
   +'<img src="'+ICO[kind]+'" alt="" style="width:110px;height:110px;object-fit:contain;display:block;margin:0 auto 8px">'
   +'<div class="psm-ui-tx" style="font-size:15px;line-height:1.85;color:#1f2937;white-space:pre-line;margin-bottom:16px"></div>'
   +'<div class="psm-ui-bt" style="display:flex;gap:10px"></div></div>';
  return o;
 }
 function show(kind,text,btns){
  var o=build(kind);o.querySelector('.psm-ui-tx').textContent=text;
  var bt=o.querySelector('.psm-ui-bt');
  return new Promise(function(res){
   function done(v){try{o.remove()}catch(e){}res(v)}
   btns.forEach(function(b){
    var el=document.createElement('button');el.type='button';el.textContent=b.t;
    el.style.cssText='flex:1;padding:12px;border-radius:10px;font-weight:800;font-family:inherit;font-size:15px;'+(b.p?'border:0;background:#c0392b;color:#fff':'border:1px solid #0f3270;background:#fff;color:#0f3270');
    el.onclick=function(){done(b.v)};bt.appendChild(el);
   });
   o.onclick=function(ev){if(ev.target===o)done(btns.length>1?false:true)};
   document.body.appendChild(o);
   var last=bt.lastChild;if(last&&last.focus)last.focus();
  });
 }
 function drain(){var n=q.shift();if(!n){cur=null;return}cur=n;show(n.kind,n.text,[{t:'حسناً',v:true,p:1}]).then(function(){drain()})}
 function kindOf(m){m=String(m==null?'':m);
  if(/تعذر|غير مسموح|مش مسموح|ممنوع|لا يمكن|لازم|اختر|انسخ|خطأ|غير محدد|اسمح/.test(m))return 'no';
  if(/^(تم|اتحفظ|اتحذف|اتنقل|نجح|اترفع|اتنسخ)/.test(m))return 'ok';
  return 'no';}
 window.PSM_UI={
  msg:function(t,kind){q.push({kind:kind||kindOf(t),text:t});if(!cur)drain()},
  ask:function(t,kind,okT,noT){if(window.__psmOK)return Promise.resolve(true);return show(kind||'oh',t,[{t:noT||'إلغاء',v:false},{t:okT||'متابعة',v:true,p:1}])}
 };
 window.alert=function(m){window.PSM_UI.msg(m)};
})();

/* ===== استبيانات الدورات التدريبية — استبيان واحد لكل دورة، مع الاسم والمنشأة ===== */
(function(){
 if(window.__SVYV)return;window.__SVYV=1;
 var SVL=function(id){return location.origin+"/survey.html?t="+id};
 var STN={open:"متاح",notyet:"لم يُفتح بعد",closed:"مغلق"};
 var ORD=["الأول","الثاني","الثالث","الرابع","الخامس","السادس","السابع"];
 function fmtD(d){try{return new Date(String(d).slice(0,10)+"T12:00:00").toLocaleDateString("ar-EG",{weekday:"long",day:"numeric",month:"long",year:"numeric"})}catch(e){return String(d||"")}}
 function isoAdd(iso,n){try{var d=new Date(String(iso).slice(0,10)+"T12:00:00");d.setDate(d.getDate()+n);return d.toISOString().slice(0,10)}catch(e){return ""}}
 function sBadge(s){var c=s==="open"?"#e6f6ec;color:#1c7a44":(s==="notyet"?"#fff5e0;color:#8a6100":"#eef2f8;color:#5a6b85");
  return '<span style="display:inline-block;padding:2px 9px;border-radius:99px;font-size:11px;font-weight:700;background:'+c+'">'+(STN[s]||s||"—")+'</span>'}
 function num(v,d){v=parseFloat(v);return isFinite(v)?v:d}
 function r1(v){return v==null?"—":(Math.round(v*10)/10).toFixed(1)}
 function copy(txt,btn){
  var done=function(ok){if(btn){var o=btn.textContent;btn.textContent=ok?"تم النسخ ✓":"تعذر النسخ";setTimeout(function(){btn.textContent=o},1500)}};
  try{
   if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(function(){done(true)},function(){done(false)});return}
  }catch(e){}
  try{var ta=document.createElement('textarea');ta.value=txt;document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();done(true)}catch(e){done(false)}
 }
 async function listSurveys(){
  var r=await sb.rpc('sv_admin_list');
  if(r.error)return {err:r.error.message||'تعذر التحميل'};
  return r.data||{};
 }
 var MNAR=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
 function isoOf(y,m,d){
  y=parseInt(y,10);m=parseInt(m,10);d=parseInt(d,10);
  if(!(y>=2000&&y<=2100)||!(m>=1&&m<=12)||!(d>=1&&d<=31))return '';
  var t=new Date(Date.UTC(y,m-1,d));
  if(t.getUTCFullYear()!==y||t.getUTCMonth()!==m-1||t.getUTCDate()!==d)return '';
  return y+'-'+('0'+m).slice(-2)+'-'+('0'+d).slice(-2);
 }
 function dmyCell(d){
  var iso=String((d&&d.date)||'').slice(0,10);
  var y=iso?iso.slice(0,4):String(new Date().getFullYear());
  var m=iso?String(parseInt(iso.slice(5,7),10)):'';
  var dd=iso?String(parseInt(iso.slice(8,10),10)):'';
  var sel='<option value="">—</option>'+MNAR.map(function(n,k){var v=String(k+1);return '<option value="'+v+'"'+(m===v?' selected':'')+'>'+n+'</option>'}).join('');
  return '<div class="svy_dmy" style="display:flex;gap:6px;align-items:flex-end">'+
   '<div style="flex:0 0 72px"><label style="font-size:11px;color:#5a6b85;display:block;margin-bottom:3px">اليوم</label>'+
    '<input type="number" inputmode="numeric" min="1" max="31" class="svy_dd" value="'+dd+'" placeholder="1" style="width:100%;padding:9px 4px;text-align:center;font-size:15px;font-weight:700"></div>'+
   '<div style="flex:1 1 104px;min-width:96px"><label style="font-size:11px;color:#5a6b85;display:block;margin-bottom:3px">الشهر</label>'+
    '<select class="svy_mm" style="width:100%;padding:9px 4px;font-size:15px;font-weight:700">'+sel+'</select></div>'+
   '<div style="flex:0 0 84px"><label style="font-size:11px;color:#5a6b85;display:block;margin-bottom:3px">السنة</label>'+
    '<input type="number" inputmode="numeric" min="2000" max="2100" class="svy_yy" value="'+y+'" style="width:100%;padding:9px 4px;text-align:center;font-size:15px;font-weight:700"></div>'+
   '</div>'+
   '<input type="hidden" class="svy_dt" value="'+iso+'">'+
   '<div class="svy_derr" style="display:none;font-size:12.5px;font-weight:700;color:#a42222;background:#fdeaea;border-radius:8px;padding:6px 9px;margin-top:6px;line-height:1.5"></div>';
 }
 function syncDMY(row){
  var dd=row.querySelector('.svy_dd'),mm=row.querySelector('.svy_mm'),yy=row.querySelector('.svy_yy'),hid=row.querySelector('.svy_dt'),err=row.querySelector('.svy_derr');
  var iso=isoOf(yy.value,mm.value,dd.value);
  hid.value=iso;
  if(err){
   var touched=(dd.value!==''||mm.value!=='');
   if(!iso&&touched){
    var msg;
    if(!yy.value||String(yy.value).length!==4)msg='السنة لازم ٤ أرقام';
    else if(mm.value==='')msg='اختر الشهر';
    else if(dd.value==='')msg='اكتب اليوم';
    else msg='التاريخ غير موجود ('+dd.value+' '+MNAR[(parseInt(mm.value,10)||1)-1]+' '+yy.value+') — راجع اليوم أو الشهر';
    err.textContent=msg;err.style.display='block';
   }else{err.textContent='';err.style.display='none'}
  }
  return iso;
 }
 var OCAUTO=true,OCO=null,OCC=null;
 function setDMY(wrap,iso){
  if(!wrap)return '';
  iso=String(iso||'').slice(0,10);
  var dd=wrap.querySelector('.svy_dd'),mm=wrap.querySelector('.svy_mm'),yy=wrap.querySelector('.svy_yy');
  if(!dd||!mm||!yy)return '';
  dd.value=iso?String(parseInt(iso.slice(8,10),10)):'';
  mm.value=iso?String(parseInt(iso.slice(5,7),10)):'';
  yy.value=iso?iso.slice(0,4):String(new Date().getFullYear());
  return syncDMY(wrap);
 }
 function dayRow(i,d){
  d=d||{};
  return '<div class="svy_dr" data-i="'+i+'" style="border:1px solid #e4e9f5;border-radius:10px;padding:9px 10px;margin-bottom:8px;background:#fbfdff">'+
   '<div style="font-size:12px;font-weight:700;color:#0f3270;margin-bottom:6px">اليوم '+(ORD[i]||(i+1))+'</div>'+
   dmyCell(d)+
   '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">'+
   '<div style="flex:1;min-width:150px"><label style="font-size:11px;color:#5a6b85">موضوع المحاضرة</label><input class="svy_tp" value="'+esc(d.topic||'')+'" style="width:100%" placeholder="مثال: أساسيات مكافحة العدوى"></div>'+
   '<div style="flex:1;min-width:130px"><label style="font-size:11px;color:#5a6b85">اسم المحاضر</label><input class="svy_lt" value="'+esc(d.lecturer||'')+'" style="width:100%" placeholder="د. أحمد سامي"></div>'+
   '<div style="flex:0 0 96px"><label style="font-size:11px;color:#5a6b85">عدد الحضور</label><input type="number" min="0" class="svy_at" value="'+(d.att==null?'':d.att)+'" style="width:100%"></div>'+
   '</div>'+
   '<div class="svy_dpv" style="margin-top:8px;font-size:13.5px;font-weight:700;color:#0f3270;background:#e9f1fd;border:1px solid #d6e3f7;border-radius:9px;padding:7px 10px;line-height:1.5">'+esc(d.date?('التاريخ المحفوظ: '+fmtD(d.date)):'لم يُحدَّد التاريخ بعد')+'</div>'+
   '</div>';
 }
 function drawDays(n,prev){
  var host=document.getElementById('svy_days');if(!host)return;
  prev=prev||[];
  var h='';for(var i=0;i<n;i++)h+=dayRow(i,prev[i]);
  host.innerHTML=h;
  host.querySelectorAll('.svy_dr').forEach(function(row){
   row.querySelectorAll('.svy_dd,.svy_mm,.svy_yy').forEach(function(el){
    el.oninput=function(){syncDMY(row);calcDates()};
    el.onchange=function(){syncDMY(row);calcDates()};
   });
   syncDMY(row);
  });
  calcDates();
 }
 function svyPreview(inp){
  var row=inp&&inp.closest?inp.closest('.svy_dr'):null;
  var box=row?row.querySelector('.svy_dpv'):null;if(!box)return;
  var v=String(inp.value||'').slice(0,10);
  box.textContent=v?('التاريخ المحفوظ: '+fmtD(v)):'لم يُحدَّد التاريخ بعد';
 }
 function calcDates(){
  var ins=[].slice.call(document.querySelectorAll('#svy_days .svy_dt'));
  ins.forEach(svyPreview);
  var ds=ins.map(function(i){return i.value}).filter(Boolean).sort();
  var box=document.getElementById('svy_when');if(!box)return;
  if(!ds.length){box.textContent='حدّد تواريخ الأيام لحساب مدة فتح الاستبيان.';return}
  var last=ds[ds.length-1];
  if(OCAUTO&&OCO&&OCC){setDMY(OCO,last);setDMY(OCC,isoAdd(last,1))}
  var oIso=OCO?(OCO.querySelector('.svy_dt').value||''):'',cIso=OCC?(OCC.querySelector('.svy_dt').value||''):'';
  if(oIso&&cIso)box.textContent=(OCAUTO?'يُفتح بعد آخر يوم: ':'يُفتح: ')+fmtD(oIso)+' · ويُغلق '+(OCAUTO?'في اليوم التالي: ':'في: ')+fmtD(cIso);
  else box.textContent='حدّد تاريخ الفتح وتاريخ الإغلاق.';
  var wn=document.getElementById('svy_warn');
  var mo={};ds.forEach(function(d){mo[String(d).slice(0,7)]=1});
  if(wn){
   if(Object.keys(mo).length>1){wn.style.display='block';wn.textContent='تنبيه: تواريخ الأيام في شهور مختلفة ('+ds.map(fmtD).join(' · ')+'). راجع إن اليوم والشهر مكتوبين صح.'}
   else{wn.style.display='none';wn.textContent=''}
  }
 }
 function openForm(sv){
  sv=sv||{};
  var days=(sv.days&&sv.days.length)?sv.days:[{},{},{}];
  var fac=(sv.facility!=null&&sv.facility!=='')?sv.facility:((typeof me!=='undefined'&&me&&typeof facName==='function')?facName(me.facility_id):'');
  var _di=days.map(function(d){return String((d&&d.date)||'').slice(0,10)}).filter(Boolean).sort();
  var _last=_di.length?_di[_di.length-1]:'';
  var _defO=_last,_defC=_last?isoAdd(_last,1):'';
  var _svO=String(sv.opens_on||'').slice(0,10),_svC=String(sv.closes_on||'').slice(0,10);
  OCAUTO=(!_svO||_svO===_defO)&&(!_svC||_svC===_defC);
  var ocO=_svO||_defO,ocC=_svC||_defC;
  openModal('<h3>'+(sv.id?'تعديل استبيان الدورة':'استبيان دورة تدريبية جديد')+'</h3>'+
   '<div class="f"><label>اسم الدورة التدريبية</label><input id="svy_title" value="'+esc(sv.title||'')+'" placeholder="مثال: دورة مكافحة العدوى وسلامة المرضى"></div>'+
   '<div class="f"><label>جهة العمل</label><input id="svy_fac" value="'+esc(fac)+'" placeholder="اسم المنشأة"></div>'+
   '<div class="f"><label>عدد أيام التدريب</label><select id="svy_n">'+
    [1,2,3,4,5,6,7].map(function(n){return '<option value="'+n+'"'+(days.length===n?' selected':'')+'>'+n+'</option>'}).join('')+'</select></div>'+
   '<div style="font-size:12px;color:#5a6b85;margin:6px 0 8px">لكل يوم: التاريخ وموضوع المحاضرة واسم المحاضر. عدد الحضور يُكتب يدويًا لكل يوم.</div>'+
   '<div id="svy_days"></div>'+
   '<div style="margin:10px 0 6px;font-size:12.5px;font-weight:700;color:#0f3270">مدة فتح الاستبيان</div>'+
   '<div style="display:flex;gap:8px;flex-wrap:wrap">'+
    '<div style="flex:1 1 150px"><label style="font-size:11px;color:#5a6b85;display:block;margin-bottom:3px">يفتح من</label><div id="svy_oc_open">'+dmyCell({date:ocO})+'</div></div>'+
    '<div style="flex:1 1 150px"><label style="font-size:11px;color:#5a6b85;display:block;margin-bottom:3px">يقفل في</label><div id="svy_oc_close">'+dmyCell({date:ocC})+'</div></div>'+
   '</div>'+
   '<div id="svy_oc_hint" style="font-size:11.5px;color:#5a6b85;margin-top:5px;line-height:1.6"></div>'+
   '<div class="note" id="svy_when" style="font-size:13.5px;font-weight:700;color:#0f3270;background:#f2f6fc;border-radius:10px;padding:10px 12px;margin:8px 0;line-height:1.6"></div>'+
   '<div class="note" id="svy_warn" style="display:none;font-size:13.5px;font-weight:700;color:#8a6100;background:#fff5e0;border:1px solid #f0dca8;border-radius:10px;padding:10px 12px;margin:0 0 8px;line-height:1.6"></div>'+
   '<div class="err" id="svy_err"></div>'+
   '<button class="btn gold" id="svy_save">حفظ الاستبيان</button>');
  drawDays(days.length,days);
  OCO=document.getElementById('svy_oc_open');OCC=document.getElementById('svy_oc_close');
  var ocHint=document.getElementById('svy_oc_hint');
  function paintOCHint(){if(ocHint)ocHint.textContent=OCAUTO?'الافتراضي: يفتح بعد آخر يوم تدريبي ويقفل في اليوم التالي. غيّر التاريخين لو عايز مدة مختلفة.':'مدة مفتوحة يدويًا — الحفظ هيستخدم التاريخين اللي فوق.'}
  [OCO,OCC].forEach(function(w){
   if(!w)return;
   w.querySelectorAll('.svy_dd,.svy_mm,.svy_yy').forEach(function(el){
    el.oninput=function(){OCAUTO=false;paintOCHint();syncDMY(w);calcDates()};
    el.onchange=function(){OCAUTO=false;paintOCHint();syncDMY(w);calcDates()};
   });
   syncDMY(w);
  });
  paintOCHint();
  calcDates();
  var nSel=document.getElementById('svy_n');
  nSel.onchange=function(){
   var cur=[].slice.call(document.querySelectorAll('.svy_dr')).map(function(r){
    return {date:r.querySelector('.svy_dt').value,topic:r.querySelector('.svy_tp').value,lecturer:r.querySelector('.svy_lt').value,att:r.querySelector('.svy_at').value};
   });
   drawDays(parseInt(nSel.value,10)||1,cur);
  };
  document.getElementById('svy_save').onclick=async function(){
   var er=document.getElementById('svy_err'),btn=this;
   var title=(document.getElementById('svy_title').value||'').trim();
   if(!title){er.textContent='اكتب اسم الدورة';return}
   var rows=[].slice.call(document.querySelectorAll('.svy_dr'));
   var out=[];
   for(var i=0;i<rows.length;i++){
    var r=rows[i],d=syncDMY(r),tp=(r.querySelector('.svy_tp').value||'').trim(),lt=(r.querySelector('.svy_lt').value||'').trim(),at=r.querySelector('.svy_at').value;
    if(!d){er.textContent='حدّد تاريخ اليوم '+(ORD[i]||(i+1))+' (يوم / شهر / سنة)';return}
    if(!tp||!lt){er.textContent='أكمل بيانات اليوم '+(ORD[i]||(i+1))+': موضوع المحاضرة واسم المحاضر';return}
    out.push({n:i+1,date:d,topic:tp,lecturer:lt,att:at===''?null:parseInt(at,10)});
   }
   var bad=out.filter(function(x){return !/^\d{4}-\d{2}-\d{2}$/.test(String(x.date))});
   if(bad.length){er.textContent='صيغة التاريخ غير صحيحة في اليوم '+(ORD[bad[0].n-1]||bad[0].n);return}
   var mo={};out.forEach(function(x){mo[x.date.slice(0,7)]=1});
   if(Object.keys(mo).length>1){
    var okGo=await window.PSM_UI.ask('التواريخ اللي هتُحفظ: '+out.map(function(x){return fmtD(x.date)}).join(' · ')+'. أيام الدورة في شهور مختلفة، فتأكد إن اليوم والشهر مش مكتوبين بالعكس قبل الحفظ.','no','التواريخ صحيحة','رجوع');
    if(!okGo)return;
   }
   var last=out.map(function(d){return d.date}).sort().pop();
   var oIso=syncDMY(document.getElementById('svy_oc_open')),cIso=syncDMY(document.getElementById('svy_oc_close'));
   if(!oIso||!cIso){er.textContent='حدّد تاريخ الفتح وتاريخ الإغلاق (يوم / شهر / سنة)';return}
   if(oIso>cIso){er.textContent='تاريخ الفتح لازم يكون قبل تاريخ الإغلاق';return}
   var p={id:sv.id||null,title:title,facility:(document.getElementById('svy_fac').value||'').trim(),days:out,opens_on:oIso,closes_on:cIso};
   btn.disabled=true;er.textContent='';
   var res=await sb.rpc('sv_save',{p:p});
   btn.disabled=false;
   if(res.error||!res.data||res.data.state!=='ok'){er.textContent=saveErr(res.error||{message:'تعذر الحفظ'});return}
   closeModal();PAGES.svy();
  };
 }
 function svAgg(rows){
  var map={},overall=[],ap={},ben=[],imp=[];
  rows.forEach(function(r){
   var a=(r&&r.answers)||{};
   var ds=Array.isArray(a.days)?a.days:[];
   ds.forEach(function(x,i){
    var o=map[i]||(map[i]={n:i+1,c:0,content:0,lect:0,inter:0,order:0,avg:0,notes:[]});
    o.c++;
    o.content+=num(x.content,0);o.lect+=num(x.lect,0);o.inter+=num(x.inter,0);o.order+=num(x.order,0);
    o.avg+=(num(x.content,0)+num(x.lect,0)+num(x.inter,0)+num(x.order,0))/4;
    if(x&&x.note)o.notes.push(String(x.note));
   });
   if(a.overall)overall.push(num(a.overall,0));
   if(a.apply)ap[a.apply]=(ap[a.apply]||0)+1;
   if(a.benefit)ben.push(String(a.benefit));
   if(a.improve)imp.push(String(a.improve));
  });
  var dl=Object.keys(map).map(function(k){return map[k]}).sort(function(a,b){return a.n-b.n});
  var mean=function(f){return dl.length?dl.reduce(function(t,x){return t+f(x)},0)/dl.length:null};
  return {n:rows.length,days:dl,
   overall:overall.length?overall.reduce(function(a,b){return a+b},0)/overall.length:null,
   apply:ap,benefit:ben,improve:imp};
 }
 function svDayAvg(r){
  var a=(r&&r.answers)||{},ds=Array.isArray(a.days)?a.days:[];
  if(!ds.length)return null;
  var t=ds.reduce(function(s,x){return s+(num(x.content,0)+num(x.lect,0)+num(x.inter,0)+num(x.order,0))/4},0);
  var v=t/ds.length;
  return isFinite(v)?v:null;
 }
 function svDate(v){
  var s=String(v==null?'':v).slice(0,10),p=s.split('-');
  if(p.length===3&&p[0].length===4){var mi=parseInt(p[1],10);return parseInt(p[2],10)+' '+(MNAR[mi-1]||'')+' '+p[0]}
  return s||'—';
 }
 function svFacOf(r){return String((r&&r.facility)||'').trim()}
 function svBody(d,rr,meta,hasRows,cur){
  var h='';
  if(!hasRows){
   h+='<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-bottom:12px">'+
    '<div class="card" style="margin:0;text-align:center;padding:10px"><b style="font-size:20px;color:#0f3270">'+(d.n||0)+'</b><div style="font-size:11px;color:#5a6b85">عدد التقييمات</div></div>'+
    '<div class="card" style="margin:0;text-align:center;padding:10px"><b style="font-size:20px;color:#1c7a44">'+r1(d.overall)+'</b><div style="font-size:11px;color:#5a6b85">التقييم العام (من 5)</div></div></div>';
   h+='<div class="card" style="margin:0 0 12px;overflow:auto"><table class="t svy_t"><thead><tr><th>اليوم</th><th>التقييمات</th><th>المحتوى</th><th>المحاضر</th><th>التفاعل</th><th>الانتظام</th><th>تقييم اليوم</th></tr></thead><tbody>';
   (d.days||[]).forEach(function(x){
    var m=meta.find(function(y){return +y.n===+x.n})||{};
    h+='<tr><td data-l="اليوم">'+esc(m.date?fmtD(m.date):('اليوم '+x.n))+'</td><td data-l="التقييمات">'+x.count+'</td><td data-l="المحتوى">'+r1(num(x.content))+'</td><td data-l="المحاضر">'+r1(num(x.lect))+'</td><td data-l="التفاعل">'+r1(num(x.inter))+'</td><td data-l="الانتظام">'+r1(num(x.order))+'</td><td data-l="تقييم اليوم"><b>'+r1(num(x.avg))+'</b></td></tr>';
   });
   h+='</tbody></table></div>';
   return h;
  }
  var a=svAgg(rr);
  h+='<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-bottom:12px">'+
   '<div class="card" style="margin:0;text-align:center;padding:10px"><b style="font-size:20px;color:#0f3270">'+a.n+'</b><div style="font-size:11px;color:#5a6b85">'+(cur?'ردود هذه المنشأة':'عدد الردود')+'</div></div>'+
   '<div class="card" style="margin:0;text-align:center;padding:10px"><b style="font-size:20px;color:#1c7a44">'+r1(a.overall)+'</b><div style="font-size:11px;color:#5a6b85">التقييم العام (من 5)</div></div></div>';
  h+='<div class="card" style="margin:0 0 12px;overflow:auto"><table class="t svy_t"><thead><tr><th>اليوم</th><th>التقييمات</th><th>المحتوى</th><th>المحاضر</th><th>التفاعل</th><th>الانتظام</th><th>تقييم اليوم</th></tr></thead><tbody>';
  a.days.forEach(function(x){
   var m=meta.find(function(y){return +y.n===+x.n})||{};
   h+='<tr><td data-l="اليوم">'+esc(m.date?fmtD(m.date):('اليوم '+x.n))+'</td><td data-l="التقييمات">'+x.c+'</td><td data-l="المحتوى">'+r1(x.content/x.c)+'</td><td data-l="المحاضر">'+r1(x.lect/x.c)+'</td><td data-l="التفاعل">'+r1(x.inter/x.c)+'</td><td data-l="الانتظام">'+r1(x.order/x.c)+'</td><td data-l="تقييم اليوم"><b>'+r1(x.avg/x.c)+'</b></td></tr>';
  });
  h+='</tbody></table></div>';
  var ap=a.apply||{};
  h+='<div class="card" style="margin:0 0 12px"><b style="font-size:13px;color:#0f3270">مدى الاستفادة والتطبيق في العمل</b><div style="font-size:13px;margin-top:6px">نعم: '+(ap['نعم']||0)+' · جزئيًا: '+(ap['جزئيًا']||0)+' · لا: '+(ap['لا']||0)+'</div></div>';
  h+='<div class="card" style="margin:0 0 12px;overflow:auto"><b style="font-size:13px;color:#0f3270">الردود</b><table class="t svy_t" style="margin-top:8px"><thead><tr><th>الاسم</th><th>المنشأة</th><th>تاريخ الإرسال</th><th>التقييم العام</th><th>متوسط الأيام</th></tr></thead><tbody>';
  rr.slice().sort(function(x,y){return svFacOf(x).localeCompare(svFacOf(y),'ar')||String(x.name||'').localeCompare(String(y.name||''),'ar')}).forEach(function(r){
   var ov=(r.answers&&r.answers.overall)?r1(num(r.answers.overall)):'—';
   h+='<tr><td data-l="الاسم">'+esc(r.name||'—')+'</td><td data-l="المنشأة">'+esc(svFacOf(r)||'—')+'</td><td data-l="تاريخ الإرسال">'+esc(svDate(r.on))+'</td><td data-l="التقييم العام">'+ov+'</td><td data-l="متوسط الأيام">'+r1(svDayAvg(r))+'</td></tr>';
  });
  h+='</tbody></table></div>';
  h+='<div class="card" style="margin:0 0 12px"><b style="font-size:13px;color:#0f3270">أهم أوجه الاستفادة</b>'+(a.benefit.length?a.benefit.map(function(x){return '<div style="font-size:12px;background:#f7faff;border-radius:9px;padding:7px 9px;margin-top:6px">'+esc(x)+'</div>'}).join(''):'<div style="font-size:12px;color:#889;margin-top:6px">لا توجد</div>')+'</div>';
  h+='<div class="card" style="margin:0 0 12px"><b style="font-size:13px;color:#0f3270">ملاحظات ومقترحات لتطوير الدورة</b>'+(a.improve.length?a.improve.map(function(x){return '<div style="font-size:12px;background:#f7faff;border-radius:9px;padding:7px 9px;margin-top:6px">'+esc(x)+'</div>'}).join(''):'<div style="font-size:12px;color:#889;margin-top:6px">لا توجد</div>')+'</div>';
  var nt=[];
  a.days.forEach(function(x){var m=meta.find(function(y){return +y.n===+x.n})||{};(x.notes||[]).forEach(function(s){nt.push({d:fmtD(m.date)||('اليوم '+x.n),s:s})})});
  h+='<div class="card" style="margin:0 0 12px"><b style="font-size:13px;color:#0f3270">ملاحظات المشاركين على أيام الدورة</b>'+(nt.length?nt.map(function(o){return '<div style="font-size:12px;background:#f7faff;border-radius:9px;padding:7px 9px;margin-top:6px"><b style="color:#0f3270">'+esc(o.d)+':</b> '+esc(o.s)+'</div>'}).join(''):'<div style="font-size:12px;color:#889;margin-top:6px">لا توجد</div>')+'</div>';
  return h;
 }
 function resultsModal(d,rows){
  var meta=(d.days_meta||[]);
  rows=rows||[];
  var hasRows=rows.length>0;
  var facs=[];
  rows.forEach(function(r){var f=svFacOf(r);if(f&&facs.indexOf(f)<0)facs.push(f)});
  facs.sort(function(a,b){return a.localeCompare(b,'ar')});
  var h='<h3>نتائج استبيان: '+esc(d.title||'دورة تدريبية')+'</h3>';
  h+='<div style="font-size:12px;color:#5a6b85;margin-bottom:10px">تُحسب النتائج من ردود المشاركين المسجّلة بالاسم والمنشأة.'+(hasRows?' يمكن الفلترة حسب المنشأة، والتصدير يشمل بيانات كل رد.':'')+'</div>';
  if(facs.length){
   h+='<div class="card" style="margin:0 0 12px;padding:10px"><label for="svy_facf" style="font-size:12px;color:#5a6b85;display:block;margin-bottom:5px">المنشأة</label><select id="svy_facf" style="width:100%;padding:9px 10px;font-size:14px;font-weight:700;border:1px solid #cdd8e8;border-radius:10px;background:#fbfdff"><option value="">كل المنشآت ('+rows.length+' رد)</option>'+
    facs.map(function(f){var c=rows.filter(function(r){return svFacOf(r)===f}).length;return '<option value="'+esc(f)+'">'+esc(f)+' ('+c+')</option>'}).join('')+'</select></div>';
  }
  h+='<div id="svy_body"></div>';
  h+='<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn gold" id="svy_x">تصدير Excel</button><button class="btn" id="svy_p">طباعة / PDF</button><button class="btn ghost" id="svy_cl">إغلاق</button></div>';
  openModal(h);
  var cur='';
  var body=function(){
   var rr=cur?rows.filter(function(r){return svFacOf(r)===cur}):rows;
   document.getElementById('svy_body').innerHTML=svBody(d,rr,meta,hasRows,cur);
  };
  var sel=document.getElementById('svy_facf');
  if(sel)sel.onchange=function(){cur=sel.value;body()};
  body();
  document.getElementById('svy_cl').onclick=closeModal;
  document.getElementById('svy_x').onclick=async function(){try{await loadXlsx()}catch(e){alert((e&&e.message)||'تعذر تحميل مكتبة Excel — تحقق من الإنترنت');return}exportXlsx(d,rows,cur)};
  document.getElementById('svy_p').onclick=function(){svPrint(d,rows,cur,meta)};
 }
 function svPick(rows,cur){return cur?rows.filter(function(r){return svFacOf(r)===cur}):rows}
 /* ===== تقرير استبيان الدورة التدريبية: حساب موحّد + PDF + Excel ===== */
 var SV_ITEMS=[['content','وضوح المحتوى وفائدته'],['lect','وضوح شرح المحاضر'],['inter','تفاعل المحاضر والإجابة على الأسئلة'],['order','انتظام اليوم التدريبي']];
 var SV_ORD=['الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن'];
 function svPct(m,raw){var v=(raw===null||raw===undefined)?m:raw;return (v===null||v===undefined||isNaN(v))?'—':((v/5*100).toFixed(1))+'%'}
 function sv2(v){return (v===null||v===undefined||isNaN(v))?'—':Number(v).toFixed(2)}
 function svStars(dist){var o=[];[5,4,3,2,1].forEach(function(k){if(dist[k])o.push(k+' ★ '+dist[k])});return o.length?o.join(' · '):'—'}
 function svDayAr(i){return 'اليوم '+(SV_ORD[i]||(i+1))}
 function svRep(d,rows,meta){
  var rr=rows||[];
  var days=(meta&&meta.length)?meta.length:0;
  if(!days&&rr.length){var a0=rr[0].answers||{};days=Array.isArray(a0.days)?a0.days.length:0}
  if(!days)days=(d&&d.days&&d.days.length)?d.days.length:1;
  var per=[],sumAll=0,cntAll=0;
  for(var i=0;i<days;i++){
   var o={n:i+1,items:[],sum:0,cnt:0};
   SV_ITEMS.forEach(function(it){
    var dist={5:0,4:0,3:0,2:0,1:0},sm=0,c=0;
    rr.forEach(function(r){
     var a=r.answers||{};var ds=Array.isArray(a.days)?a.days:[];var dd=ds[i];var v=dd?Number(dd[it[0]]):NaN;
     if(v>=1&&v<=5){dist[v]=(dist[v]||0)+1;sm+=v;c++}
    });
    var m=c?Math.round(sm/c*100)/100:null;
    o.items.push({k:it[0],label:it[1],dist:dist,mean:m,cnt:c,raw:c?sm/c:null});
    if(m!==null){o.sum+=(c?sm/c:0);o.cnt++;sumAll+=(c?sm/c:0);cntAll++}
   });
   o.rawAvg=o.cnt?o.sum/o.cnt:null;
   o.avg=o.cnt?Math.round(o.sum/o.cnt*100)/100:null;
   per.push(o);
  }
  var oDist={5:0,4:0,3:0,2:0,1:0},os=0,oc=0;
  var itemsRaw=cntAll?sumAll/cntAll:null;
  rr.forEach(function(r){var v=Number((r.answers||{}).overall);if(v>=1&&v<=5){oDist[v]++;os+=v;oc++}});
  var ap={yes:0,part:0,no:0};
  rr.forEach(function(r){var a=String((r.answers||{}).apply||'');if(a==='نعم')ap.yes++;else if(a==='جزئيًا'||a==='جزئيا')ap.part++;else if(a==='لا')ap.no++});
  var notes=[],facs=[],parts=[];
  rr.forEach(function(r){
   var nm=String(r.name||'').trim(),f=svFacOf(r);
   if(f&&facs.indexOf(f)<0)facs.push(f);
   parts.push({name:nm,fac:f,on:r.on});
   var a=r.answers||{};
   (Array.isArray(a.days)?a.days:[]).forEach(function(y,i){
    var t=String((y&&y.note)||'').trim();
    if(t&&t!=='لايوجد')notes.push({day:'يوم '+(i+1),axis:'ملاحظة عامة',text:t,name:nm,fac:f});
   });
   var b=String(a.benefit||'').trim();
   if(b&&b!=='لايوجد')notes.push({day:'—',axis:'أوجه الاستفادة',text:b,name:nm,fac:f});
   var im=String(a.improve||'').trim();
   if(im&&im!=='لايوجد')notes.push({day:'—',axis:'مقترحات',text:im,name:nm,fac:f});
  });
  facs.sort(function(a,b){return String(a).localeCompare(String(b),'ar')});
  parts.sort(function(a,b){return String(a.name).localeCompare(String(b.name),'ar')});
  return {n:rr.length,dayCount:days,days:per,itemsMean:cntAll?Math.round(sumAll/cntAll*100)/100:null,itemsRaw:itemsRaw,
   overall:oc?Math.round(os/oc*100)/100:null,overallRaw:oc?os/oc:null,oDist:oDist,apply:ap,notes:notes,facs:facs,parts:parts,meta:meta||[]};
 }
 function svMetaOf(rep,d,n){var m=(rep.meta||[]).filter(function(x){return +x.n===+n})[0];return m||((d.days||[]).filter(function(x){return +x.n===+n})[0])||{}}
 function svHiLo(rep){
  var all=[];
  rep.days.forEach(function(pd){pd.items.forEach(function(it){if(it.mean!==null)all.push({day:pd.n,label:it.label,mean:it.mean,raw:it.raw})})});
  if(!all.length)return null;
  var hi=all[0],lo=all[0];
  all.forEach(function(x){if(x.mean>hi.mean)hi=x;if(x.mean<lo.mean)lo=x});
  return {hi:hi,lo:lo};
 }
 function svPages(rep,d,cur,LG){
  var title=String(d.title||'دورة تدريبية');
  var facLine=cur||'كل المنشآت';
  var foot='إدارة سلامة المرضى بمطروح — تقرير استبيان الدورة التدريبية «'+title+'» — '+(new Date()).toLocaleDateString('ar-EG',{day:'numeric',month:'long',year:'numeric'});
  var head='<div class="xh"><img src="'+LG.dept+'"><div class="t">محافظة مطروح<br>مديرية الشئون الصحية<br>إدارة سلامة المرضى</div><img src="'+LG.dir+'"></div>';
  var pages=[];
  /* ---------- صفحة 1: الغلاف والملخص ---------- */
  var p1=head+'<div class="xb"><b>تقرير نتائج استبيان الدورة التدريبية «'+xrEsc(title)+'»</b><span>تقييم المشاركين لأيام الدورة ومدى الاستفادة والتطبيق · التاريخ: '+(new Date()).toLocaleDateString('ar-EG',{day:'numeric',month:'long',year:'numeric'})+'</span></div>';
  p1+='<h3 class="xs">بيانات الدورة</h3><table class="xt xt-lg"><tbody>';
  p1+='<tr><th style="width:26%">اسم الدورة</th><td style="width:24%;font-weight:700">'+xrEsc(title)+'</td><th style="width:26%">عدد أيام الدورة</th><td>'+rep.dayCount+' أيام</td></tr>';
  p1+='<tr><th>الجهة المنظمة</th><td>إدارة سلامة المرضى بمطروح — مديرية الشئون الصحية بمطروح</td><th>عدد الردود</th><td style="font-weight:700">'+rep.n+' ردًّا</td></tr>';
  p1+='<tr><th>عدد الجهات المشاركة</th><td>'+rep.facs.length+' جهة</td><th>النطاق</th><td>'+xrEsc(facLine)+'</td></tr>';
  p1+='</tbody></table>';
  p1+='<h3 class="xs">ملخص النتائج</h3><div class="xk xk-lg">'
   +'<div class="g"><b>'+sv2(rep.overall)+'</b><span>التقييم العام للدورة (من 5)<br>'+svPct(rep.overall,rep.overallRaw)+'</span></div>'
   +'<div><b>'+sv2(rep.itemsMean)+'</b><span>متوسط بنود التقييم ('+(rep.dayCount*4)+' بندًا)<br>'+svPct(rep.itemsMean,rep.itemsRaw)+'</span></div>'
   +'<div><b>'+rep.apply.yes+'</b><span>أفادوا بالاستفادة الكاملة من '+rep.n+'<br>'+(rep.n?Math.round(rep.apply.yes/rep.n*100):0)+'%</span></div>'
   +'<div><b>'+rep.notes.length+'</b><span>ملاحظات ومقترحات مفتوحة<br>مكتوبة بالاسم والجهة</span></div></div>';
  p1+='<h3 class="xs">متوسطات أيام الدورة</h3><table class="xt xt-lg"><thead><tr><th style="width:40%">اليوم</th><th style="width:30%">المتوسط (من 5)</th><th>النسبة</th></tr></thead><tbody>';
  rep.days.forEach(function(pd){p1+='<tr><td style="font-weight:700">'+svDayAr(pd.n-1)+'</td><td style="font-weight:700">'+sv2(pd.avg)+'</td><td>'+svPct(pd.avg,pd.rawAvg)+'</td></tr>'});
  p1+='</tbody></table>';
  var hl=svHiLo(rep);
  p1+='<h3 class="xs">أبرز ما تعكسه النتائج</h3><div class="xbul">';
  if(hl){
   p1+='<div>• أعلى بند في التقييم: '+xrEsc(hl.hi.label)+' في '+svDayAr(hl.hi.day-1)+' بمتوسط '+sv2(hl.hi.mean)+' ('+svPct(hl.hi.mean,hl.hi.raw)+').</div>';
   p1+='<div>• أقل بند: '+xrEsc(hl.lo.label)+' في '+svDayAr(hl.lo.day-1)+' بمتوسط '+sv2(hl.lo.mean)+' ('+svPct(hl.lo.mean,hl.lo.raw)+')، والفارق بينهما '+(Math.round((hl.hi.raw-hl.lo.raw)*100)/100)+' درجة.</div>';
  }
  p1+='<div>• متوسطات الأيام: '+rep.days.map(function(x){return svDayAr(x.n-1)+' '+sv2(x.avg)}).join(' · ')+'.</div>';
  p1+='<div>• مدى الاستفادة والتطبيق: نعم '+rep.apply.yes+' ('+(rep.n?Math.round(rep.apply.yes/rep.n*100):0)+'%) · جزئيًا '+rep.apply.part+' ('+(rep.n?Math.round(rep.apply.part/rep.n*100):0)+'%) · لا '+rep.apply.no+'.</div>';
  p1+='</div>';
  p1+='<h3 class="xs">مدى الاستفادة والتطبيق في العمل</h3><table class="xt xt-lg"><thead><tr><th>الإجابة</th><th>العدد</th><th>النسبة</th></tr></thead><tbody>'
   +'<tr><td style="font-weight:700">نعم</td><td>'+rep.apply.yes+'</td><td>'+(rep.n?((rep.apply.yes/rep.n*100).toFixed(1)):0)+'%</td></tr>'
   +'<tr><td style="font-weight:700">جزئيًا</td><td>'+rep.apply.part+'</td><td>'+(rep.n?((rep.apply.part/rep.n*100).toFixed(1)):0)+'%</td></tr>'
   +'<tr><td style="font-weight:700">لا</td><td>'+rep.apply.no+'</td><td>'+(rep.n?((rep.apply.no/rep.n*100).toFixed(1)):0)+'%</td></tr>'
   +'</tbody></table>';
  p1+='<div class="xnote xnote-b">منهجية الاحتساب: التقييم على مقياس من 5 درجات. المتوسط = مجموع الدرجات ÷ عدد الردود. النسبة = المتوسط ÷ 5. متوسط اليوم = متوسط بنوده الأربعة. المتوسط العام لبنود التقييم = متوسط كل البنود في كل الأيام. الملاحظات معروضة كما وردت دون تصحيح لغوي.</div>';
  p1+='<div class="xf"><span>'+xrEsc(foot)+'</span><span>1</span></div>';
  pages.push('<div class="pdfpage">'+p1+'</div>');
  /* ---------- صفحة 2: المتوسطات حسب الأيام ---------- */
  var p2=head+'<div class="xb"><b>المتوسطات حسب أيام الدورة</b><span>'+xrEsc(title)+' — '+rep.n+' ردًّا</span></div>';
  p2+='<table class="xt xt-lg"><thead><tr><th style="width:30%">البند</th><th style="width:12%">المتوسط (من 5)</th><th style="width:12%">النسبة</th><th>توزيع الإجابات</th></tr></thead><tbody>';
  rep.days.forEach(function(pd){
   p2+='<tr><th colspan="4" style="background:#eef3fa;text-align:center">'+svDayAr(pd.n-1)+'</th></tr>';
   pd.items.forEach(function(it){
    p2+='<tr><td style="text-align:right;font-weight:700">'+xrEsc(it.label)+'</td><td>'+sv2(it.mean)+'</td><td>'+svPct(it.mean,it.raw)+'</td><td style="font-size:10px">'+svStars(it.dist)+'</td></tr>';
   });
   p2+='<tr style="background:#fbfdff"><td style="text-align:right;font-weight:700">متوسط '+svDayAr(pd.n-1)+'</td><td style="font-weight:700">'+sv2(pd.avg)+'</td><td style="font-weight:700">'+svPct(pd.avg,pd.rawAvg)+'</td><td>—</td></tr>';
  });
  p2+='<tr style="background:#eef3fa"><td style="text-align:right;font-weight:700">المتوسط العام لبنود التقييم ('+(rep.dayCount*4)+' بندًا)</td><td style="font-weight:700">'+sv2(rep.itemsMean)+'</td><td style="font-weight:700">'+svPct(rep.itemsMean,rep.itemsRaw)+'</td><td>—</td></tr>';
  p2+='<tr style="background:#eef3fa"><td style="text-align:right;font-weight:700">التقييم العام للدورة</td><td style="font-weight:700">'+sv2(rep.overall)+'</td><td style="font-weight:700">'+svPct(rep.overall,rep.overallRaw)+'</td><td style="font-size:10px">'+svStars(rep.oDist)+'</td></tr>';
  p2+='</tbody></table>';
  p2+='<div class="xf"><span>'+xrEsc(foot)+'</span><span>2</span></div>';
  pages.push('<div class="pdfpage">'+p2+'</div>');
  /* ---------- صفحة 3: الملاحظات ---------- */
  var p3=head+'<div class="xb"><b>الملاحظات المكتوبة كما وردت من المشاركين</b><span>'+rep.notes.length+' ملاحظة</span></div>';
  if(rep.notes.length){
   p3+='<table class="xt xt-lg"><thead><tr><th style="width:5%">م</th><th style="width:9%">اليوم</th><th style="width:14%">المحور</th><th>الملاحظة</th><th style="width:20%">المشارك</th><th style="width:17%">الجهة</th></tr></thead><tbody>';
   rep.notes.forEach(function(x,i){
    p3+='<tr><td>'+(i+1)+'</td><td>'+xrEsc(x.day)+'</td><td>'+xrEsc(x.axis)+'</td><td style="text-align:right">'+xrEsc(x.text)+'</td><td>'+xrEsc(x.name)+'</td><td>'+xrEsc(x.fac)+'</td></tr>';
   });
   p3+='</tbody></table><div class="xnote">النصوص أعلاه مكتوبة كما أدخلها المشاركون دون تصحيح لغوي أو تحرير.</div>';
  }else{p3+='<div class="xempty">لا توجد ملاحظات مكتوبة في هذا النطاق.</div>'}
  p3+='<div class="xf"><span>'+xrEsc(foot)+'</span><span>3</span></div>';
  pages.push('<div class="pdfpage">'+p3+'</div>');
  /* ---------- صفحة 4: المشاركون والتوقيعات ---------- */
  var p4=head+'<div class="xb"><b>المشاركون في الاستبيان ('+rep.parts.length+' مشاركًا)</b><span>'+xrEsc(facLine)+'</span></div>';
  p4+='<table class="xt xt-md"><thead><tr><th style="width:6%">م</th><th>الاسم</th><th style="width:40%">جهة العمل</th></tr></thead><tbody>';
  rep.parts.forEach(function(x,i){p4+='<tr><td>'+(i+1)+'</td><td style="text-align:right">'+xrEsc(x.name)+'</td><td style="text-align:right">'+xrEsc(x.fac)+'</td></tr>'});
  p4+='</tbody></table>';
  p4+='<div style="display:flex;gap:10px;margin-top:30px;font-size:11.5px;text-align:center">'
   +'<div style="flex:1">مسئول التدريب<div style="margin-top:34px;border-top:1px solid #445;padding-top:4px">الاسم / التوقيع</div></div>'
   +'<div style="flex:1">مدير إدارة سلامة المرضى<div style="margin-top:34px;border-top:1px solid #445;padding-top:4px">الاسم / التوقيع</div></div>'
   +'<div style="flex:1">مدير مديرية الشئون الصحية بمطروح<div style="margin-top:34px;border-top:1px solid #445;padding-top:4px">الاسم / التوقيع</div></div>'
   +'</div>';
  p4+='<div class="xf"><span>'+xrEsc(foot)+'</span><span>4</span></div>';
  pages.push('<div class="pdfpage">'+p4+'</div>');
  return pages;
 }
 async function svPdfGo(d,rows,cur){
  await window.loadPdfLibs();
  var rep=svRep(d,rows,(d.days_meta||[]));
  var tb=await window.PSM_XLSX.tbx('t','تقرير استبيان — '+String(d.title||''),'all');
  var LG={dept:xrB2U(tb.logo),dir:xrB2U(tb.logo2)};
  var html='<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>'+xrEsc(String(d.title||'تقرير استبيان'))+'</title></head><body>'+svPages(rep,d,cur,LG).join('')+'</body></html>';
  var nm=('تقرير استبيان - '+String(d.title||'دورة')).replace(/[\\/:*?"<>|]/g,' ').replace(/\s+/g,' ').trim().slice(0,60);
  await xrPdf(html,nm+'.pdf');
 }
 function svPrint(d,rows,cur,meta){
  svPdfGo(d,svPick(rows||[],cur),cur).catch(function(e){alert('تعذر تجهيز ملف PDF: '+((e&&e.message)||e))});
 }
 function svZ2(sh,addr){var c=sh&&sh[addr];if(c&&typeof c.v==='number')c.z='0.00'}
 function exportXlsx(d,rows,cur){
  try{
   var rr=svPick(rows||[],cur);
   var rep=svRep(d,rr,(d.days_meta||[]));
   var title=String(d.title||'دورة تدريبية');
   var meta=rep.meta;
   var wb=XLSX.utils.book_new();
   var s1=[['إدارة سلامة المرضى — مديرية الشئون الصحية بمطروح'],['تقرير نتائج استبيان الدورة التدريبية «'+title+'»'],
    ['التاريخ: '+(new Date()).toLocaleDateString('ar-EG',{day:'numeric',month:'long',year:'numeric'})],[],
    ['البند','القيمة','','البند','القيمة'],
    ['اسم الدورة',title,'','عدد أيام الدورة',rep.dayCount+' أيام'],
    ['النطاق',cur||'كل المنشآت','','عدد الردود',rep.n],
    ['عدد الجهات المشاركة',rep.facs.length,'','عدد الملاحظات المكتوبة',rep.notes.length],
    ['التقييم العام للدورة (من 5)',rep.overall===null?'—':rep.overall,'','متوسط بنود التقييم ('+(rep.dayCount*4)+' بندًا)',rep.itemsMean===null?'—':rep.itemsMean],
    ['النسبة من الدرجة الكاملة — العام',svPct(rep.overall,rep.overallRaw),'','النسبة من الدرجة الكاملة — البنود',svPct(rep.itemsMean,rep.itemsRaw)],
    ['','','','',''],
    ['مدى الاستفادة والتطبيق','العدد','النسبة','',''],
    ['نعم',rep.apply.yes,(rep.n?((rep.apply.yes/rep.n*100).toFixed(1)):0)+'%','',''],
    ['جزئيًا',rep.apply.part,(rep.n?((rep.apply.part/rep.n*100).toFixed(1)):0)+'%','',''],
    ['لا',rep.apply.no,(rep.n?((rep.apply.no/rep.n*100).toFixed(1)):0)+'%','',''],
    ['','','','',''],
    ['متوسطات الأيام','','','','']];
   rep.days.forEach(function(pd){s1.push([svDayAr(pd.n-1),pd.avg===null?'—':pd.avg,svPct(pd.avg,pd.rawAvg),'',''])});
   var sh1=XLSX.utils.aoa_to_sheet(s1);sh1['!cols']=[{wch:34},{wch:26},{wch:10},{wch:30},{wch:14}];
   s1.forEach(function(r,i){var k=String(r[0]||'');if(k.indexOf('التقييم العام')===0||k.indexOf('متوسط بنود')===0||k.indexOf('اليوم ')===0)svZ2(sh1,'B'+(i+1));if(String(r[3]||'').indexOf('متوسط بنود')===0)svZ2(sh1,'E'+(i+1))});
   XLSX.utils.book_append_sheet(wb,sh1,'ملخص');
   rep.days.forEach(function(pd){
    var a=[['استبيان الدورة التدريبية «'+title+'»'],['عدد الردود: '+rep.n+'  —  '+svDayAr(pd.n-1)],[],
     ['م','البند','5 نجوم','4 نجوم','3 نجوم','2 نجوم','1 نجمة','المتوسط (من 5)','النسبة']];
    pd.items.forEach(function(it,i){a.push([i+1,it.label,it.dist[5]||0,it.dist[4]||0,it.dist[3]||0,it.dist[2]||0,it.dist[1]||0,it.mean===null?'—':it.mean,svPct(it.mean,it.raw)])});
    a.push(['','متوسط '+svDayAr(pd.n-1),'','','','','',pd.avg===null?'—':pd.avg,svPct(pd.avg,pd.rawAvg)]);
    var mm=svMetaOf(rep,d,pd.n);
    if(mm&&(mm.date||mm.topic||mm.lecturer)){a.push([]);a.push(['التاريخ',svFmtDay(mm.date)||'—','الموضوع',mm.topic||'—','المحاضر',mm.lecturer||'']);}
    var sh=XLSX.utils.aoa_to_sheet(a);sh['!cols']=[{wch:5},{wch:34},{wch:9},{wch:9},{wch:9},{wch:9},{wch:9},{wch:14},{wch:10}];
    for(var _r=4;_r<=a.length;_r++)svZ2(sh,'H'+_r);
    XLSX.utils.book_append_sheet(wb,sh,svDayAr(pd.n-1));
   });
   var n1=[['الملاحظات المكتوبة كما وردت من المشاركين'],[],
    ['م','اليوم','المحور','الملاحظة','المشارك','الجهة']];
   rep.notes.forEach(function(x,i){n1.push([i+1,x.day,x.axis,x.text,x.name,x.fac])});
   var shn=XLSX.utils.aoa_to_sheet(n1);shn['!cols']=[{wch:5},{wch:10},{wch:16},{wch:60},{wch:28},{wch:28}];
   XLSX.utils.book_append_sheet(wb,shn,'الملاحظات');
   var p1=[['المشاركون في الاستبيان ('+rep.parts.length+' مشاركًا)'],[],
    ['م','الاسم','جهة العمل','التقييم العام']];
   rep.parts.forEach(function(x,i){p1.push([i+1,x.name,x.fac,''])});
   var shp=XLSX.utils.aoa_to_sheet(p1);shp['!cols']=[{wch:5},{wch:30},{wch:32},{wch:14}];
   XLSX.utils.book_append_sheet(wb,shp,'المشاركون');
   var t=title.replace(/[\\/:*?"<>|]/g,'-').replace(/\s+/g,' ').trim();
   if(t.length>55){t=t.slice(0,55);var k=t.lastIndexOf(' ');if(k>25)t=t.slice(0,k)}
   XLSX.writeFile(wb,('تقرير استبيان - '+t).replace(/[-\s]+$/,'')+'.xlsx');
  }catch(e){alert('تعذر تصدير ملف Excel: '+((e&&e.message)||e))}
 }
 function svLogo(){
  if(_svLogoP)return _svLogoP;
  _svLogoP=(async function(){
   try{
    var t=await (await fetch('sections.js',{cache:'force-cache'})).text();
    var m=t.match(/TLOGO_B64\s*=\s*'([^']+)'/);
    if(m&&m[1])return 'data:image/jpeg;base64,'+m[1];
   }catch(e){}
   return '';
  })();
  return _svLogoP;
 }
 function svQrLib(){
  if(window.qrcode)return Promise.resolve();
  if(window.__svqrP)return window.__svqrP;
  window.__svqrP=new Promise(function(res,rej){var sc=document.createElement('script');sc.src='https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js';sc.onload=function(){res()};sc.onerror=function(){window.__svqrP=null;rej(new Error('x'))};document.head.appendChild(sc)});
  return window.__svqrP;
 }
 async function svQr(url){
  await svQrLib();
  var q=qrcode(0,'H');q.addData(url);q.make();
  var n=q.getModuleCount(),S=1000,mg=4,cell=S/(n+2*mg);
  var cv=document.createElement('canvas');cv.width=cv.height=S;var x=cv.getContext('2d');
  x.fillStyle='#fff';x.fillRect(0,0,S,S);
  var gr=x.createLinearGradient(0,0,0,S);gr.addColorStop(0,'#0b2a4a');gr.addColorStop(1,'#1a6fb8');x.fillStyle=gr;
  for(var r=0;r<n;r++)for(var c=0;c<n;c++)if(q.isDark(r,c))x.fillRect(Math.floor((c+mg)*cell),Math.floor((r+mg)*cell),Math.ceil(cell),Math.ceil(cell));
  try{
   var src=await svLogo();
   if(src){
    var im=new Image();
    await new Promise(function(ok,no){im.onload=ok;im.onerror=no;im.src=src});
    var L=Math.round(S*0.24),lx=(S-L)/2;
    x.fillStyle='#fff';x.beginPath();x.arc(S/2,S/2,L/2+10,0,Math.PI*2);x.fill();
    x.save();x.beginPath();x.arc(S/2,S/2,L/2,0,Math.PI*2);x.clip();x.drawImage(im,lx,lx,L,L);x.restore();
   }
  }catch(e){}
  return cv.toDataURL('image/png');
 }
 function svQrSave(png,name){
  var a=document.createElement('a');a.href=png;a.download=name;document.body.appendChild(a);a.click();a.remove();
 }
 PAGES.svy=async function(){
  var __tok=(window.PSM_NAV?window.PSM_NAV.seq:0); /* منع كتابة صفحة قديمة بعد التنقل */
  var host=$('#main');
  host.innerHTML=title('📝 استبيانات الدورات التدريبية','<button class="btn gold" id="svy_new">+ استبيان جديد</button>')+
   '<div style="font-size:12px;color:#5a6b85;margin:0 0 10px">استبيان واحد لكل دورة تدريبية، يُفتح بعد آخر يوم ويُغلق في اليوم التالي. يُسجَّل مع كل رد اسم المشارك ومنشأته.</div>'+
   '<div id="svy_list"><div class="card">جارٍ التحميل…</div></div>';
  document.getElementById('svy_new').onclick=function(){openForm(null)};
  var r=await listSurveys();
  if(window.PSM_STALE&&window.PSM_STALE(__tok))return;
  var box=document.getElementById('svy_list');
  if(!box)return;
  if(r.err||r.state!=='ok'){box.innerHTML='<div class="card">تعذر تحميل الاستبيانات: '+esc(r.err||r.state||'')+'</div>';return}
  var items=r.items||[];
  if(!items.length){box.innerHTML='<div class="card" style="font-size:13px;color:#6b7a99">لا توجد استبيانات بعد. اضغط «+ استبيان جديد» لتسجيل دورة وأيامها ومحاضريها.</div>';return}
  box.innerHTML=items.map(function(s){
   var days=s.days||[];
   return '<div class="card" style="margin-bottom:10px">'+
    '<div style="display:flex;gap:10px;align-items:flex-start;flex-wrap:wrap">'+
     '<div style="flex:1;min-width:220px"><b style="font-size:14px;color:#0f3270">'+esc(s.title)+'</b>'+
      '<div style="font-size:12px;color:#5a6b85;margin-top:4px">'+esc(s.facility||'')+' · عدد الأيام: '+days.length+
      ' · يُفتح: '+esc(s.opens_on?fmtD(s.opens_on):'')+' · يُغلق: '+esc(s.closes_on?fmtD(s.closes_on):'')+'</div>'+
      '<div style="margin-top:6px">'+sBadge(s.state)+(s.n!=null?' <span style="font-size:12px;color:#0f3270;font-weight:700">عدد التقييمات: '+s.n+'</span>':' <span style="font-size:12px;color:#889">تُعرض النتائج بعد الإغلاق</span>')+'</div>'+
     '</div>'+
     '<div style="display:flex;flex-direction:column;align-items:center;gap:6px;min-width:136px">'+
      '<img id="svq_'+s.id+'" alt="QR" style="width:120px;height:120px;border:1px solid #e3e8f0;border-radius:10px;background:#fff">'+
      '<div style="font-size:10px;direction:ltr;word-break:break-all;color:#667;max-width:136px;text-align:center">'+esc(SVL(s.id))+'</div>'+
      '<button class="btn sm" data-qrdl="'+s.id+'">تحميل الـQR</button>'+
     '</div>'+
     '<div style="display:flex;gap:6px;flex-wrap:wrap">'+
      '<button class="btn sm" data-copy="'+s.id+'">نسخ رابط الاستبيان</button>'+
      '<button class="btn sm gold" data-res="'+s.id+'">النتائج</button>'+
      '<button class="btn sm ghost" data-edit="'+s.id+'">تعديل</button>'+
     '</div>'+
    '</div></div>';
  }).join('');
  box.querySelectorAll('[data-qrdl]').forEach(function(b){b.onclick=function(){
   var im=document.getElementById('svq_'+b.dataset.qrdl);
   var src=im?im.getAttribute('src'):'';
   if(!src||src.indexOf('data:image')!==0){alert('جارٍ إنشاء رمز QR… جرّب بعد لحظة');return}
   svQrSave(src,'QR-استبيان-'+String(b.dataset.qrdl).slice(0,8)+'.png');
  }});
  items.forEach(function(s){
   svQr(SVL(s.id)).then(function(png){var im=document.getElementById('svq_'+s.id);if(im)im.src=png}).catch(function(){});
  });
  box.querySelectorAll('[data-copy]').forEach(function(b){b.onclick=function(){copy(SVL(b.dataset.copy),b)}});
  box.querySelectorAll('[data-edit]').forEach(function(b){b.onclick=function(){
   var s=items.find(function(x){return x.id===b.dataset.edit});openForm(s);
  }});
  box.querySelectorAll('[data-res]').forEach(function(b){b.onclick=async function(){
   var s=items.find(function(x){return x.id===b.dataset.res});
   var o=b.textContent;b.disabled=true;b.textContent='جارٍ التحميل…';
   var res=await sb.rpc('sv_results',{p_id:b.dataset.res});
   var rl=await sb.rpc('sv_resp_list',{p_id:b.dataset.res});
   b.disabled=false;b.textContent=o;
   if(res.error||!res.data){alert('تعذر تحميل النتائج');return}
   var d=res.data;
   var rows=(rl&&!rl.error&&rl.data&&rl.data.state==='ok'&&Array.isArray(rl.data.items))?rl.data.items:[];
   if(d.state!=='closed'){
    openModal('<h3>نتائج استبيان: '+esc(s.title)+'</h3><div style="font-size:13px;color:#3a4a63;line-height:1.9">'+
     'الاستبيان ما زال '+(STN[d.state]||d.state)+'، ولا تُعرض النتائج ولا عدد التقييمات إلا بعد إغلاقه في '+esc(s.closes_on?fmtD(s.closes_on):'')+'.<br>'+
     'السبب: عدم إظهار العدد أثناء الفتح حتى لا يُستنتج من أرسل التقييم.</div><button class="btn ghost" onclick="closeModal()">إغلاق</button>');
    return;
   }
   resultsModal(d,rows);
  }});
 };
 /* بطاقة داخل شاشة التدريب */
 function trnActive(){
  var h=(location.hash||'').replace('#','');
  if(h==='trn')return true;
  var m=document.getElementById('main');
  return !!(m&&(m.innerText||'').indexOf('منظومة التدريب')>-1);
 }
 var busy=false;
 async function card(){
  if(busy||!trnActive())return;
  if(document.getElementById('svy_trn_card'))return;
  busy=true;
  try{
   var host=document.getElementById('main');
   if(!host){busy=false;return}
   var r=await listSurveys();
   if(r.err||r.state!=='ok'){busy=false;return}
   var items=r.items||[];
   var c=document.createElement('div');c.className='card';c.id='svy_trn_card';c.style.margin='0 0 12px';
   var line=items.length?('عدد الاستبيانات: '+items.length+' · آخر دورة: '+esc(items[0].title)):'لا يوجد استبيان بعد';
   c.innerHTML='<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">'+
    '<b style="color:#0f3270;font-size:15px">📝 الاستبيانات</b>'+
    '<span style="color:#6b7a99;font-size:12px">رابط واحد لكل دورة · يُفتح بعد آخر يوم ويُغلق في اليوم التالي</span>'+
    '<span style="margin-inline-start:auto;display:flex;gap:6px">'+
     '<button class="btn sm" id="svy_trn_go">فتح الاستبيانات</button>'+
     '<button class="btn sm gold" id="svy_trn_new">+ استبيان جديد</button>'+
    '</span></div><div style="font-size:12px;color:#5a6b85;margin-top:6px">'+line+'</div>';
   host.insertBefore(c,host.firstChild);
   document.getElementById('svy_trn_go').onclick=function(){try{go('svy')}catch(e){location.hash='svy'}};
   document.getElementById('svy_trn_new').onclick=function(){openForm(null)};
  }catch(e){}
  busy=false;
 }
 var _ct=null;
 function cardSoon(){if(_ct)return;_ct=setTimeout(function(){_ct=null;card()},250)}
 try{new MutationObserver(cardSoon).observe(document.body,{childList:true,subtree:true})}catch(e){}
 window.addEventListener('hashchange',cardSoon);
 card();
 /* الاستبيانات بقت بند فرعي جوه «التدريب» — مفيش بند مستقل في القايمة الرئيسية. مسار #svy باقٍ شغال للروابط المباشرة. */
})();

/* ===== جهار في جيبك — دليل معايير جهار 2025 (سياسات وفيديوهات) داخل البرنامج ===== */
(function(){
 if(window.__GJPK)return;window.__GJPK=1;
 var GJPK_URL='https://math6-lessons-eg.github.io/gahar/';
 try{
  var _N=(0,eval)('NAV');
  if(Array.isArray(_N)&&!_N.some(function(n){return n[0]==='gjpk'})){
   var _at=-1;
   for(var i=0;i<_N.length;i++){if(_N[i][0]==='gahar'){_at=i;break}}
   _N.splice(_at<0?_N.length:_at+1,0,['gjpk','📖','جهار في جيبك',function(){return true}]);
   try{ if((0,eval)('me'))(0,eval)('buildNav')(); }catch(e){}
  }
 }catch(e){}
 try{ var _M=(0,eval)('MODS'); if(Array.isArray(_M)&&!_M.some(function(m){return m[0]==='gjpk'}))_M.push(['gjpk','📖','جهار في جيبك']); }catch(e){}
 PAGES.gjpk=function(){
  var host=document.getElementById('main');
  if(!host)return;
  host.innerHTML=title('📖 جهار في جيبك','<a class="btn gold" href="'+GJPK_URL+'" target="_blank" rel="noopener noreferrer">فتح في تاب جديد</a>')+
   '<div style="font-size:12px;color:#5a6b85;margin:0 0 8px">دليل معايير جهار 2025: السياسة الاسترشادية والفيديو لكل معيار، مرتبة بالفصول وأكواد المعايير مع بحث عربي. يُعرض داخل البرنامج.</div>'+
   '<iframe src="'+GJPK_URL+'" title="جهار في جيبك" sandbox="allow-scripts allow-same-origin allow-popups allow-forms" referrerpolicy="no-referrer" loading="lazy" style="width:100%;height:calc(100vh - 215px);min-height:420px;border:1px solid #e3e8f0;border-radius:12px;background:#fff;display:block"></iframe>'+
   '<div style="font-size:11px;color:#889;margin-top:6px">لو لم تظهر الصفحة داخل البرنامج، استخدم زر «فتح في تاب جديد» في الأعلى.</div>';
 };
})();

/*__GAHAR_EXT v3 : external app tabs inside GAHAR library + two nav items*/
(function(){
try{
 var NAV=(0,eval)('NAV'),MODS=(0,eval)('MODS'),PAGES=(0,eval)('PAGES');
 var EXT='https://math6-lessons-eg.github.io/gahar/';
 var SB='allow-scripts allow-same-origin allow-popups allow-forms';
 function strip(a){for(var i=a.length-1;i>=0;i--){if(a[i][0]==='gjpk')a.splice(i,1)}}
 strip(NAV);strip(MODS);try{delete PAGES.gjpk}catch(e){}
 function inner(label,hash){
   return '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;padding:6px 2px">'
    +'<b style="font-size:14px">'+label+'</b>'
    +'<a class="btn sm ghost" target="_blank" rel="noopener noreferrer" href="'+EXT+hash+'">فتح في تاب جديد ↗</a></div>'
    +'<div style="font-size:12px;opacity:.65;margin:0 0 8px 2px">يحتاج حوالي ٧ ثوانٍ للتحميل.</div>'
    +'<iframe src="'+EXT+hash+'" sandbox="'+SB+'" referrerpolicy="no-referrer" title="'+label+'" '
    +'style="width:100%;height:calc(100vh - 225px);min-height:420px;border:1px solid #e3e8ee;border-radius:12px;background:#fff"></iframe>';
 }
 function extPage(label,hash){return function(){
   var m=document.getElementById('main');if(!m)return;
   var T=(typeof title==='function')?title(null):null;
   m.innerHTML=(T||'<div class="h1" style="margin:8px 0">'+label+'</div>')+inner(label,hash);
 }}
 /* library-page tabs paused per parent: not touching PAGES.gahar */
 PAGES.frm=extPage('مكتبة النماذج','#/frm');
 PAGES.ip=extPage('المشاريع وخطط التحسين','#/ip');
 var gi=-1;for(var i=0;i<NAV.length;i++){if(NAV[i][0]==='gahar'){gi=i;break}}
 NAV.splice(gi+1,0,['frm','📄','النماذج'],['ip','📈','المشاريع وخطط التحسين']);
 MODS.push(['frm','📄','النماذج'],['ip','📈','المشاريع وخطط التحسين']);
 try{if(typeof buildNav==='function')buildNav()}catch(e){}
}catch(e){try{console.error('GAHAR_EXT',e)}catch(_){}}
})();

/*__GAHAR_TABS v4 : keep-alive tabs + preload + loading skeleton inside GAHAR library*/
(function(){
try{
 var PAGES=(0,eval)('PAGES');
 var EXT='https://math6-lessons-eg.github.io/gahar/';
 var SB='allow-scripts allow-same-origin allow-popups allow-forms';
 var SEC=[['h','المعايير'],['v','الفيديوهات'],['u','الوحدات']];
 var KEEP={}; window.__gx={};
 function build(hash,label){
  var d=document.createElement('div');
  d.style.cssText='margin:0 0 12px';
  var h=document.createElement('div');
  h.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:0 0 8px';
  var t=document.createElement('div');
  t.style.cssText='font-size:13px;opacity:.75';
  t.textContent=label+' — من برنامج جهار في جيبك';
  var a=document.createElement('a');
  a.className='btn sm ghost';a.target='_blank';a.rel='noopener noreferrer';
  a.href=EXT+'#/'+hash;a.textContent='فتح في تاب جديد ↗';
  a.style.textDecoration='none';
  h.appendChild(t);h.appendChild(a);
  var sk=document.createElement('div');
  sk.className='gx_sk';
  sk.style.cssText='border:1px solid #e3e8ee;border-radius:12px;padding:16px;background:#fff';
  sk.innerHTML='<div style="height:10px;width:38%;background:#e9eef3;border-radius:6px;margin-bottom:10px"></div>'
   +'<div style="height:10px;width:82%;background:#eef2f6;border-radius:6px;margin-bottom:10px"></div>'
   +'<div style="height:10px;width:66%;background:#eef2f6;border-radius:6px;margin-bottom:10px"></div>'
   +'<div style="height:10px;width:74%;background:#eef2f6;border-radius:6px"></div>'
   +'<div style="font-size:12px;opacity:.6;margin-top:14px">جارٍ تحميل '+label+'…</div>';
  var f=document.createElement('iframe');
  f.setAttribute('sandbox',SB);f.setAttribute('referrerpolicy','no-referrer');
  f.title=label;
  f.style.cssText='width:100%;height:calc(100vh - 250px);min-height:420px;border:1px solid #e3e8ee;border-radius:12px;background:#fff;display:none';
  window.__gx[hash]={t0:Math.round(performance.now()),t1:0};
  f.addEventListener('load',function(){
   window.__gx[hash].t1=Math.round(performance.now());
   sk.style.display='none';f.style.display='';
  });
  f.src=EXT+'#/'+hash;
  d.appendChild(h);d.appendChild(sk);d.appendChild(f);
  return d;
 }
 var orig=PAGES.gahar;
 PAGES.gahar=async function(){
  await orig.apply(this,arguments);
  var m=document.getElementById('main');
  if(!m||m.querySelector('#gx_tabs'))return;
  var lib=document.createElement('div');lib.id='gx_lib';
  while(m.firstChild)lib.appendChild(m.firstChild);
  var bar=document.createElement('div');bar.id='gx_tabs';
  bar.style.cssText='display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:2px 0 12px;padding:6px;border:1px solid #e3e8ee;border-radius:12px;background:#f6f8fb';
  var host=document.createElement('div');host.id='gx_host';
  function show(k){
   Array.prototype.forEach.call(bar.children,function(b){b.classList.toggle('on',b.dataset.gx===k)});
   Array.prototype.forEach.call(host.children,function(c){c.style.display=(c.dataset.gx===k?'':'none')});
   lib.style.display=(k==='lib'?'':'none');
   /* إصلاح الوميض: لوحة التابات الـnative كانت تفضل ظاهرة جوه المكتبة لحد ما مؤقت التأخير يخفيها.
      بنخفيها/بنظهرها في نفس لحظة التبديل قبل أي رسم. */
   var pn=document.getElementById('gx_panel');
   if(pn)pn.style.display=(k==='lib'?'none':'');
  }
  function ensure(k,label){
   if(!KEEP[k]){KEEP[k]=build(k,label);KEEP[k].dataset.gx=k;KEEP[k].style.display='none';host.appendChild(KEEP[k])}
   return KEEP[k];
  }
  [['lib','المكتبة']].concat(SEC).forEach(function(t){
   var b=document.createElement('button');
   b.type='button';b.className='btn sm ghost';b.dataset.gx=t[0];b.textContent=t[1];
   b.onclick=function(){if(t[0]!=='lib')ensure(t[0],t[1]);show(t[0])};
   bar.appendChild(b);
  });
  m.appendChild(bar);m.appendChild(lib);m.appendChild(host);
  show('lib');
  setTimeout(function(){try{ensure('h','المعايير')}catch(e){}},1200);
 };
}catch(e){try{console.error('GAHAR_TABS',e)}catch(_){}}
})();

/*__GAHAR_NAV v5 : fix nav tuples (4th element predicate) + rebuild nav*/
(function(){
try{
 var NAV=(0,eval)('NAV'),MODS=(0,eval)('MODS');
 function drop(a,k){for(var i=a.length-1;i>=0;i--){if(a[i][0]===k)a.splice(i,1)}}
 drop(NAV,'frm');drop(NAV,'ip');drop(MODS,'frm');drop(MODS,'ip');
 var gi=-1;for(var i=0;i<NAV.length;i++){if(NAV[i][0]==='gahar'){gi=i;break}}
 NAV.splice(gi+1,0,['frm','📄','النماذج',function(){return true}],['ip','📈','المشاريع وخطط التحسين',function(){return true}]);
 MODS.push(['frm','📄','النماذج'],['ip','📈','المشاريع وخطط التحسين']);
 var n=0,t=setInterval(function(){
  n++;
  try{if(typeof (0,eval)('buildNav')==='function'){(0,eval)('buildNav')()}}catch(e){}
  if(n>=15)clearInterval(t);
 },500);
}catch(e){try{console.error('GAHAR_NAV',e)}catch(_){}}
})();

/*__GAHAR_TOKENS v6 : restyle GAHAR chrome from the program's own CSS variables*/
(function(){
try{
 var LINE='#e3ebf8', EDGE='#d5e0f2', GOLDINK='#3a2a00';
 function V(n){var v=getComputedStyle(document.documentElement).getPropertyValue(n);return (v||'').trim()}
 function styleNow(){
  var bar=document.getElementById('gx_tabs');if(!bar)return false;
  var bg=V('--bg')||'#f3f7fd', blue=V('--blue')||'#1b4fa3', r=V('--r')||'18px', mut=V('--mut')||'#6b7a99';
  var g1=V('--gold2')||'#f3cf6a', g2=V('--gold')||'#d9a521';
  bar.style.background=bg;bar.style.border='1px solid '+LINE;bar.style.borderRadius=r;
  bar.style.padding='6px';bar.style.display='flex';bar.style.gap='6px';bar.style.flexWrap='wrap';
  bar.style.alignItems='center';bar.style.margin='2px 0 12px';
  Array.prototype.forEach.call(bar.querySelectorAll('button'),function(b){
   b.style.font='inherit';b.style.fontSize='13px';b.style.padding='6px 12px';b.style.border='0';
   b.style.borderRadius='12px';b.style.cursor='pointer';
   if(b.classList.contains('on')){b.style.background='linear-gradient(180deg,'+g1+','+g2+')';b.style.color=GOLDINK;b.style.boxShadow='0 3px 0 #a97c0c'}
   else{b.style.background='#fff';b.style.color=blue;b.style.boxShadow='inset 0 0 0 2px '+EDGE}
  });
  var host=document.getElementById('gx_host');
  if(host){
   Array.prototype.forEach.call(host.querySelectorAll('iframe'),function(f){
    f.style.border='1px solid '+LINE;f.style.borderRadius=r;f.style.background='#fff'
   });
   Array.prototype.forEach.call(host.querySelectorAll('.gx_sk'),function(s){
    s.style.border='1px solid '+LINE;s.style.borderRadius=r;s.style.background='#fff';
    Array.prototype.forEach.call(s.querySelectorAll('div'),function(d,i){
     if(d.children.length===0&&d.textContent.length>10){d.style.color=mut;d.style.background='transparent';d.style.height='auto'}
     else{d.style.background=bg}
    });
   });
   Array.prototype.forEach.call(host.querySelectorAll('div'),function(d){
    if(d.textContent&&d.textContent.length>0&&d.children.length===0&&d.style.fontSize==='13px'){d.style.color=mut}
   });
  }
  return true;
 }
 var n=0,t=setInterval(function(){n++;styleNow();if(n>40)clearInterval(t)},500);
 document.addEventListener('click',function(){setTimeout(styleNow,60);setTimeout(styleNow,900)},true);
 styleNow();
}catch(e){try{console.error('GAHAR_TOKENS',e)}catch(_){}}
})();

/*__GAHAR_FIX v7 : fix heading on frm/ip pages (title(null) printed "null")*/
(function(){
try{
 var PAGES=(0,eval)('PAGES');
 var EXT='https://math6-lessons-eg.github.io/gahar/';
 var SB='allow-scripts allow-same-origin allow-popups allow-forms';
 function page(label,hash){
  return function(){
   var m=document.getElementById('main');if(!m)return;
   var head='';
   try{head=title(label)}catch(e){head='<div class="h1" style="margin:10px 0;font-weight:700">'+label+'</div>'}
   m.innerHTML=head
    +'<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:0 0 8px">'
    +'<div style="font-size:13px;color:var(--mut,#6b7a99)">من برنامج جهار في جيبك — يحتاج حوالي ٧ ثوانٍ للتحميل</div>'
    +'<a class="btn sm ghost" target="_blank" rel="noopener noreferrer" style="text-decoration:none" href="'+EXT+'#'+hash+'">فتح في تاب جديد ↗</a></div>'
    +'<iframe src="'+EXT+'#'+hash+'" sandbox="'+SB+'" referrerpolicy="no-referrer" title="'+label+'" '
    +'style="width:100%;height:calc(100vh - 235px);min-height:420px;border:1px solid #e3ebf8;border-radius:var(--r,18px);background:#fff"></iframe>';
  };
 }
 PAGES.frm=page('مكتبة النماذج','/frm');
 PAGES.ip=page('المشاريع وخطط التحسين','/ip');
}catch(e){try{console.error('GAHAR_FIX',e)}catch(_){}}
})();

/*__GAHAR_NATIVE v8 : native standards list + detail from self-hosted data.json*/
(function(){
try{
 var DATA=null,LOAD=null;
 function V(n){var v=getComputedStyle(document.documentElement).getPropertyValue(n);return (v||'').trim()}
 function load(){
  if(DATA)return Promise.resolve(DATA);
  if(LOAD)return LOAD;
  LOAD=fetch('gahar-data.json',{cache:'force-cache'}).then(function(r){return r.json()}).then(function(j){DATA=j;return j}).catch(function(e){LOAD=null;throw e});
  return LOAD;
 }
 function showNative(){
  var lib=document.getElementById('gx_lib'),host=document.getElementById('gx_host'),bar=document.getElementById('gx_tabs'),panel=document.getElementById('gx_panel');
  if(!panel)return null;
  if(lib)lib.style.display='none';
  if(host)Array.prototype.forEach.call(host.children,function(c){c.style.display='none'});
  panel.style.display='';
  if(bar)Array.prototype.forEach.call(bar.querySelectorAll('button'),function(b){b.classList.toggle('on',b.dataset.gx==='h')});
  return panel;
 }
 function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
 function render(){
  var panel=showNative();if(!panel)return;
  var blue=V('--blue')||'#1b4fa3',mut=V('--mut')||'#6b7a99',ink=V('--ink')||'#16294d',r=V('--r')||'18px';
  panel.innerHTML='<div style="color:'+mut+';font-size:13px;padding:10px 2px">جارٍ التحميل…</div>';
  load().then(function(d){
   var std=d.standards||[],ch=d.chapters||[];
   var chName={};ch.forEach(function(c){chName[c.code]=c.ar||c.code});
   panel.innerHTML='<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:0 0 10px">'
    +'<input id="gx_q" type="search" placeholder="ابحث بالكود أو الكلمة…" style="flex:1;min-width:180px;padding:9px 12px;border:1px solid #e3ebf8;border-radius:12px;font:inherit;font-size:14px;color:'+ink+';background:#fff">'
    +'<span id="gx_n" style="color:'+mut+';font-size:13px">'+std.length+' معيار</span></div>'
    +'<div id="gx_list" style="display:grid;gap:8px"></div>';
   var list=panel.querySelector('#gx_list'),q=panel.querySelector('#gx_q'),n=panel.querySelector('#gx_n');
   function draw(term){
    var t=(term||'').trim().toLowerCase();
    var rows=std.filter(function(s){
     if(!t)return true;
     return (s.code||'').toLowerCase().indexOf(t)>=0||(s.ar||'').indexOf(term)>=0||(s.sum||'').indexOf(term)>=0||(s.pname||'').indexOf(term)>=0;
    }).slice(0,120);
    n.textContent=rows.length+' معيار';
    list.innerHTML=rows.map(function(s,i){
     return '<button type="button" data-i="'+std.indexOf(s)+'" class="gx_row" style="text-align:right;cursor:pointer;background:#fff;border:1px solid #e3ebf8;border-radius:'+r+';padding:10px 12px;font:inherit;color:'+ink+';display:block;width:100%">'
      +'<div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline">'
      +'<b style="color:'+blue+';font-size:14px">'+esc(s.code)+'</b>'
      +'<span style="color:'+mut+';font-size:12px">'+esc(chName[s.ch]||s.ch||'')+' · ص '+esc(s.page)+'</span></div>'
      +'<div style="font-size:13px;margin-top:4px;line-height:1.5">'+esc((s.sum||s.ar||'').slice(0,140))+'</div></button>';
    }).join('');
    Array.prototype.forEach.call(list.querySelectorAll('.gx_row'),function(b){
     b.onclick=function(){detail(std[+b.dataset.i])};
    });
   }
   function detail(s){
    var extra='';
    if(s.pid)extra+='<a class="btn sm ghost" style="text-decoration:none" target="_blank" rel="noopener noreferrer" href="https://drive.google.com/file/d/'+esc(s.pid)+'/view">السياسة (PDF)</a> ';
    if(s.frm)extra+='<a class="btn sm ghost" style="text-decoration:none" target="_blank" rel="noopener noreferrer" href="https://math6-lessons-eg.github.io/gahar/forms/preview/'+esc(s.frm)+'.html">النموذج</a>';
    panel.innerHTML='<div style="margin:0 0 10px"><button type="button" id="gx_back" class="btn sm ghost" style="cursor:pointer">→ رجوع</button></div>'
     +'<div class="panel" style="padding:14px;border:1px solid #e3ebf8;border-radius:'+r+';background:#fff">'
     +'<div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:baseline">'
     +'<b style="color:'+blue+';font-size:16px">'+esc(s.code)+'</b>'
     +'<span style="color:'+mut+';font-size:12px">'+esc(chName[s.ch]||s.ch||'')+' · ص '+esc(s.page)+'</span></div>'
     +'<div style="color:'+ink+';font-size:15px;font-weight:700;margin:6px 0">'+esc(s.pname||s.ar)+'</div>'
     +'<div style="color:'+ink+';font-size:14px;line-height:1.9;white-space:pre-wrap">'+esc(s.text||s.sum||'')+'</div>'
     +'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">'+extra+'</div></div>';
    panel.querySelector('#gx_back').onclick=function(){render()};
   }
   q.oninput=function(){draw(q.value)};
   draw('');
  }).catch(function(e){
   panel.innerHTML='<div style="color:'+mut+';padding:10px">تعذر تحميل بيانات المعايير. <button type="button" id="gx_retry" class="btn sm ghost">إعادة المحاولة</button></div>';
   var b=panel.querySelector('#gx_retry');if(b)b.onclick=function(){LOAD=null;render()};
  });
 }
 var n=0,t=setInterval(function(){
  n++;
  var bar=document.getElementById('gx_tabs');
  if(bar&&!bar.dataset.gxBound){
   bar.dataset.gxBound='1';
   bar.addEventListener('click',function(e){
    var b=e.target.closest?e.target.closest('button[data-gx]'):null;
    if(!b||b.dataset.gx!=='h')return;
    e.stopPropagation();e.preventDefault();
    render();
   },true);
  }
  if(n>40)clearInterval(t);
 },400);
}catch(e){try{console.error('GAHAR_NATIVE',e)}catch(_){}}
})();

/*__GAHAR_CLEAN v9 : remove their name from our chrome; neutral frm/ip pages*/
(function(){
try{
 var PAGES=(0,eval)('PAGES');
 var EXT='https://math6-lessons-eg.github.io/gahar/';
 var SB='allow-scripts allow-same-origin allow-popups allow-forms';
 var PH='جهار في جيبك';
 // move GAHAR library to the top of the nav
 var NAV=(0,eval)('NAV');
 var gi=-1;for(var k=0;k<NAV.length;k++){if(NAV[k][0]==='gahar'){gi=k;break}}
 if(gi>0){var it=NAV.splice(gi,1)[0];NAV.unshift(it)}
 var m=0,bt=setInterval(function(){m++;try{if(typeof (0,eval)('buildNav')==='function')(0,eval)('buildNav')()}catch(e){};if(m>15)clearInterval(bt)},500);

 function clean(root){
  var els=root.querySelectorAll('#gx_host div,#gx_panel div,#gx_tabs div');
  Array.prototype.forEach.call(els,function(d){
   if(d.children.length===0&&d.textContent&&d.textContent.indexOf(PH)>=0){
    d.textContent=d.textContent.replace(/[\u2014-]\s*من برنامج جهار في جيبك/,'').replace(/من برنامج جهار في جيبك/,'').replace(/\s{2,}/g,' ').trim();
   }
  });
 }
 function page(label,hash){
  return function(){
   var m=document.getElementById('main');if(!m)return;
   var head='';
   try{head=title(label)}catch(e){head='<div class="h1" style="margin:10px 0;font-weight:700">'+label+'</div>'}
   m.innerHTML=head
    +'<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:0 0 8px">'
    +'<div style="font-size:13px;color:var(--mut,#6b7a99)">يحتاج حوالي ٧ ثوانٍ للتحميل</div>'
    +'<a class="btn sm ghost" target="_blank" rel="noopener noreferrer" style="text-decoration:none" href="'+EXT+'#'+hash+'">فتح في تاب جديد ↗</a></div>'
    +'<iframe src="'+EXT+'#'+hash+'" sandbox="'+SB+'" referrerpolicy="no-referrer" title="'+label+'" '
    +'style="width:100%;height:calc(100vh - 235px);min-height:420px;border:1px solid #e3ebf8;border-radius:var(--r,18px);background:#fff"></iframe>';
  };
 }
 PAGES.frm=page('مكتبة النماذج','/frm');
 PAGES.ip=page('المشاريع وخطط التحسين','/ip');
 var n=0,t=setInterval(function(){n++;try{clean(document)}catch(e){};if(n>60)clearInterval(t)},400);
 clean(document);
}catch(e){try{console.error('GAHAR_CLEAN',e)}catch(_){}}
})();

/*__GAHAR_NAME v10 : rename the umbrella nav entry to جهار في جيبك*/
(function(){
try{
 var NAV=(0,eval)('NAV'),MODS=(0,eval)('MODS');
 for(var i=0;i<NAV.length;i++){if(NAV[i][0]==='gahar'){NAV[i][2]='جهار في جيبك'}}
 for(var j=0;j<MODS.length;j++){if(MODS[j][0]==='gahar'){MODS[j][2]='جهار في جيبك'}}
 var n=0,t=setInterval(function(){n++;try{if(typeof (0,eval)('buildNav')==='function')(0,eval)('buildNav')}catch(e){};if(n>15)clearInterval(t)},500);
}catch(e){try{console.error('GAHAR_NAME',e)}catch(_){}}
})();

/*__GAHAR_FINAL v13 : جهار في جيبك umbrella (same nav slot) + projects inside خطط التحسين*/
(function(){
try{
 var NAV=(0,eval)('NAV'),MODS=(0,eval)('MODS'),PAGES=(0,eval)('PAGES');
 var EXT='https://math6-lessons-eg.github.io/gahar/';
 var SB='allow-scripts allow-same-origin allow-popups allow-forms';
 var gi=-1,i;
 for(i=0;i<NAV.length;i++){if(NAV[i][0]==='gahar'){gi=i;break}}
 if(gi>=0){NAV[gi][2]='جهار في جيبك';
  if(gi===0){var it=NAV.splice(0,1)[0],pi=-1;
   for(i=0;i<NAV.length;i++){if(NAV[i][0]==='perm'){pi=i;break}}
   NAV.splice(pi+1,0,it);
  }
 }
 for(i=0;i<MODS.length;i++){if(MODS[i][0]==='gahar'){MODS[i][2]='جهار في جيبك'}}
 for(i=NAV.length-1;i>=0;i--){if(NAV[i][0]==='ip')NAV.splice(i,1)}
 for(i=MODS.length-1;i>=0;i--){if(MODS[i][0]==='ip')MODS.splice(i,1)}
 function frame(label,hash,back){
  var m=document.getElementById('main');if(!m)return;
  var head='';try{head=title(label)}catch(e){head='<div class="h1" style="margin:10px 0;font-weight:700">'+label+'</div>'}
  m.innerHTML=head
   +'<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:0 0 8px">'
   +'<div style="display:flex;gap:8px;flex-wrap:wrap">'
   +(back?'<button type="button" id="gx_back2" class="btn sm ghost" style="cursor:pointer">→ خطط التحسين</button>':'')
   +'<a class="btn sm ghost" target="_blank" rel="noopener noreferrer" style="text-decoration:none" href="'+EXT+'#'+hash+'">فتح في تاب جديد ↗</a>'
   +'</div><div style="font-size:13px;color:var(--mut,#6b7a99)">يحتاج حوالي ٧ ثوانٍ للتحميل</div></div>'
   +'<iframe src="'+EXT+'#'+hash+'" sandbox="'+SB+'" referrerpolicy="no-referrer" title="'+label+'" '
   +'style="width:100%;height:calc(100vh - 235px);min-height:420px;border:1px solid #e3ebf8;border-radius:var(--r,18px);background:#fff"></iframe>';
  var b=document.getElementById('gx_back2');
  if(b)b.onclick=function(){PAGES.capa()};
 }
 PAGES.ip=function(){frame('المشاريع','/ip',true)};
 PAGES.frm=function(){frame('مكتبة النماذج','/frm',false)};
 var origC=PAGES.capa;
 PAGES.capa=async function(){
  await origC.apply(this,arguments);
  var m=document.getElementById('main');
  if(!m||m.querySelector('#cp_tabs'))return;
  var bar=document.createElement('div');bar.id='cp_tabs';
  bar.style.cssText='display:flex;gap:6px;flex-wrap:wrap;margin:2px 0 10px;padding:6px;background:var(--bg,#f3f7fd);border:1px solid #e3ebf8;border-radius:var(--r,18px)';
  var b1=document.createElement('button');b1.type='button';b1.className='btn sm';b1.textContent='خطط التحسين';b1.style.fontSize='13px';
  var b2=document.createElement('button');b2.type='button';b2.className='btn sm ghost';b2.textContent='المشاريع';b2.style.fontSize='13px';
  b2.onclick=function(){PAGES.ip()};
  bar.appendChild(b1);bar.appendChild(b2);
  m.insertBefore(bar,m.firstChild);
 };
 var n=0,t=setInterval(function(){n++;try{if(typeof (0,eval)('buildNav')==='function')(0,eval)('buildNav')}catch(e){};if(n>20)clearInterval(t)},500);
}catch(e){try{console.error('GAHAR_FINAL',e)}catch(_){}}
})();

/*__GAHAR_FORMS v14 : native forms library (25 forms) rendered in our own design*/
(function(){
try{
 var PAGES=(0,eval)('PAGES');
 var F=[{"c":"ACT-03-01","ar":"قائمة مراجعة الالتزام بالتعريف بالمريض","std":"ACT.03","pg":58,"keep":"إدارة الجودة","ret":"3 سنوات","f":"GAHAR-FRM-ACT-03-01-Patient-Identification-Audit.docx","x":"شرح-FRM-ACT-03-01.docx"},{"c":"ACT-08-01","ar":"سجل التسليم والتسلم بين الورديات (SBAR)","std":"ACT.08","pg":62,"keep":"القسم / مكتب الوردية","ret":"سنة واحدة (لا يُدرج في الملف الطبي)","f":"GAHAR-FRM-ACT-08-01-Handover-Log.docx","x":"شرح-FRM-ACT-08-01.docx"},{"c":"ACT-09-01","ar":"نموذج طلب رأي طبي ثانٍ","std":"ACT.09","pg":63,"keep":"السجل الطبي","ret":"مدة حفظ الملف الطبي","f":"GAHAR-FRM-ACT-09-01-Second-Opinion-Request.docx","x":"شرح-FRM-ACT-09-01.docx"},{"c":"ACT-10-01","ar":"نموذج طلب استشارة طبية","std":"ACT.10","pg":64,"keep":"السجل الطبي","ret":"مدة حفظ الملف الطبي","f":"GAHAR-FRM-ACT-10-01-Consultation-Request.docx","x":"شرح-FRM-ACT-10-01.docx"},{"c":"ACT-11-01","ar":"سجل الرأي متعدد التخصصات ومحضر الاجتماع","std":"ACT.11","pg":65,"keep":"السجل الطبي للمريض + سجل اللجنة الطبية","ret":"مدة حفظ الملف الطبي وفق سياسة المستشفى","f":"GAHAR-FRM-ACT-11-01-MDT-Meeting-Minutes.docx","x":"شرح-FRM-ACT-11-01.docx"},{"c":"ACT-12-01","ar":"سجل النقل الداخلي للمرضى وإصابات المناولة","std":"ACT.12","pg":66,"keep":"سجل القسم + إدارة السلامة والصحة المهنية","ret":"3 سنوات من تاريخ النقل، وإصابات المناولة 5 سنوات أو حسب سياسة المستشفى","f":"GAHAR-FRM-ACT-12-01-Internal-Transport-Handling-Log.docx","x":"شرح-FRM-ACT-12-01.docx"},{"c":"ACT-12-02","ar":"نموذج تقييم ملاءمة النقل الداخلي","std":"ACT.12","pg":66,"keep":"السجل الطبي للمريض + سجل القسم","ret":"مدة حفظ الملف الطبي وفق سياسة المستشفى","f":"GAHAR-FRM-ACT-12-02-Transport-Appropriateness-Assessment.docx","x":"شرح-FRM-ACT-12-02.docx"},{"c":"ACT-13-01","ar":"سجل قبول وخروج المرضى في وحدات الرعاية الحرجة والمتخصصة","std":"ACT.13","pg":67,"keep":"السجل الطبي للمريض + سجل الوحدة","ret":"مدة حفظ الملف الطبي وفق سياسة المستشفى","f":"GAHAR-FRM-ACT-13-01-Critical-Care-Admission-Discharge.docx","x":"شرح-FRM-ACT-13-01.docx"},{"c":"ACT-14-01","ar":"نموذج التحويل والإحالة بين المستشفيات","std":"ACT.14","pg":68,"keep":"السجل الطبي للمريض + نسخة تُسلَّم للجهة المستقبِلة مع المريض","ret":"مدة حفظ الملف الطبي وفق سياسة المستشفى","f":"GAHAR-FRM-ACT-14-01-Inter-Hospital-Transfer.docx","x":"شرح-FRM-ACT-14-01.docx"},{"c":"ACT-15-01","ar":"نموذج ملخص الخروج","std":"ACT.15","pg":69,"keep":"السجل الطبي + نسخة للمريض","ret":"مدة حفظ الملف الطبي","f":"GAHAR-FRM-ACT-15-01-Discharge-Summary.docx","x":"شرح-FRM-ACT-15-01.docx"},{"c":"ACT-16-01","ar":"سجل لقاءات التطبيب عن بُعد","std":"ACT.16","pg":70,"keep":"السجل الطبي للمريض + سجل برنامج التطبيب عن بُعد","ret":"مدة حفظ الملف الطبي وفق سياسة المستشفى","f":"GAHAR-FRM-ACT-16-01-Telemedicine-Encounter-Log.docx","x":"شرح-FRM-ACT-16-01.docx"},{"c":"ICD-18-01","ar":"نموذج الأوامر الشفهية والهاتفية","std":"ICD.18","pg":96,"keep":"السجل الطبي","ret":"مدة حفظ الملف الطبي","f":"GAHAR-FRM-ICD-18-01-Verbal-Order.docx","x":"شرح-FRM-ICD-18-01.docx"},{"c":"ICD-19-01","ar":"نموذج إبلاغ النتائج الحرجة","std":"ICD.19","pg":97,"keep":"السجل الطبي + سجل النتائج الحرجة","ret":"مدة حفظ الملف الطبي","f":"GAHAR-FRM-ICD-19-01-Critical-Result.docx","x":"شرح-FRM-ICD-19-01.docx"},{"c":"MMS-10-01","ar":"نموذج مراجعة الأدوية (المطابقة عند الانتقال)","std":"MMS.10","pg":205,"keep":"السجل الطبي + نسخة للمريض","ret":"مدة حفظ الملف الطبي","f":"GAHAR-FRM-MMS-10-01-Medication-Reconciliation.docx","x":"شرح-FRM-MMS-10-01.docx"},{"c":"PCC-01-01","ar":"سجل المعوقات الثقافية وإجراءات إزالتها","std":"PCC.01","pg":37,"keep":"لجنة الثقافة المحيطة بالمريض / إدارة الجودة","ret":"3 سنوات من تاريخ الاجتماع، أو دورة اعتماد كاملة أيهما أطول، حسب سياسة المستشفى","f":"GAHAR-FRM-PCC-01-01-Patient-Centered-Obstacles-Log.docx","x":"شرح-FRM-PCC-01-01.docx"},{"c":"PCC-02-01","ar":"إقرار استلام وشرح حقوق ومسؤوليات المريض","std":"PCC.02","pg":38,"keep":"السجل الطبي للمريض","ret":"مدة حفظ الملف الطبي وفق سياسة المستشفى (لا تقل عن 3 سنوات)","f":"GAHAR-FRM-PCC-02-01-Rights-Acknowledgement.docx","x":"شرح-FRM-PCC-02-01.docx"},{"c":"PCC-04-01","ar":"نموذج موافقة المريض على الدخول","std":"PCC.04","pg":40,"keep":"السجل الطبي","ret":"مدة حفظ الملف الطبي","f":"GAHAR-FRM-PCC-04-01-Admission-Consent.docx","x":"شرح-FRM-PCC-04-01.docx"},{"c":"PCC-08-01","ar":"نموذج الموافقة المستنيرة على إجراء","std":"PCC.08","pg":43,"keep":"السجل الطبي + ملف الإجراء","ret":"مدة حفظ الملف الطبي","f":"GAHAR-FRM-PCC-08-01-Informed-Consent.docx","x":"شرح-FRM-PCC-08-01.docx"},{"c":"PCC-10-01","ar":"نموذج الرفض الواعي للعلاج أو الإجراء","std":"PCC.10","pg":45,"keep":"السجل الطبي","ret":"مدة حفظ الملف الطبي","f":"GAHAR-FRM-PCC-10-01-Informed-Refusal.docx","x":"شرح-FRM-PCC-10-01.docx"},{"c":"PCC-11-01","ar":"سجل الجولات الأسبوعية على راحة الإقامة وقياس الضوضاء","std":"PCC.11","pg":46,"keep":"إدارة الجودة + إدارة الصيانة والخدمات المساندة","ret":"3 سنوات من تاريخ الجولة، حسب سياسة المستشفى","f":"GAHAR-FRM-PCC-11-01-Comfort-Rounds-Noise-Log.docx","x":"شرح-FRM-PCC-11-01.docx"},{"c":"PCC-13-01","ar":"سجل الوصول إلى السجل الطبي","std":"PCC.13","pg":47,"keep":"إدارة المعلومات الطبية","ret":"3 سنوات على الأقل","f":"GAHAR-FRM-PCC-13-01-Medical-Record-Access-Log.docx","x":"شرح-FRM-PCC-13-01.docx"},{"c":"PCC-14-01","ar":"سجل ممتلكات المريض المسلَّمة للمستشفى","std":"PCC.14","pg":48,"keep":"قسم التمريض + نسخة في السجل الطبي","ret":"3 سنوات من تاريخ الخروج","f":"GAHAR-FRM-PCC-14-01-Patient-Belongings-Record.docx","x":"شرح-FRM-PCC-14-01.docx"},{"c":"PCC-15-01","ar":"سجل وقياس رضا المرضى والأسرة (داخلي / عيادات / طوارئ)","std":"PCC.15","pg":50,"keep":"إدارة الجودة + مكتب خدمة المرضى","ret":"3 سنوات من تاريخ تحليل نتائج الدورة، حسب سياسة المستشفى","f":"GAHAR-FRM-PCC-15-01-Patient-Feedback-Survey.docx","x":"شرح-FRM-PCC-15-01.docx"},{"c":"PCC-16-01","ar":"نموذج تقديم شكوى أو مقترح","std":"PCC.16","pg":51,"keep":"مكتب خدمة المرضى / إدارة الجودة","ret":"3 سنوات من تاريخ إغلاق الشكوى","f":"GAHAR-FRM-PCC-16-01-Complaint-Form.docx","x":"شرح-FRM-PCC-16-01.docx"},{"c":"QPI-10-01","ar":"سجل الإبلاغ عن حوادث ووقائع سلامة المرضى","std":"QPI.10","pg":358,"keep":"إدارة الجودة وسلامة المرضى (السجل المركزي) + نسخة في الملف الطبي إذا كان الحادث يخص مريضًا","ret":"5 سنوات من تاريخ إغلاق الحادث، أو مدة حفظ الملف الطبي أيهما أطول، حسب سياسة المستشفى","f":"GAHAR-FRM-QPI-10-01-Incident-Reporting-Record.docx","x":"شرح-FRM-QPI-10-01.docx"}];
 var EXT='https://math6-lessons-eg.github.io/gahar/';
 var SB='allow-scripts allow-same-origin allow-popups allow-forms';
 function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function fileUrl(n){return EXT+'forms/'+encodeURIComponent(n)}
 function prevUrl(n){return EXT+'forms/preview/'+encodeURIComponent(String(n).replace(/\.docx$/i,'.html'))}
 function V(n){var v=getComputedStyle(document.documentElement).getPropertyValue(n);return (v||'').trim()}
 function page(){
  var m=document.getElementById('main');if(!m)return;
  var blue=V('--blue')||'#1b4fa3',mut=V('--mut')||'#6b7a99',ink=V('--ink')||'#16294d',r=V('--r')||'18px';
  m.innerHTML='<div class="h1" style="margin:10px 0 4px;font-weight:700">مكتبة النماذج</div>'
   +'<div style="color:'+mut+';font-size:13px;margin:0 0 12px">'+F.length+' نموذج استرشادي، ولكل نموذج ملف شرحه. الملفات بصيغة Word قابلة للتعديل.</div>'
   +'<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:0 0 12px">'
   +'<input id="gf_q" type="search" placeholder="ابحث بالكود أو اسم النموذج أو المعيار…" style="flex:1;min-width:200px;padding:9px 12px;border:1px solid #e3ebf8;border-radius:12px;font:inherit;font-size:14px;color:'+ink+';background:#fff">'
   +'<span id="gf_n" style="color:'+mut+';font-size:13px"></span></div>'
   +'<div id="gf_list" style="display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(280px,1fr))"></div>'
   +'<div style="color:'+mut+';font-size:12px;margin:14px 0 0">إعداد القسم و تقديمه: دينا عادل — إدارة سلامة المرضى</div>'+'<div style="color:'+mut+';font-size:12px;margin:2px 0 0">\u0635\u062f\u0642\u0629 \u062c\u0627\u0631\u064a\u0629 \u0639\u0646 \u0648\u0627\u0644\u062f\u0649 \u0648\u0648\u0627\u0644\u062f\u062a\u0649 \u0631\u062d\u0645\u0647\u0645\u0627 \u0627\u0644\u0644\u0647</div>'
   +'<div style="color:'+mut+';font-size:12px;margin-top:10px;line-height:1.8">النماذج استرشادية، ولكل مستشفى الحق في اختيار نموذج خاص به بما لا يخالف المعايير. أي تعديل على نموذج يُصدر بإصدار جديد ويُسحب القديم من التداول.</div>';
  var list=m.querySelector('#gf_list'),q=m.querySelector('#gf_q'),n=m.querySelector('#gf_n');
  function card(f){
   return '<div style="background:#fff;border:1px solid #e3ebf8;border-radius:'+r+';padding:12px;display:flex;flex-direction:column;gap:8px">'
    +'<div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline">'
    +'<b style="color:'+blue+';font-size:13px">'+esc(f.c)+'</b>'
    +'<span style="color:'+mut+';font-size:12px">صفحة '+esc(f.pg)+'</span></div>'
    +'<div style="color:'+ink+';font-size:14px;font-weight:700;line-height:1.5">'+esc(f.ar)+'</div>'
    +'<div style="color:'+mut+';font-size:12px;line-height:1.7">المعيار <b style="color:'+ink+'">'+esc(f.std)+'</b> · جهة الحفظ: '+esc(f.keep)+' · مدة الحفظ: '+esc(f.ret)+'</div>'
    +'<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:auto">'
    +'<button type="button" class="btn sm" data-prev="'+esc(f.c)+'">عرض النموذج</button>'
    +'<a class="btn sm ghost" style="text-decoration:none" href="'+fileUrl(f.f)+'" download>تحميل Word</a>'
    +'<button type="button" class="btn sm ghost" data-prevx="'+esc(f.c)+'">عرض الشرح</button>'
    +'<a class="btn sm ghost" style="text-decoration:none" href="'+fileUrl(f.x)+'" download>تحميل الشرح Word</a>'
    +'</div></div>';
  }
  function draw(term){
   var t=(term||'').trim().toLowerCase();
   var rows=F.filter(function(f){if(!t)return true;
     return (f.c+' '+f.ar+' '+f.std+' '+f.keep+' '+f.ret).toLowerCase().indexOf(t)>=0;});
   n.textContent=rows.length+' نموذج';
   list.innerHTML=rows.map(card).join('')||'<div style="color:'+mut+'">لا نتائج</div>';
  }
  function preview(code,isX){
   var f=null,i;for(i=0;i<F.length;i++){if(F[i].c===code){f=F[i];break}}
   if(!f)return;
   var doc=isX?f.x:f.f,ttl=(isX?'شرح ':'')+f.ar;
   m.innerHTML='<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:10px 0 10px">'
    +'<button type="button" id="gf_back" class="btn sm ghost" style="cursor:pointer">→ رجوع إلى النماذج</button>'
    +'<div style="color:'+ink+';font-size:14px;font-weight:700">'+esc(f.c)+' · '+esc(ttl)+'</div>'
    +'<a class="btn sm" style="text-decoration:none" href="'+fileUrl(doc)+'" download>تحميل Word</a></div>'
    +'<iframe src="'+prevUrl(doc)+'" sandbox="'+SB+'" referrerpolicy="no-referrer" title="'+esc(ttl)+'" style="width:100%;height:calc(100vh - 250px);min-height:420px;border:1px solid #e3ebf8;border-radius:'+r+';background:#fff"></iframe>';
   m.querySelector('#gf_back').onclick=function(){page()};
  }
  list.addEventListener('click',function(e){
   var b=e.target.closest?e.target.closest('button'):null;if(!b)return;
   if(b.getAttribute('data-prev')){preview(b.getAttribute('data-prev'),false)}
   else if(b.getAttribute('data-prevx')){preview(b.getAttribute('data-prevx'),true)}
  });
  q.oninput=function(){draw(q.value)};
  draw('');
 }
 PAGES.frm=function(){try{page()}catch(e){try{console.error('GAHAR_FORMS',e)}catch(_){}}};
}catch(e){try{console.error('GAHAR_FORMS',e)}catch(_){}}
})();

/*__GAHAR_TABFIX v15 : put the plans/projects switch below the page toolbar so the fixed header stops covering it*/
(function(){
try{
 var PAGES=(0,eval)('PAGES');
 var orig=PAGES.capa;
 PAGES.capa=async function(){
  await orig.apply(this,arguments);
  var m=document.getElementById('main');if(!m)return;
  var bar=m.querySelector('#cp_tabs');if(!bar)return;
  var top=m.querySelector('.top');
  if(top&&top.parentNode===m&&top.nextSibling!==bar){m.insertBefore(bar,top.nextSibling)}
  bar.style.margin='10px 0 10px';
 };
}catch(e){try{console.error('GAHAR_TABFIX',e)}catch(_){}}
})();

/*__GAHAR_NATIVE2 v16 : native المعايير + الفيديوهات + الوحدات inside our own chrome*/
(function(){
try{
 var CH={"APC": "شروط الاعتماد ومتطلباته", "PCC": "الثقافة المحورية حول المريض", "ACT": "الوصول واستمرارية الرعاية", "ICD": "تقديم الرعاية المتكاملة", "CSS": "خدمات الرعاية الحرجة والخاصة", "DAS": "الخدمات التشخيصية والمساندة", "SAS": "الجراحة والتخدير والتهدئة", "MMS": "إدارة الأدوية وسلامتها", "EFS": "سلامة المنشأة والبيئة والطوارئ", "IPC": "مكافحة العدوى", "OGM": "التنظيم والإدارة", "CAI": "التقييم والمشاركة المجتمعية", "WFM": "القوى العاملة", "IMT": "إدارة المعلومات والتقنية", "QPI": "الجودة وتحسين الأداء", "RSK": "إدارة المخاطر", "REF": "وثائق مرجعية (السياسة الأم والنموذج)", "ATH": "المستشفيات الأكاديمية والتعليمية", "GSR": "جسر — متطلبات السلامة العامة (GSR)", "IRS": "الإبلاغ عن الأحداث العارضة", "SIP": "معايير السلامة والصحة المهنية", "SER": "سلسلة عامة"};
 var ORD=["IPC","OGM","CAI","WFM","IMT","QPI","APC","EFS","ICD","MMS","PCC","SIP"];
 var CACHE={};
 function V(n){var v=getComputedStyle(document.documentElement).getPropertyValue(n);return (v||'').trim()}
 function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 var DATA_V='20261210i';
 function dver(u){return u+(u.indexOf('?')<0?'?':'&')+'v='+DATA_V}
 function jget(p){if(CACHE[p])return CACHE[p];CACHE[p]=fetch(dver(p),{cache:'force-cache'}).then(function(r){if(!r.ok)throw new Error('http '+r.status);return r.json()}).catch(function(e){CACHE[p]=null;throw e});return CACHE[p]}
 function tok(){return {blue:V('--blue')||'#1b4fa3',mut:V('--mut')||'#6b7a99',ink:V('--ink')||'#16294d',r:V('--r')||'18px'}}
 function panel(){
  var m=document.getElementById('main');if(!m)return null;
  var p=document.getElementById('gx_panel');
  if(!p){p=document.createElement('div');p.id='gx_panel';p.style.cssText='margin:0';m.appendChild(p)}
  return p;
 }
 function showNative(k){
  var lib=document.getElementById('gx_lib'),host=document.getElementById('gx_host'),bar=document.getElementById('gx_tabs'),p=panel();
  if(lib)lib.style.display='none';
  if(host)Array.prototype.forEach.call(host.children,function(c){c.style.display='none'});
  if(bar)Array.prototype.forEach.call(bar.querySelectorAll('button'),function(b){b.classList.toggle('on',b.dataset.gx===k)});
  if(p)p.style.display='';
  return p;
 }
 function busy(p,msg){p.innerHTML='<div style="color:'+(V('--mut')||'#6b7a99')+';font-size:13px;padding:12px 2px">'+esc(msg||'جارٍ التحميل…')+'</div>'}
 function player(url,title){
  var p=panel(),t=tok();
  var wrap=document.createElement('div');
  wrap.style.cssText='background:#0b1a33;border-radius:'+t.r+';padding:8px;margin:0 0 12px';
  wrap.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:2px 4px 8px">'
   +'<div style="color:#fff;font-size:13px;font-weight:700">'+esc(title||'')+'</div>'
   +'<button type="button" class="btn sm ghost" id="gv_close" style="cursor:pointer">إغلاق</button></div>'
   +'<video controls autoplay playsinline src="'+esc(url)+'" style="width:100%;max-height:62vh;border-radius:12px;background:#000;display:block"></video>';
  var old=document.getElementById('gv_wrap');if(old)old.remove();
  wrap.id='gv_wrap';
  p.insertBefore(wrap,p.firstChild);
  var b=wrap.querySelector('#gv_close');if(b)b.onclick=function(){wrap.remove()};
  try{wrap.scrollIntoView({block:'start'})}catch(e){}
 }
 function rowBtn(label,meta,onclick){
  var t=tok();
  var d=document.createElement('button');
  d.type='button';
  d.style.cssText='text-align:right;cursor:pointer;background:#fff;border:1px solid #e3ebf8;border-radius:'+t.r+';padding:10px 12px;font:inherit;color:'+t.ink+';display:block;width:100%';
  d.innerHTML='<div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline">'
   +'<b style="color:'+t.blue+';font-size:13px">'+esc(label)+'</b>'
   +'<span style="color:'+t.mut+';font-size:12px">'+esc(meta||'')+'</span></div>';
  d.onclick=onclick;return d;
 }
 /* ---------- المعايير ---------- */
 function renderStandards(p){
  busy(p);
  var SEARCH=null,SP=null;
  function corpus(){
   if(SEARCH)return Promise.resolve(SEARCH);
   if(SP)return SP;
   SP=jget('gahar-search.json').then(function(j){SEARCH=j||{};return SEARCH}).catch(function(){SP=null;return SEARCH||{}});
   return SP;
  }
  jget('gahar-index.json').then(function(d){
   var std=d.standards||[],t=tok();
   p.innerHTML='<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:0 0 10px">'
    +'<input id="gx_q" type="search" placeholder="ابحث بالكود أو الكلمة…" style="flex:1;min-width:180px;padding:9px 12px;border:1px solid #e3ebf8;border-radius:12px;font:inherit;font-size:14px;color:'+t.ink+';background:#fff">'
    +'<span id="gx_n" style="color:'+t.mut+';font-size:13px">'+std.length+' معيار</span></div>'
    +'<div id="gx_list" style="display:grid;gap:8px"></div>';
   var list=p.querySelector('#gx_list'),q=p.querySelector('#gx_q'),n=p.querySelector('#gx_n');
   function draw(term){
    var raw=(term||'').trim(),tl=raw.toLowerCase();
    var all=std.filter(function(s){if(!tl)return true;
      if((s.code||'').toLowerCase().indexOf(tl)>=0)return true;
      if((s.ar||'').indexOf(raw)>=0)return true;
      if((s.pname||'').toLowerCase().indexOf(tl)>=0)return true;
      if(SEARCH&&(SEARCH[s.id]||'').indexOf(raw)>=0)return true;
      return false;});
    var rows=all.slice(0,150);
    n.textContent=(tl?(all.length+' من '+std.length):String(std.length))+' معيار';
    list.innerHTML='';
    rows.forEach(function(s){
     list.appendChild(rowBtn(s.code,(CH[s.ch]||s.ch||'')+' · ص '+s.page,function(){detail(s)}));
    });
   }
   function detail(s){
    p.innerHTML='<div style="margin:0 0 10px"><button type="button" id="gx_back" class="btn sm ghost" style="cursor:pointer">→ رجوع</button></div>'
     +'<div style="padding:14px;border:1px solid #e3ebf8;border-radius:'+t.r+';background:#fff">'
     +'<div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:baseline">'
     +'<b style="color:'+t.blue+';font-size:16px">'+esc(s.code)+'</b>'
     +'<span style="color:'+t.mut+';font-size:12px">'+esc(CH[s.ch]||s.ch||'')+' · ص '+esc(s.page)+'</span></div>'
     +'<div style="color:'+t.ink+';font-size:15px;font-weight:700;margin:6px 0">'+esc(s.ar)+'</div>'
     +'<div id="gx_body" style="color:'+t.mut+';font-size:14px;line-height:1.9;white-space:pre-wrap">جارٍ التحميل…</div>'
     +'<div id="gx_links" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"></div></div>';
    p.querySelector('#gx_back').onclick=function(){renderStandards(p)};
    jget('gahar-std/'+encodeURIComponent(s.id)+'.json').then(function(j){
     var el=p.querySelector('#gx_body');
     if(el){el.style.color=t.ink;el.textContent=(j&&j.text)||'';}
     var ln=p.querySelector('#gx_links');
     if(ln&&j){var h='';
      if(j.pid)h+='<a class="btn sm ghost" style="text-decoration:none" target="_blank" rel="noopener noreferrer" href="https://drive.google.com/file/d/'+esc(j.pid)+'/view">السياسة (PDF)</a> ';
      if(j.pname)h+='<a class="btn sm ghost" style="text-decoration:none" target="_blank" rel="noopener noreferrer" href="https://math6-lessons-eg.github.io/gahar/forms/'+encodeURIComponent(j.pname)+'">النموذج</a>';
      ln.innerHTML=h;}
    }).catch(function(){var el=p.querySelector('#gx_body');if(el){el.style.color=t.mut;el.textContent='تعذر تحميل نص المعيار.';}});
   }
   q.oninput=function(){draw(q.value);if(!SEARCH)corpus().then(function(){if((q.value||'').trim())draw(q.value)})};
   draw('');
   setTimeout(function(){try{corpus()}catch(e){}},700);
  }).catch(function(){p.innerHTML='<div style="color:'+(V('--mut')||'#6b7a99')+';padding:10px">تعذر تحميل بيانات المعايير.</div>'});
 }

/* ---------- الفيديوهات ---------- */
 function renderVideos(p){
  busy(p);
  jget('gahar-videos.json').then(function(v){
   var t=tok(),codes=Object.keys(v||{});
   p.innerHTML='<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:0 0 10px">'
    +'<input id="gv_q" type="search" placeholder="ابحث بكود المعيار أو اسم الفيديو…" style="flex:1;min-width:180px;padding:9px 12px;border:1px solid #e3ebf8;border-radius:12px;font:inherit;font-size:14px;color:'+t.ink+';background:#fff">'
    +'<span id="gv_n" style="color:'+t.mut+';font-size:13px">'+codes.length+' فيديو</span></div>'
    +'<div id="gv_list" data-grp="1" style="display:grid;gap:8px"></div>';
   var list=p.querySelector('#gv_list'),q=p.querySelector('#gv_q'),n=p.querySelector('#gv_n');
   function chOf(c){return (/^S2-EP/.test(c)?'S2A':(/^S2-K/.test(c)?'S2B':String(c).slice(0,3)))}
   function draw(term){
    var raw=(term||'').trim(),tl=raw.toLowerCase();
    var all=codes.filter(function(c){var o=v[c]||{};if(!tl)return true;
      return c.toLowerCase().indexOf(tl)>=0||String(o.title||'').indexOf(raw)>=0;});
    var byCh={};all.forEach(function(c){var ch=chOf(c);(byCh[ch]=byCh[ch]||[]).push(c)});
    var order=ORD.filter(function(c){return byCh[c]}).concat(Object.keys(byCh).filter(function(c){return ORD.indexOf(c)<0}));
    n.textContent=(tl?(all.length+' من '+codes.length):String(codes.length))+' فيديو على '+order.length+' فصلًا';
    var h='';
    order.forEach(function(ch){
     var cov='gahar-cover-'+ch+'.jpg';
     h+='<details class="gv_ch" style="background:#fff;border:1px solid #e3ebf8;border-radius:14px;padding:10px;margin:0 0 10px">'
      +'<summary style="cursor:pointer;list-style:none;display:block">'
      +'<img src="'+cov+'" alt="" loading="lazy" style="width:100%;aspect-ratio:3.5/1;height:auto;object-fit:cover;border-radius:10px;display:block;margin:0 0 8px" onerror="this.remove()">'
      +'<div style="margin:0 0 2px;padding:0 2px 6px;display:flex;justify-content:space-between;align-items:baseline"><b style="color:#0f3270;font-size:14px">'+esc(CH[ch]||ch)+' <span style="color:#1b4fa3;font-size:13px;font-weight:700">· '+esc(ch)+'</span></b><span style="color:#6b7a99;font-size:12px">'+byCh[ch].length+' فيديو ▾</span></div>'
      +'</summary><div class="gv_body" style="padding-top:8px;border-top:2px solid #e3ebf8">';
     byCh[ch].forEach(function(c){
      var o=v[c]||{};
      h+='<button type="button" class="gv_row" data-u="'+esc(o.url||'')+'" data-t="'+esc(o.title||c)+'" style="text-align:right;cursor:pointer;background:#f9fbff;border:1px solid #e3ebf8;border-radius:12px;padding:10px 12px;font:inherit;display:block;width:100%;margin:0 0 8px;color:#16294d"><div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline"><b style="color:#1b4fa3;font-size:13px">'+esc(c)+'</b><span style="color:#6b7a99;font-size:12px">'+esc(o.title||'')+'</span></div></button>';
     });
     h+='</div></details>';
    });
    list.innerHTML=h;
    Array.prototype.forEach.call(list.querySelectorAll('.gv_row'),function(b){
     b.onclick=function(){player(b.getAttribute('data-u'),b.getAttribute('data-t'))};
    });
   }
   q.oninput=function(){draw(q.value)};
   draw('');
  }).catch(function(){p.innerHTML='<div style="color:#6b7a99;padding:10px">تعذر تحميل قائمة الفيديوهات.</div>'});
 }
 /* ---------- الوحدات ---------- */
 function renderUnits(p,ch){
  busy(p);
  var t=tok();
  jget('gahar-units.json').then(function(all){
   all=all||[];
   if(!ch){
    var byCh={};all.forEach(function(u){if(u.ch==='SER')return;(byCh[u.ch]=byCh[u.ch]||[]).push(u)});
    var order=ORD.concat(Object.keys(byCh).filter(function(k){return ORD.indexOf(k)<0}));
    p.innerHTML='<div style="color:'+t.mut+';font-size:13px;margin:0 0 10px">'+all.length+' فيديو على '+Object.keys(byCh).length+' فصلًا.</div><div id="gu_grid" style="display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));align-items:start;align-content:start"></div>';
    var g=p.querySelector('#gu_grid');
    order.forEach(function(code){
     var list=byCh[code];if(!list)return;
     var b=document.createElement('div');
     b.setAttribute('role','button');b.tabIndex=0;
     b.style.cssText='cursor:pointer;background:#fff;border:1px solid #e3ebf8;border-radius:'+t.r+';padding:10px;font:inherit;color:'+t.ink+';display:block;align-self:start;height:auto;box-sizing:border-box';
     b.innerHTML='<img src="gahar-cover-'+esc(code)+'.jpg" alt="" loading="lazy" onerror="this.remove()" style="display:block;width:100%;aspect-ratio:3.5/1;height:auto;object-fit:cover;border-radius:10px;margin:0 0 8px">'
      +'<div style="margin:0;padding:0 2px 2px;display:flex;justify-content:space-between;align-items:baseline;gap:8px">'
      +'<b style="color:#0f3270;font-size:14px">'+esc(CH[code]||code)+' <span style="color:#1b4fa3;font-size:13px;font-weight:700">· '+esc(code)+'</span></b>'
      +'<span style="color:#6b7a99;font-size:12px">'+list.length+' فيديو</span></div>';
     b.onclick=function(){renderUnits(p,code)};
     g.appendChild(b);
    });
    return;
   }
   var rows=all.filter(function(u){return u.ch===ch}).sort(function(a,b){
     if(a.n===null)return -1;if(b.n===null)return 1;return a.n-b.n;});
   p.innerHTML='<div style="margin:0 0 10px"><button type="button" id="gu_back" class="btn sm ghost" style="cursor:pointer">→ كل الفصول</button></div>'
    +'<div style="color:'+t.ink+';font-size:15px;font-weight:700;margin:0 0 10px">'+esc(CH[ch]||ch)+' <span style="color:'+t.mut+';font-size:12px;font-weight:400">'+rows.length+' فيديو</span></div>'
    +'<div id="gu_list" style="display:grid;gap:8px"></div>';
   p.querySelector('#gu_back').onclick=function(){renderUnits(p)};
   var list=p.querySelector('#gu_list');
   rows.forEach(function(u){
    list.appendChild(rowBtn(u.k,(u.n===null?'مدخل':u.t),function(){player(u.u,u.t)}));
   });
  }).catch(function(){p.innerHTML='<div style="color:#6b7a99;padding:10px">تعذر تحميل قائمة الوحدات.</div>'});
 }
 var RENDER={h:renderStandards,v:renderVideos,u:function(p){renderUnits(p)}};
 document.addEventListener('click',function(e){
  var b=e.target&&e.target.closest?e.target.closest('#gx_tabs button[data-gx]'):null;
  if(!b)return;
  var k=b.dataset.gx;
  if(k!=='h'&&k!=='v'&&k!=='u')return;
  e.preventDefault();e.stopPropagation();
  var p=showNative(k);if(!p)return;
  RENDER[k](p);
 },true);
}catch(e){try{console.error('GAHAR_NATIVE2',e)}catch(_){}}
})();

/*__GAHAR_RM v17 : native إدارة المخاطر section (12 episodes) from our hosted gahar-rm.json*/
(function(){
try{
 var PAGES=(0,eval)('PAGES');
 function V(n){var v=getComputedStyle(document.documentElement).getPropertyValue(n);return (v||'').trim()}
 function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 var D=null,L=null;
 function load(){if(D)return Promise.resolve(D);if(L)return L;
  L=fetch('gahar-rm.json',{cache:'force-cache'}).then(function(r){if(!r.ok)throw new Error('http '+r.status);return r.json()}).then(function(j){D=j;return j}).catch(function(e){L=null;throw e});
  return L}
 function page(){
  var m=document.getElementById('main');if(!m)return;
  var t={blue:V('--blue')||'#1b4fa3',mut:V('--mut')||'#6b7a99',ink:V('--ink')||'#16294d',r:V('--r')||'18px'};
  m.innerHTML='<div class="h1" style="margin:10px 0 4px;font-weight:700">إدارة المخاطر — النسخة المعدلة</div>'
   +'<div style="color:'+t.mut+';font-size:13px;margin:0 0 4px">سلسلة تدريبية في ١٢ حلقة — من تعريف الخطر لحد خطة الـ٣٠ يوم، بترتيب الحلقات.</div>'
   +'<div style="color:'+t.mut+';font-size:12px;margin:0 0 12px">دينا عادل، مسؤول التدريب بإدارة سلامة المرضى</div>'
   +'<div id="rm_play"></div><div id="rm_list" style="display:grid;gap:8px"><div style="color:'+t.mut+';font-size:13px">جارٍ التحميل…</div></div>';
  var list=m.querySelector('#rm_list'),play=m.querySelector('#rm_play');
  load().then(function(j){
   var v=(j&&j.videos)||[];
   v.sort(function(a,b){return (a.n||99)-(b.n||99)});
   if(!v.length){list.innerHTML='<div style="color:'+t.mut+'">لا توجد حلقات.</div>';return}
   list.innerHTML='';
   v.forEach(function(x){
    var b=document.createElement('button');
    b.type='button';
    b.style.cssText='text-align:right;cursor:pointer;background:#fff;border:1px solid #e3ebf8;border-radius:'+t.r+';padding:10px 12px;font:inherit;color:'+t.ink+';display:block;width:100%';
    var rcov='gahar-risk-'+String(x.code||'').replace(/[^A-Za-z0-9]/g,'')+'.jpg';
    b.innerHTML='<img src="'+rcov+'" alt="" loading="lazy" style="width:100%;height:96px;object-fit:cover;border-radius:10px;display:block;margin:0 0 8px" onerror="this.remove()">'
     +'<div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline">'
     +'<b style="color:'+t.blue+';font-size:13px">'+esc(x.code)+'</b>'
     +'<span style="color:'+t.mut+';font-size:12px">'+esc(x.dur||'')+'</span></div>'
     +'<div style="font-size:14px;font-weight:700;margin-top:4px">'+esc(x.t)+'</div>';
    b.onclick=function(){
     play.innerHTML='<div style="background:#0b1a33;border-radius:'+t.r+';padding:8px;margin:0 0 12px">'
      +'<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:2px 4px 8px">'
      +'<div style="color:#fff;font-size:13px;font-weight:700">'+esc(x.code+' · '+x.t)+'</div>'
      +'<button type="button" class="btn sm ghost" id="rm_close" style="cursor:pointer">إغلاق</button></div>'
      +'<video controls autoplay playsinline src="'+esc(x.url)+'" style="width:100%;max-height:62vh;border-radius:12px;background:#000;display:block"></video></div>';
     play.querySelector('#rm_close').onclick=function(){play.innerHTML=''};
     try{play.scrollIntoView({block:'start'})}catch(e){}
    };
    list.appendChild(b);
   });
  }).catch(function(){list.innerHTML='<div style="color:'+t.mut+'">تعذر تحميل حلقات إدارة المخاطر.</div>'});
 }
 PAGES.rmrisk=function(){try{page()}catch(e){try{console.error('GAHAR_RM',e)}catch(_){}}};
 window.__rmrisk=page;
 var orig=PAGES.risk;
 PAGES.risk=async function(){
  var r=orig.apply(this,arguments);
  if(r&&typeof r.then==='function'){try{await r}catch(e){}}
  var m=document.getElementById('main');
  if(!m||m.querySelector('#rm_series'))return r;
  var t={blue:V('--blue')||'#1b4fa3',mut:V('--mut')||'#6b7a99',ink:V('--ink')||'#16294d',r:V('--r')||'18px'};
  var box=document.createElement('div');
  box.id='rm_series';
  box.style.cssText='margin:18px 0 0';
  box.innerHTML='<div style="color:'+t.ink+';font-size:15px;font-weight:700;margin:0 0 4px">السلسلة التدريبية — ١٢ حلقة</div>'
   +'<div style="color:'+t.mut+';font-size:12px;margin:0 0 2px">إعداد القسم و تقديمه: دينا عادل — إدارة سلامة المرضى</div>'
   +'<div style="color:'+t.mut+';font-size:12px;margin:0 0 10px">صدقة جارية عن والدى ووالدتى رحمهما الله</div>'
   +'<div id="rm_play2"></div><div id="rm_list2" style="display:grid;gap:8px"><div style="color:'+t.mut+';font-size:13px">جارٍ التحميل…</div></div>';
  m.appendChild(box);
  var list=box.querySelector('#rm_list2'),play=box.querySelector('#rm_play2');
  load().then(function(j){
   var v=(j&&j.videos)||[];
   v.sort(function(a,b){return (a.n||99)-(b.n||99)});
   if(!v.length){list.innerHTML='<div style="color:'+t.mut+'">لا توجد حلقات.</div>';return}
   list.innerHTML='';
   v.forEach(function(x){
    var b=document.createElement('button');
    b.type='button';
    b.style.cssText='text-align:right;cursor:pointer;background:#fff;border:1px solid #e3ebf8;border-radius:'+t.r+';padding:10px 12px;font:inherit;color:'+t.ink+';display:block;width:100%';
    var rcov='gahar-risk-'+String(x.code||'').replace(/[^A-Za-z0-9]/g,'')+'.jpg';
    b.innerHTML='<img src="'+rcov+'" alt="" loading="lazy" style="width:100%;height:96px;object-fit:cover;border-radius:10px;display:block;margin:0 0 8px" onerror="this.remove()">'
     +'<div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline">'
     +'<b style="color:'+t.blue+';font-size:13px">'+esc(x.code)+'</b>'
     +'<span style="color:'+t.mut+';font-size:12px">'+esc(x.dur||'')+'</span></div>'
     +'<div style="font-size:14px;font-weight:700;margin-top:4px">'+esc(x.t)+'</div>';
    b.onclick=function(){
     play.innerHTML='<div style="background:#0b1a33;border-radius:'+t.r+';padding:8px;margin:0 0 12px">'
      +'<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:2px 4px 8px">'
      +'<div style="color:#fff;font-size:13px;font-weight:700">'+esc(x.code+' · '+x.t)+'</div>'
      +'<button type="button" class="btn sm ghost" id="rm_close2" style="cursor:pointer">إغلاق</button></div>'
      +'<video controls autoplay playsinline src="'+esc(x.url)+'" style="width:100%;max-height:62vh;border-radius:12px;background:#000;display:block"></video></div>';
     play.querySelector('#rm_close2').onclick=function(){play.innerHTML=''};
     try{play.scrollIntoView({block:'start'})}catch(e){}
    };
    list.appendChild(b);
   });
  }).catch(function(){list.innerHTML='<div style="color:'+t.mut+'">تعذر تحميل الحلقات.</div>'});
  return r;
 };
}catch(e){try{console.error('GAHAR_RM',e)}catch(_){}}
})();

/*__GAHAR_QUIZ v18*/
(function(){
 try{
  var P=(0,eval)("PAGES"); if(!P||typeof P.tests!=="function"||P.tests.__wg) return;
  var orig=P.tests;
  var EMBED="https://wayground.com/embed/quiz/6b1855b5ae335954dc348411";
  var html=function(){
   return '<div style="display:flex;align-items:center;gap:10px;margin:0 0 10px;flex-wrap:wrap"><div style="font-weight:800;font-size:18px;color:#0f3270">🎯 اختبار الإبلاغ عن الأحداث العارضة (OVR)</div><div style="font-size:13px;color:#6b7280">اختبار جهار الرسمي — ٢٥ سؤال</div></div>'
   +'<div style="background:#fff;border:1px solid #dbe4f3;border-radius:16px;padding:10px;box-shadow:0 2px 10px #0f32700d"><iframe src="'+EMBED+'" title="اختبار الإبلاغ عن الأحداث العارضة" allow="fullscreen; autoplay" allowfullscreen loading="lazy" style="width:100%;height:min(78vh,760px);min-height:420px;border:0;border-radius:12px;display:block;background:#f6f7fa"></iframe></div>'
   +'<div style="margin-top:12px;text-align:center;font-size:13px;color:#0f3270;line-height:1.9"><div style="font-weight:700">إعداد القسم و تقديمه: دينا عادل — إدارة سلامة المرضى</div><div style="color:#6b7280">صدقة جارية عن والدى ووالدتى رحمهما الله</div></div>';
  };
  P.tests=async function(){
   await orig.apply(this,arguments);
   try{
    var st=P._t||{}; var M=document.getElementById("main"); if(!M) return;
    if(st.tab==="wg"){ M.innerHTML=html(); return; }
    if(M.querySelector('button[data-t="wg"]')) return;
    var bs=M.querySelectorAll("button[data-t]"); if(!bs.length) return;
    var last=bs[bs.length-1];
    var b=document.createElement("button"); b.className="btn sm ghost"; b.setAttribute("data-t","wg");
    b.textContent="🎯 اختبار جهار (Wayground)";
    b.onclick=function(){ st.tab="wg"; P.tests(); };
    last.parentNode.appendChild(b);
   }catch(e){}
  };
  P.tests.__wg=1;
 }catch(e){try{console.error("GAHAR_QUIZ",e)}catch(_){}}
})();

/*__GAHAR_QUIZ v20 : لعبة سريعة card (opens Wayground in a new tab) + credits on gahar tabs*/
(function(){
 try{
  var EMBED="https://wayground.com/embed/quiz/6b1855b5ae335954dc348411";
  var CRED='<div style="margin-top:14px;font-size:13px;line-height:1.9;color:#0f3270"><div style="font-weight:700">إعداد القسم و تقديمه: دينا عادل — إدارة سلامة المرضى</div><div style="color:#6b7280">صدقة جارية عن والدى ووالدتى رحمهما الله</div></div>';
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
     card.innerHTML='<div style="font-size:50px">🎯</div><h3 style="margin:10px 0 6px;color:var(--navy);font-size:17px">لعبة سريعة</h3><p style="color:var(--mut);font-size:13px;line-height:1.9;margin:0 0 14px">لعبة سريعة في الإبلاغ عن الأحداث العارضة (OVR) — ٢٥ سؤال على Wayground. اضغط «العب» وهتفتح في تاب جديد.</p><button class="btn gold" id="wg_play" style="padding:10px 30px;font-size:16px">▶ العب</button>'+CRED;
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
  function cur(){var b=document.querySelector("#gx_tabs button.on");return b?(b.getAttribute("data-gx")||""):""}
  function cred(k){
   var d=document.createElement("div");d.className="gx_credit";d.setAttribute("data-k",k);
   d.style.cssText="margin:18px 0 4px;text-align:center;font-size:13px;line-height:1.9;color:#0f3270";
   d.innerHTML='<div style="font-weight:700">إعداد القسم و تقديمه: دينا عادل — إدارة سلامة المرضى</div><div style="color:#6b7280">صدقة جارية عن والدى ووالدتى رحمهما الله</div>';
   return d;
  }
  function fix(){
   var p=document.getElementById("gx_panel"); if(!p) return;
   var k=cur(); if(!k||!LAB[k]) return;
   var e=p.querySelector(".gx_credit");
   if(e&&e.getAttribute("data-k")===k&&e===p.lastElementChild) return;
   if(e)e.remove();
   p.appendChild(cred(k));
  }
  var tt=null;
  var mo=new MutationObserver(function(){clearTimeout(tt);tt=setTimeout(fix,400)});
  mo.observe(document.body,{childList:true,subtree:true});
 }catch(e){try{console.error("GAHAR_QUIZ",e)}catch(_){}}
})();

/*__GAHAR_QUIZ v21 : لعبة سريعة card + credits on gahar tabs (click-tracked)*/
(function(){
 try{
  var EMBED="https://wayground.com/embed/quiz/6b1855b5ae335954dc348411";
  var CRED='<div style="margin-top:14px;font-size:13px;line-height:1.9;color:#0f3270"><div style="font-weight:700">إعداد القسم و تقديمه: دينا عادل — إدارة سلامة المرضى</div><div style="color:#6b7280">صدقة جارية عن والدى ووالدتى رحمهما الله</div></div>';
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
     card.innerHTML='<div style="font-size:50px">🎯</div><h3 style="margin:10px 0 6px;color:var(--navy);font-size:17px">لعبة سريعة</h3><p style="color:var(--mut);font-size:13px;line-height:1.9;margin:0 0 14px">لعبة سريعة في الإبلاغ عن الأحداث العارضة (OVR) — ٢٥ سؤال على Wayground. اضغط «العب» وهتفتح في تاب جديد.</p><button class="btn gold" id="wg_play" style="padding:10px 30px;font-size:16px">▶ العب</button>'+CRED;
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
   if(b){lastK=b.getAttribute("data-gx")||"";setTimeout(fix,500);setTimeout(fix,1500)}
  },true);
  function cur(){
   var on=document.querySelector("#gx_tabs button.on");
   if(on&&on.getAttribute("data-gx"))return on.getAttribute("data-gx");
   return lastK;
  }
  function cred(k){
   var d=document.createElement("div");d.className="gx_credit";d.setAttribute("data-k",k);
   d.style.cssText="margin:18px 0 4px;text-align:center;font-size:13px;line-height:1.9;color:#0f3270";
   d.innerHTML='<div style="font-weight:700">إعداد القسم و تقديمه: دينا عادل — إدارة سلامة المرضى</div><div style="color:#6b7280">صدقة جارية عن والدى ووالدتى رحمهما الله</div>';
   return d;
  }
  function fix(){
   var p=document.getElementById("gx_panel"); if(!p) return;
   var k=cur(); if(!k||!LAB[k]) return;
   var e=p.querySelector(".gx_credit");
   if(e&&e.getAttribute("data-k")===k&&e===p.lastElementChild) return;
   if(e)e.remove();
   p.appendChild(cred(k));
  }
  var tt=null;
  var mo=new MutationObserver(function(){clearTimeout(tt);tt=setTimeout(fix,400)});
  mo.observe(document.body,{childList:true,subtree:true});
 }catch(e){try{console.error("GAHAR_QUIZ",e)}catch(_){}}
})();


/*__PSM_NAVGUARD v1 : التنقل السريع مايسيبش محتوى صفحة قديمة على الشاشة.
   كل نداء صفحة بياخد رقم دور؛ أي رندر قديم لسه مستني بيانات بيتلغي قبل ما يكتب. */
(function(){
try{
 var P=(0,eval)('PAGES'); if(!P) return;
 Object.keys(P).forEach(function(k){
  var f=P[k];
  if(typeof f!=='function'||f.__ng) return;
  var w=function(){ try{ if(window.PSM_TOK) window.PSM_TOK(); }catch(e){} return f.apply(this,arguments); };
  w.__ng=1; P[k]=w;
 });
}catch(e){try{console.error('PSM_NAVGUARD',e)}catch(_){}}
})();

/*__GAHAR_FORMS v17 : 292 forms + 18-chapter index, every file local in the repo*/
(function(){
try{
 var PAGES=(0,eval)('PAGES');
 var SB='allow-scripts allow-same-origin allow-popups allow-forms';
 var DATA=null,LOAD=null,CH=null,TERM='',CUR='',SHOW=40;
 function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function V(n){var v=getComputedStyle(document.documentElement).getPropertyValue(n);return (v||'').trim()}
 function tok(){return {blue:V('--blue')||'#1b4fa3',mut:V('--mut')||'#6b7a99',ink:V('--ink')||'#16294d',r:V('--r')||'18px'}}
 function load(){
  if(DATA)return Promise.resolve(DATA);
  if(LOAD)return LOAD;
  LOAD=fetch('gahar-forms-292.json',{cache:'force-cache'}).then(function(r){if(!r.ok)throw new Error('http '+r.status);return r.json()}).then(function(j){
    DATA=j;CH=j.meta.chapters||[];return j;
  }).catch(function(e){LOAD=null;throw e});
  return LOAD;
 }
 function rows(term,ch){
  var t=(term||'').trim().toLowerCase();
  return (DATA?DATA.forms:[]).filter(function(f){
    if(ch&&f.ch!==ch)return false;
    if(!t)return true;
    return (f.c+' '+f.ar+' '+f.std+' '+f.chr+' '+(f.keep||'')+' '+f.pg).toLowerCase().indexOf(t)>=0;
  });
 }
 function card(f,t){
  return '<div style="background:#fff;border:1px solid #e3ebf8;border-radius:'+t.r+';padding:12px;display:flex;flex-direction:column;gap:8px">'
   +'<div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline">'
   +'<b style="color:'+t.blue+';font-size:13px">'+esc(f.c)+'</b>'
   +'<span style="color:'+t.mut+';font-size:12px">صفحة '+esc(f.pg)+'</span></div>'
   +'<div style="color:'+t.ink+';font-size:14px;font-weight:700;line-height:1.5">'+esc(f.ar)+'</div>'
   +'<div style="color:'+t.mut+';font-size:12px;line-height:1.7">المعيار <b style="color:'+t.ink+'">'+esc(f.std)+'</b> · '+esc(f.chr)+'<br>جهة الحفظ: '+esc(f.keep||'—')+' · مدة الحفظ: '+esc(f.ret||'—')+'</div>'
   +'<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:auto">'
   +'<button type="button" class="btn sm" data-prev="'+esc(f.c)+'">عرض النموذج</button>'
   +'<a class="btn sm ghost" style="text-decoration:none" href="'+esc(f.doc)+'" download>تحميل Word</a>'
   +'<a class="btn sm ghost" style="text-decoration:none" href="'+esc(f.exp)+'" download>تحميل الشرح</a>'
   +'</div></div>';
 }
 function page(){
  var m=document.getElementById('main');if(!m)return;
  var t=tok();
  m.innerHTML='<div class="h1" style="margin:10px 0 4px;font-weight:700">مكتبة النماذج</div>'
   +'<div id="gf_sub" style="color:'+t.mut+';font-size:13px;margin:0 0 12px">جارٍ تحميل الفهرس…</div>'
   +'<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:0 0 10px">'
   +'<input id="gf_q" type="search" placeholder="ابحث بالكود أو اسم النموذج أو المعيار أو رقم الصفحة…" style="flex:1;min-width:200px;padding:9px 12px;border:1px solid #e3ebf8;border-radius:12px;font:inherit;font-size:14px;color:'+t.ink+';background:#fff">'
   +'<span id="gf_n" style="color:'+t.mut+';font-size:13px"></span></div>'
   +'<div id="gf_ch" style="display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));padding:2px 0 12px"></div>'
   +'<div id="gf_list" style="display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(280px,1fr))"></div>'
   +'<div id="gf_more" style="text-align:center;margin:14px 0 0"></div>'
   +'<div style="color:'+t.mut+';font-size:12px;margin:14px 0 0">إعداد القسم و تقديمه: دينا عادل — إدارة سلامة المرضى</div>'
   +'<div style="color:'+t.mut+';font-size:12px;margin:2px 0 0">\u0635\u062f\u0642\u0629 \u062c\u0627\u0631\u064a\u0629 \u0639\u0646 \u0648\u0627\u0644\u062f\u0649 \u0648\u0648\u0627\u0644\u062f\u062a\u0649 \u0631\u062d\u0645\u0647\u0645\u0627 \u0627\u0644\u0644\u0647</div>'
   +'<div style="color:'+t.mut+';font-size:12px;margin-top:10px;line-height:1.8">النماذج استرشادية، ولكل مستشفى الحق في اختيار نموذج خاص به بما لا يخالف المعايير. أي تعديل على نموذج يُصدر بإصدار جديد ويُسحب القديم من التداول.</div>';
  var list=m.querySelector('#gf_list'),q=m.querySelector('#gf_q'),n=m.querySelector('#gf_n'),chBox=m.querySelector('#gf_ch'),more=m.querySelector('#gf_more'),sub=m.querySelector('#gf_sub');
  function gcard(code,ar,cnt,on,img){
   var ring=on?'box-shadow:0 0 0 3px rgba(27,79,163,.45);border-color:'+t.blue:'';
   return '<button type="button" data-ch="'+esc(code)+'" style="padding:0;border:1px solid #e3ebf8;border-radius:'+t.r+';background:#fff;overflow:hidden;cursor:pointer;text-align:right;font:inherit;'+ring+'">'
    +(img?'<img src="'+esc(img)+'" alt="'+esc(ar)+'" loading="lazy" decoding="async" style="display:block;width:100%;aspect-ratio:3.5/1;object-fit:cover;background:#eef3fb">':'')
    +'<div style="padding:8px 10px 10px"><div style="color:'+t.blue+';font-size:13px;font-weight:700">'+esc(code)+'</div>'
    +'<div style="color:'+t.ink+';font-size:13px;line-height:1.5;margin-top:2px">'+esc(ar)+'</div>'
    +'<div style="color:'+t.mut+';font-size:12px;margin-top:4px">'+cnt+' نموذج</div></div></button>';
  }
  function drawChips(){
   var h=gcard('','كل النماذج',DATA.forms.length,!CUR,'');
   for(var i=0;i<CH.length;i++){var c=CH[i];h+=gcard(c.code,c.ar,c.n,CUR===c.code,'forms/cards/'+c.code+'.webp')}
   chBox.innerHTML=h;
  }
  function draw(){
   var rs=rows(TERM,CUR);
   n.textContent=rs.length+' نموذج';
   var slice=rs.slice(0,SHOW);
   list.innerHTML=slice.map(function(f){return card(f,t)}).join('')||'<div style="color:'+t.mut+'">لا نتائج</div>';
   more.innerHTML=rs.length>SHOW?'<button type="button" id="gf_morebtn" class="btn sm ghost">عرض المزيد ('+(rs.length-SHOW)+')</button>':'';
   var mb=more.querySelector('#gf_morebtn');
   if(mb)mb.onclick=function(){SHOW+=60;draw()};
  }
  function preview(code){
   var f=null,i;for(i=0;i<DATA.forms.length;i++){if(DATA.forms[i].c===code){f=DATA.forms[i];break}}
   if(!f)return;
   m.innerHTML='<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:10px 0 10px">'
    +'<button type="button" id="gf_back" class="btn sm ghost" style="cursor:pointer">→ رجوع إلى النماذج</button>'
    +'<div style="color:'+t.ink+';font-size:14px;font-weight:700">'+esc(f.c)+' · '+esc(f.ar)+'</div>'
    +'<span style="display:flex;gap:6px"><a class="btn sm" style="text-decoration:none" href="'+esc(f.doc)+'" download>تحميل Word</a>'
    +'<a class="btn sm ghost" style="text-decoration:none" href="'+esc(f.exp)+'" download>تحميل الشرح</a></span></div>'
    +'<iframe src="'+esc(f.prev)+'" sandbox="'+SB+'" referrerpolicy="no-referrer" title="'+esc(f.ar)+'" style="width:100%;height:calc(100vh - 250px);min-height:420px;border:1px solid #e3ebf8;border-radius:'+t.r+';background:#fff"></iframe>';
   m.querySelector('#gf_back').onclick=function(){page()};
  }
  chBox.addEventListener('click',function(e){
   var b=e.target.closest?e.target.closest('button[data-ch]'):null;if(!b)return;
   CUR=b.getAttribute('data-ch')||'';SHOW=40;drawChips();draw();
  });
  list.addEventListener('click',function(e){
   var b=e.target.closest?e.target.closest('button[data-prev]'):null;if(!b)return;
   preview(b.getAttribute('data-prev'));
  });
  q.oninput=function(){TERM=q.value;SHOW=40;draw()};
  load().then(function(){
   sub.textContent=DATA.forms.length+' نموذج استرشادي في '+CH.length+' بابًا، ولكل نموذج ملف شرحه. الملفات بصيغة Word قابلة للتعديل.';
   drawChips();draw();
  }).catch(function(e){
   sub.innerHTML='<span style="color:#b42318">تعذر تحميل فهرس النماذج — تأكد من الاتصال ثم أعد المحاولة.</span>';
   try{console.error('GAHAR_FORMS17',e)}catch(_){}
  });
 }
 PAGES.frm=function(){try{page()}catch(e){try{console.error('GAHAR_FORMS17',e)}catch(_){}}};
}catch(e){try{console.error('GAHAR_FORMS17',e)}catch(_){}}
})();

/* ===== زرار «👁 مراجعة» في أول كل تقرير (ماستر/سوبر فقط): معاينة جوه البرنامج، بدون طباعة ولا تنزيل ===== */
;(function(){
if(window.__RV2)return;window.__RV2=1;
const sup=()=>{try{return typeof isSuper==='function'&&isSuper()}catch(e){return false}};
let rvOn=0,rvTitle='';
const active=()=>rvOn>Date.now();
function shell(title){
 const old=document.getElementById('psm-rv2');if(old)old.remove();
 const d=document.createElement('div');d.id='psm-rv2';d.dir='rtl';
 d.style.cssText='position:fixed;inset:0;z-index:2147482000;background:#f4f7fc;display:flex;flex-direction:column;font-family:Tahoma,Cairo,sans-serif';
 const close=()=>{d.remove();document.removeEventListener('keydown',kd);window.removeEventListener('hashchange',close)};
 const kd=e=>{if(e.key==='Escape')close()};
 document.addEventListener('keydown',kd);window.addEventListener('hashchange',close);
 d.innerHTML='<div style="background:#0f3270;color:#fff;padding:12px 16px;display:flex;align-items:center;gap:10px"><b style="font-size:16px;flex:1">👁 مراجعة — '+String(title||'').replace(/[<>&]/g,'')+'</b><button type="button" id="rv2_x" style="min-height:40px;padding:0 16px;border:0;border-radius:10px;background:#d4a82a;color:#0f3270;font-weight:700;font-size:15px;cursor:pointer">إغلاق ✕</button></div><div id="rv2_b" style="flex:1;overflow:auto;padding:12px"></div>';
 d.querySelector('#rv2_x').onclick=close;
 document.body.appendChild(d);return d.querySelector('#rv2_b');
}
function showImgs(imgs){
 const b=shell(rvTitle);
 imgs.filter(Boolean).forEach((s,i,a)=>{const w=document.createElement('div');w.style.cssText='max-width:900px;margin:0 auto 12px;background:#fff;box-shadow:0 2px 10px #0f327026;border-radius:6px;overflow:hidden';
  const im=document.createElement('img');im.src=s;im.style.cssText='display:block;width:100%;height:auto';const c=document.createElement('div');c.style.cssText='font-size:12px;color:#6b7a99;text-align:center;padding:4px';c.textContent='صفحة '+(i+1)+' من '+a.length;w.appendChild(im);w.appendChild(c);b.appendChild(w)});
 setTimeout(()=>{const s=document.getElementById('rp_s');if(s&&/تنزيل/.test(s.textContent))s.textContent='تم ✔ المعاينة جاهزة'},60);
}
function showHtml(html){
 const b=shell(rvTitle);b.style.padding='0';b.style.overflow='hidden';
 const f=document.createElement('iframe');f.setAttribute('sandbox','allow-same-origin');f.style.cssText='border:0;width:100%;height:100%;background:#fff';f.srcdoc=html;b.appendChild(f);
}
/* window.open stub (reports that write into a new tab) */
const _open=window.open;
window.open=function(){
 if(active()&&(!arguments[0]||arguments[0]==='')){
  rvOn=0;let buf='';
  const st={closed:false,focus(){},print(){},close(){st.closed=true},document:{write(h){buf+=h},writeln(h){buf+=h},open(){},close(){if(buf)showHtml(buf);buf=''}}};
  return st;
 }
 return _open.apply(this,arguments);
};
/* jsPDF wrap (reports rendered to canvas pages then saved as PDF) */
function wrapJs(){
 const J=window.jspdf&&window.jspdf.jsPDF;if(!J||J.__rvw)return;
 function W(){
  const d=Reflect.construct(J,arguments,J);
  if(active()){rvOn=0;const imgs=[];
   d.addImage=function(a){imgs.push(typeof a==='string'?a:(a&&a.toDataURL?a.toDataURL('image/jpeg',0.9):null));return d};
   d.save=function(){showImgs(imgs);return d};
  }
  return d;
 }
 W.prototype=J.prototype;Object.keys(J).forEach(k=>{try{W[k]=J[k]}catch(e){}});W.API=J.API;W.__rvw=1;
 window.jspdf.jsPDF=W;
}
/* any ordinary click elsewhere cancels a pending review */
document.addEventListener('click',e=>{if(e.isTrusted&&!(e.target.closest&&e.target.closest('.rv2btn')))rvOn=0},true);
const SPECS=[
 {sel:'#cs_prn',kind:'prn',host:'top',label:'👁 مراجعة'},
 {sel:'#kp_prn',kind:'prn',host:'top',label:'👁 مراجعة'},
 {sel:'#kp_full',kind:'prn',host:'top',label:'👁 مراجعة التقرير الشامل'},
 {sel:'#sx_prn',kind:'prn',host:'top',label:'👁 مراجعة التقرير الشامل'},
 {sel:'#pe_hp',kind:'prn',host:'top',label:'👁 مراجعة تقرير المستشفى'},
 {sel:'#pe_ap',kind:'prn',host:'top',label:'👁 مراجعة التقرير الشامل'},
 {sel:'#inc_prn',kind:'pdf',host:'top',label:'👁 مراجعة'},
 {sel:'#rp_print',kind:'pdf',host:'top',label:'👁 مراجعة'},
 {sel:'#rp_go',kind:'pdf',host:'modal',label:'👁 مراجعة'},
 {sel:'[data-satrep="prn"]',kind:'prn',host:'self',label:'👁 مراجعة'},
 {sel:'[data-pdf]',kind:'pdf',host:'parent',label:'👁 مراجعة'},
 {sel:'#rs_pdf',kind:'pdf',host:'card',label:'👁 مراجعة'},
 {sel:'#svy_p',kind:'pdf',host:'modal',label:'👁 مراجعة'}
];
function place(e,sp,rv){
 if(sp.host==='top'){const t=e.closest('.top')||document.querySelector('#main .top');const h=t&&t.querySelector('h2');if(h){h.insertAdjacentElement('afterend',rv);return true}}
 if(sp.host==='self'){e.insertAdjacentElement('beforebegin',rv);return true}
 const w=document.createElement('div');w.className='rv2bar';w.style.cssText='margin:0 0 8px;display:flex;gap:6px';w.appendChild(rv);
 if(sp.host==='parent'){const p=e.parentElement;if(p){p.insertBefore(rv,p.firstChild);return true}}
 if(sp.host==='modal'){const mb=e.closest('#mb');const h=mb&&mb.querySelector('h3');if(h){h.insertAdjacentElement('afterend',w);return true}if(mb){mb.insertBefore(w,mb.children[1]||null);return true}}
 const c=e.closest('.card')||e.parentElement;if(c){c.insertBefore(w,c.firstChild);return true}
 return false;
}
const add=()=>{
 if(!sup())return;
 {const tr=document.getElementById('trn_rev');if(tr&&!tr.closest('.top')){const t=document.querySelector('#main .top h2');if(t)t.insertAdjacentElement('afterend',tr)}}
 SPECS.forEach(sp=>{document.querySelectorAll(sp.sel).forEach(e=>{
  if(e.dataset.rv2)return;
  const rv=document.createElement('button');rv.type='button';rv.className=(e.className||'btn sm ghost').replace(/\bgold\b/,'')+' rv2btn';rv.textContent=sp.label;rv.title='مراجعة التقرير داخل البرنامج بدون طباعة أو تنزيل';
  rv.style.cssText='background:#0f3270;color:#fff;border-color:#0f3270;margin-inline-end:6px';
  rv.onclick=async()=>{
   rvTitle=(e.closest('#mb')&&e.closest('#mb').querySelector('h3')?e.closest('#mb').querySelector('h3').textContent.replace(/^[^\u0600-\u06FF]+/,'').replace(/\s*PDF\s*$/,''):'')||(e.closest('.top')&&e.closest('.top').querySelector('h2')?e.closest('.top').querySelector('h2').textContent:'')||e.textContent||'التقرير';
   if(sp.kind==='prn'){window.__RVNEXT=true;setTimeout(()=>{window.__RVNEXT=false},10000);e.click();return}
   try{if(typeof loadPdfLibs==='function')await loadPdfLibs()}catch(_){}
   wrapJs();rvOn=Date.now()+300000;e.click();
  };
  if(place(e,sp,rv))e.dataset.rv2='1';
 })});
};
try{new MutationObserver(add).observe(document.body,{childList:true,subtree:true})}catch(e){}
window.PSM_RV2={showHtml:(h,t)=>{rvTitle=t||'';showHtml(h)}};
})();

/* ===== تنزيل كل صور البرنامج على الجهاز تلقائيًا (للعمل بدون نت) — كان زرار اختياري، بقى إجباري وصامت ===== */
;(function(){
if(window.__IMGDL)return;window.__IMGDL=1;
if(!('caches' in window))return;
const OFF='psm-offline-img-v1';
const ar=n=>Number(n).toLocaleString('ar-EG');
const mb=b=>ar((b/1048576).toFixed(1));
let man=null,running=false,cancel=false;
async function getMan(){if(man)return man;const r=await fetch('images-manifest.json',{cache:'no-cache',headers:{'x-psm-dl':'1'}});if(!r.ok)throw new Error('manifest');man=await r.json();return man}
const abs=p=>new URL(p,location.href.split('#')[0].split('?')[0]).href;
async function cachedSet(){const c=await caches.open(OFF);const ks=await c.keys();return new Set(ks.map(k=>k.url))}
/* التنزيل بقى إجباري وتلقائي (كان زر اختياري): أول ما الشاشة الرئيسية تفتح بنكمّل أي صور
   ناقصة من غير أي ضغطة ومن غير سؤال. لو النت قطع، بنحاول تاني في أول فتحة بعد كده. */
let autoTried=false;
async function auto(box){
 if(running||autoTried)return;
 autoTried=true;
 let m;try{m=await getMan()}catch(e){autoTried=false;return}
 let have;try{have=await cachedSet()}catch(e){return}
 if(m.files.every(f=>have.has(abs(f.p))))return;
 run(box,true);
}
async function render(box){
 let m;try{m=await getMan()}catch(e){box.querySelector('.idl_s').textContent='تعذر قراءة قائمة الصور. تأكد من النت وحاول تاني.';return}
 const have=await cachedSet();let n=0,b=0;m.files.forEach(f=>{if(have.has(abs(f.p))){n++;b+=f.s}});
 const bar=box.querySelector('.idl_bar>div'),st=box.querySelector('.idl_s'),go=box.querySelector('.idl_go'),cn=box.querySelector('.idl_cn');
 bar.style.width=(m.n?Math.round(n/m.n*100):0)+'%';
 box.querySelector('.idl_t').textContent='حجم الصور: '+mb(m.bytes)+' ميجا ('+ar(m.n)+' صورة)';
 if(n>=m.n){st.textContent='✔ كل الصور على جهازك ('+mb(m.bytes)+' ميجا) وهتشتغل بدون نت.';go.textContent='تحديث الصور';}
 else{st.textContent=n?('على جهازك '+ar(n)+' من '+ar(m.n)+' ('+mb(b)+' من '+mb(m.bytes)+' ميجا). كمّل التنزيل.'):'لسه ما اتنزلتش — بيتنزّل تلقائي على جهازك دلوقتي.';go.textContent=n?'كمّل التنزيل':'نزّل كل الصور'}
 go.disabled=false;cn.style.display='none';
}
async function run(box,silent){
 if(running)return;
 const m=await getMan();const c=await caches.open(OFF);const have=await cachedSet();
 const todo=m.files.filter(f=>!have.has(abs(f.p)));
 const left=todo.reduce((a,f)=>a+f.s,0);
 if(todo.length){
  if(!silent && !confirm('هتنزّل حوالي '+mb(left)+' ميجا ('+ar(todo.length)+' صورة) على جهازك. لو النت بحساب، اتأكد إنك على واي فاي. كمّل؟'))return;
 }
 running=true;cancel=false;
 const bar=box.querySelector('.idl_bar>div'),st=box.querySelector('.idl_s'),go=box.querySelector('.idl_go'),cn=box.querySelector('.idl_cn');
 go.disabled=true;cn.style.display='inline-block';
 try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
 let done=m.n-todo.length,bytes=m.bytes-left,fail=0,i=0;
 const tick=()=>{bar.style.width=Math.round(done/m.n*100)+'%';st.textContent='بيتنزّل... '+ar(done)+' من '+ar(m.n)+' ('+mb(bytes)+' من '+mb(m.bytes)+' ميجا)'+(fail?' · تعذّر '+ar(fail):'')};
 tick();
 async function worker(){
  while(!cancel){
   const f=todo[i++];if(!f)return;
   try{
    const r=await fetch(abs(f.p),{cache:'reload',headers:{'x-psm-dl':'1'}});
    if(!r.ok)throw new Error(r.status);
    await c.put(abs(f.p),r);done++;bytes+=f.s;
   }catch(e){fail++}
   tick();
  }
 }
 await Promise.all([worker(),worker(),worker(),worker()]);
 running=false;
 if(cancel){await render(box);st.textContent='اتوقف. '+st.textContent;return}
 await render(box);
 if(fail)st.textContent+=' (تعذّر تنزيل '+ar(fail)+' صورة، اضغط «كمّل التنزيل» تاني)';
}
/* الكارت اتشال من الشاشة نهائي (فادي ٢٠٢٦-١٢-١٥): التنزيل بقى تلقائي بالكامل،
   فمفيش عنوان ولا زرار ولا شريط تقدّم. بنستخدم عنصر مخفي مش موجود في الصفحة
   بس عشان run()/render() يكتبوا فيه الحالة. */
let started=false;
const add=()=>{
 if(started)return;
 const hero=document.querySelector('#main .hero');
 if(!hero)return;
 started=true;
 const box=document.createElement('div');box.dir='rtl';box.style.cssText='display:none';
 box.innerHTML='<div class="idl_t"></div><div class="idl_bar"><div></div></div><div class="idl_s"></div>'+
  '<button type="button" class="idl_go"></button><button type="button" class="idl_cn"></button>';
 box.querySelector('.idl_go').onclick=()=>run(box);
 box.querySelector('.idl_cn').onclick=()=>{cancel=true};
 render(box).then(()=>auto(box)).catch(()=>{});
};
try{new MutationObserver(add).observe(document.body,{childList:true,subtree:true})}catch(e){}
})();
