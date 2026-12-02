/* sections.js - quality modules (OVR, NC, CAPA, KPI, risks, audits, policies, training, files). No patient data. */
(function(){
const DRIVE_URL=window.PSM_DRIVE_URL||'https://script.google.com/macros/s/AKfycbyszAWquKRgFtwdHOP_619TK90cS5T9h2uFgPp6_FHcQGmiElSu5cg56o4ppN4xomZQlA/exec'; // Google Apps Script web app URL, set after deployment
const ST={open:'مفتوح',in_progress:'قيد التنفيذ',closed:'مغلق',overdue:'متأخر',unspecified:'غير محدد'};
const SEV={low:'منخفضة',medium:'متوسطة',high:'عالية',critical:'حرجة'};
const S_OPTS=Object.entries(ST).map(([k,v])=>[k,v]);
const MODS={
 incidents:{r:'inc',icon:'⚠️',name:'الإبلاغ عن الأحداث العارضة (OVR)',note:'ممنوع كتابة اسم مريض أو رقم ملف أو أي بيانات تعريفية.',
  fields:[['occurred','date','تاريخ الحدوث'],['type','select','النوع',[['fall','سقوط'],['medication','دواء'],['infection','عدوى'],['equipment','جهاز'],['near_miss','حادث وشيك'],['other','أخرى']]],['severity','select','الخطورة',Object.entries(SEV)],['description','area','وصف الحدث (بدون بيانات مريض)'],['action','area','الإجراء الفوري']]},
 nonconformities:{r:'nc',icon:'🧯',name:'عدم المطابقة',fields:[['source','text','المصدر'],['standard','text','كود المعيار (مثال QPI.01)'],['description','area','الوصف'],['root_cause','area','السبب الجذري']]},
 capa:{r:'capa',icon:'🔄',name:'خطط التحسين',fields:[['linked','text','مرتبطة بـ (حادث / عدم مطابقة)'],['action','area','الإجراء التصحيحي/الوقائي'],['owner','text','المسؤول'],['due','date','تاريخ الاستحقاق']]},
 kpis:{r:'kpi',icon:'📈',name:'مؤشرات KPI',fields:[['unit','text','وحدة القياس'],['target','text','المستهدف'],['period','select','الدورية',[['monthly','شهري'],['quarterly','ربع سنوي']]],['value','text','القيمة الحالية']]},
 risks:{r:'risk',icon:'🛡️',name:'إدارة المخاطر',fields:[['likelihood','select','الاحتمالية (1-5)',[1,2,3,4,5].map(x=>[x,x])],['impact','select','الأثر (1-5)',[1,2,3,4,5].map(x=>[x,x])],['description','area','الوصف'],['mitigation','area','خطة التخفيف'],['owner','text','المسؤول']]},
 audits:{r:'aud',icon:'✅',name:'التقييم الذاتي (SAT)',fields:[['audit_date','date','تاريخ التقييم'],['scope','text','النطاق (قسم/فصل)'],['findings','area','الملاحظات'],['score','text','النتيجة %']]},
 policies:{r:'pol',icon:'📄',name:'السياسات والإجراءات',fields:[['code','text','الكود'],['version','text','الإصدار'],['review_date','date','تاريخ المراجعة'],['summary','area','ملخص']]},
 committees:{r:'com',icon:'🏥',name:'اللجان الطبية',note:'ممنوع كتابة اسم مريض أو رقم ملف أو أي بيانات تعريفية.',fields:[['committee','select','اللجنة',[['infection','مكافحة العدوى'],['quality','الجودة وسلامة المرضى'],['pharmacy','الدواء والعلاج'],['mortality','الوفيات والمراجعة'],['blood','نقل الدم'],['ethics','أخلاقيات المهنة'],['safety','السلامة والصحة المهنية'],['other','أخرى']]],['meeting_date','date','تاريخ الاجتماع'],['members','area','الأعضاء الحاضرون'],['agenda','area','جدول الأعمال'],['decisions','area','القرارات والتوصيات'],['followup','area','متابعة التنفيذ (المسؤول والموعد)'],['next_meeting','date','موعد الاجتماع القادم']]},
 trainings:{r:'trn',icon:'🎓',name:'التدريب',fields:[['session_date','date','تاريخ الجلسة'],['trainer','text','المدرب'],['attendees','text','عدد الحضور'],['topic','area','الموضوع']]}
};
const CAN_W=()=>me&&me.role!=='viewer';
(function(){if(document.getElementById('dlb_css'))return;const st=document.createElement('style');st.id='dlb_css';st.textContent='.dlb{display:inline-flex;align-items:center;justify-content:center;gap:6px;border:0;cursor:pointer;border-radius:12px;padding:7px 14px;font:inherit;font-weight:700;font-size:13px;background:linear-gradient(180deg,var(--blue2),var(--blue));color:#fff;box-shadow:0 3px 0 var(--navy),0 6px 12px #0f32703a;transition:.1s;white-space:nowrap;text-decoration:none}.dlb:active{transform:translateY(2px);box-shadow:0 1px 0 var(--navy)}.dlb svg{width:16px;height:16px;flex:none}.dlb[disabled]{opacity:.55;pointer-events:none}@media(max-width:640px){.dlb{width:100%;padding:12px 14px;font-size:15px}}';document.head.appendChild(st)})();
const DLI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m0 0l-5-5m5 5l5-5M5 21h14"/></svg>';
const dlb=(label,attrs)=>`<button type="button" class="dlb" ${attrs||''}>${DLI}<span>${label}</span></button>`;
const CAN_MIN=()=>me&&(me.role==='master_admin'||me.role==='super_admin');
function inp(f,v){const [k,t,l,o]=f;v=v??'';
 if(t==='select')return `<div class="f"><label>${l}</label><select id="q_${k}">${o.map(x=>`<option value="${esc(x[0])}" ${String(x[0])===String(v)?'selected':''}>${esc(x[1])}</option>`).join('')}</select></div>`;
 if(t==='area')return `<div class="f"><label>${l}</label><textarea id="q_${k}" rows="3" style="width:100%">${esc(v)}</textarea></div>`;
 return `<div class="f"><label>${l}</label><input id="q_${k}" type="${t}" value="${esc(v)}"></div>`}
function fileIn(id){return `<input type="file" id="${id}" accept="image/*,application/pdf,.doc,.docx">`}
function pickFile(id){const a=document.getElementById(id);return (a&&a.files[0])||undefined}
function saveErr(e){return (e&&(e.code==='42501'||/row-level security|permission/i.test(e.message||'')))?'لا تملك صلاحية الحفظ لهذه المنشأة':'تعذر الحفظ، حاول مرة أخرى'}
function facSel(sel){const list=isHQ()?facs:facs.filter(f=>f.id===me.facility_id);return `<div class="f"><label>المنشأة</label><select id="q_fac">${list.map(f=>`<option value="${f.id}" ${f.id===sel?'selected':''}>${esc(f.name_ar)}</option>`).join('')}</select></div>`}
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
      var lEnd = pretty ? (nc >= 6 ? 2 : (nc >= 3 ? 1 : 0)) : 0;
      var tStart = lEnd + 1;
      var tEnd = hasDrawing ? nc - 2 : nc - 1;
      if (tEnd < tStart) tStart = -1;
      for (var i = 0; i < 3; i++) {
        xml += '<row r="' + (i + 1) + '" ht="' + (pretty && i === 1 ? 58 : 24) + '" customHeight="1">';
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
    xml += '<pageMargins left="0.3" right="0.3" top="0.4" bottom="0.4" header="0.2" footer="0.2"/><pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/>' + (pretty ? '<headerFooter><oddFooter>&amp;C&amp;&quot;Calibri&amp;quot;&amp;9صفحة &amp;P من &amp;N</oddFooter></headerFooter>' : '') + (hasDrawing ? '<drawing r:id="rId1"/>' : '') + '</worksheet>';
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
    var S = o.sheetName || 'البيانات';
    var charts = o.charts || (o.chart ? [o.chart] : []);
    var chartParts = charts.map(function (c) {
      if (c.kind === 'multi') {
        return chartXmlMulti({ title: c.title, sheet: S, catsRange: c.catsRange, series: c.series, rows: (c.nrows || o.rows.length), yMax: c.yMax, majorUnit: c.majorUnit });
      }
      return chartXml({
        title: c.title, sheet: S, valCol: c.valCol, valTitle: c.valTitle || o.header[c.valCol.charCodeAt(0) - 65],
        catRange: '$' + c.catCol + '$2:$' + c.catCol + ((c.nrows || o.rows.length) + 1),
        valRange: '$' + c.valCol + '$2:$' + c.valCol + ((c.nrows || o.rows.length) + 1),
        colors: c.colors, yMax: c.yMax, yMin: c.yMin
      });
    });
    var T0 = o.titleBlock ? 5 : 1;
    chartParts = chartParts.map(function (x) { return shiftRefs(x, T0 - 1); });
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
      if (o.detail) files.push({ name: 'xl/worksheets/sheet3.xml', data: sheetXml(o.pretty ? { header: o.detail.header, rows: o.detail.rows, titleBlock: o.titleBlock, titleLines: o.titleLines, title: o.title, signers: o.signers, pretty: true, widths: o.detail.widths, col1W: o.detail.col1W, colW: o.detail.colW || o.colW, headerH: o.detail.headerH || o.headerH } : { header: o.detail.header, rows: o.detail.rows, sheetName: o.detail.sheetName }, !!(o.logo && o.pretty)) });
      if (o.detail && o.logo && o.pretty) {
        var ncd = o.detail.header.length;
        files.push({ name: 'xl/worksheets/_rels/sheet3.xml.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing3.xml" Id="rId1"/></Relationships>' });
        files.push({ name: 'xl/drawings/drawing3.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><xdr:oneCellAnchor><xdr:from><xdr:col>' + (ncd - 1) + '</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>0</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from><xdr:ext cx="860000" cy="860000"/><xdr:pic><xdr:nvPicPr><xdr:cNvPr id="2" name="Logo"/><xdr:cNvPicPr><a:picLocks noChangeAspect="1"/></xdr:cNvPicPr></xdr:nvPicPr><xdr:blipFill><a:blip xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:embed="rId1"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill><xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="860000" cy="860000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:oneCellAnchor></xdr:wsDr>' });
        files.push({ name: 'xl/drawings/_rels/drawing3.xml.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/image1.' + (o.logoExt || 'jpeg') + '" Id="rId1"/></Relationships>' });
      }
      if (o.logo) {
        var nc = o.header.length;
        files.push({ name: 'xl/worksheets/_rels/sheet2.xml.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing2.xml" Id="rId1"/></Relationships>' });
        files.push({ name: 'xl/drawings/drawing2.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><xdr:oneCellAnchor><xdr:from><xdr:col>' + (nc - 1) + '</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>0</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from><xdr:ext cx="860000" cy="860000"/><xdr:pic><xdr:nvPicPr><xdr:cNvPr id="2" name="Logo"/><xdr:cNvPicPr><a:picLocks noChangeAspect="1"/></xdr:cNvPicPr></xdr:nvPicPr><xdr:blipFill><a:blip xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:embed="rId1"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill><xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="860000" cy="860000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:oneCellAnchor></xdr:wsDr>' });
        files.push({ name: 'xl/drawings/_rels/drawing2.xml.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/image1.' + (o.logoExt || 'jpeg') + '" Id="rId1"/></Relationships>' });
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
      files.push({ name: 'xl/worksheets/sheet' + (i + 1) + '.xml', data: sheetXml({ header: so2.header, rows: so2.rows, titleBlock: true, titleLines: o.titleLines, title: so2.title, signers: o.signers, col1W: so2.col1W, colW: so2.colW || o.colW, widths: so2.widths, pretty: true }, !!o.logo) });
      if (o.logo) {
        var nc = so2.header.length;
        var logoCol = nc - 1;
        files.push({ name: 'xl/worksheets/_rels/sheet' + (i + 1) + '.xml.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing' + (i + 1) + '.xml" Id="rId1"/></Relationships>' });
        files.push({ name: 'xl/drawings/drawing' + (i + 1) + '.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><xdr:oneCellAnchor><xdr:from><xdr:col>' + logoCol + '</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>0</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from><xdr:ext cx="860000" cy="860000"/><xdr:pic><xdr:nvPicPr><xdr:cNvPr id="2" name="Logo"/><xdr:cNvPicPr><a:picLocks noChangeAspect="1"/></xdr:cNvPicPr></xdr:nvPicPr><xdr:blipFill><a:blip xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:embed="rId1"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill><xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="860000" cy="860000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:oneCellAnchor></xdr:wsDr>' });
        files.push({ name: 'xl/drawings/_rels/drawing' + (i + 1) + '.xml.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/image1.' + (o.logoExt || 'jpeg') + '" Id="rId1"/></Relationships>' });
      }
    }
    if (o.logo) files.push({ name: 'xl/media/image1.' + (o.logoExt || 'jpeg'), data: o.logo });
    return zip(files);
  }
const XB={build:build,buildSheets:buildSheets};
const AM=['يناير','فبراير','مارس','ابريل','مايو','يونيو','يوليو','اغسطس','سبتمبر','اكتوبر','نوفمبر','ديسمبر'];
const mTxt=m=>AM[+String(m).slice(5,7)-1]+' '+String(m).slice(0,4);
const rangeMonths=(a,b)=>{const ms=[];let [y,m]=a.split('-').map(Number);const [y2,m2]=b.split('-').map(Number);while(y*12+m<=y2*12+m2&&ms.length<60){ms.push(y+'-'+String(m).padStart(2,'0'));m++;if(m>12){m=1;y++}}return ms};
const avgArr=(a,d)=>{a=a.filter(x=>x!==null&&x!==undefined);return a.length?Math.round(a.reduce((x,y)=>x+y,0)/a.length*(d?10:1))/(d?10:1):null};
async function tbx(kind,title){let logo=null;try{logo=new Uint8Array(await (await fetch('logo.jpg')).arrayBuffer())}catch(e){}return {titleBlock:true,titleLines:['محافظة مطروح','مديرية الشئون الصحية','ادارة سلامة المرضى'],title:title,signers:[kind==='c'?'مسئول اللجان':kind==='t'?'مسئول التدريب':'مسئول المؤشرات','مدير إدارة سلامة المرضى','مدير مديرية مطروح'],logo:logo,logoExt:'jpeg',colW:kind==='c'?18:14}}

function dlXlsx(bytes,name){const blob=new Blob([bytes],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;a.click();}
window.PSM_XLSX={XB:XB,tbx:tbx,dlXlsx:dlXlsx};
const INC_TYPES=[['fall','سقوط'],['medication','دواء'],['infection','عدوى'],['equipment','جهاز'],['near_miss','حادث وشيك'],['other','أخرى']];
async function incAggXls(){
 const btn=$('#inc_exp');if(btn){btn.disabled=true;btn.textContent='جاري التصدير...'}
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
  frows.push(tot);
  const mrows=Object.keys(byMonth).sort().reverse().map(m=>[mTxt(m),...INC_TYPES.map(x=>byMonth[m].types[x[0]]||0),byMonth[m].total]);
  mrows.push(['الإجمالي',...INC_TYPES.map(x=>byType[x[0]]||0),all.length]);
  const trows=INC_TYPES.map(x=>[x[1],byType[x[0]]||0,all.length?Math.round((byType[x[0]]||0)/all.length*100):0]);
  const PX=window.PSM_XLSX;
  const tb=await PX.tbx('c','تقرير مجمع للأحداث العارضة (OVR) بجميع المنشآت');
  tb.signers=['مسئول سلامة المرضى','مدير إدارة سلامة المرضى','مدير مديرية مطروح'];
  PX.dlXlsx(PX.XB.buildSheets({titleLines:tb.titleLines,signers:tb.signers,logo:tb.logo,logoExt:tb.logoExt,colW:12,sheets:[
   {sheetName:'بالمنشأة',title:'الأحداث العارضة مجمعة بالمنشأة',header:thead,rows:frows,col1W:26,colW:9},
   {sheetName:'بالشهر',title:'الأحداث العارضة مجمعة بالشهر - جميع المنشآت',header:['الشهر',...INC_TYPES.map(x=>x[1]),'الإجمالي'],rows:mrows,col1W:18,colW:11},
   {sheetName:'بالنوع',title:'الأحداث العارضة مجمعة بالنوع - جميع المنشآت',header:['النوع','العدد','النسبة %'],rows:trows,col1W:22,colW:14}
  ]}),'تقرير OVR مجمع - كل المنشآت.xlsx');
 }finally{if(btn){btn.disabled=false;btn.textContent='تصدير Excel مجمع لكل المنشآت'}}
}
function mk(table,m){
 PAGES[m.r]=async function(){
  await loadFacs();
  const hq=isHQ();
  const st=PAGES['_st_'+m.r]=PAGES['_st_'+m.r]||{fac:(table==='incidents'&&hq)?'all':((me&&me.facility_id)||'all')};
  let data=[],error=null;
  if(table==='incidents'){
   let off=0;
   for(;;){let qq=sb.from(table).select('*').order('created_at',{ascending:false}).range(off,off+999);
    if(st.fac&&st.fac!=='all')qq=qq.eq('facility_id',st.fac);
    const r=await qq;if(r.error){error=r.error;break}data=data.concat(r.data||[]);if(!r.data||r.data.length<1000||off>=3000)break;off+=1000}
  }else{
   const r=await sb.from(table).select('*').order('created_at',{ascending:false}).limit(300);
   data=r.data;error=r.error;
  }
  const rows=data||[];
  const incHead=table==='incidents'&&hq?`<div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin:0 0 10px"><label style="font-weight:700">المنشأة: <select id="inc_f"><option value="all" ${st.fac==='all'?'selected':''}>كل المنشآت</option>${facs.filter(f=>f.status!=='archived').map(f=>`<option value="${f.id}" ${f.id===st.fac?'selected':''}>${esc(f.name_ar)}</option>`).join('')}</select></label><button class="btn sm gold" id="inc_exp">تصدير Excel مجمع لكل المنشآت</button></div>`:'';
  $('#main').innerHTML=title(m.icon+' '+m.name,CAN_W()?`<button class="btn gold" id="q_new">+ جديد</button>`:'')+(m.note?`<div class="err" style="margin:0 0 10px">${m.note}</div>`:'')+incHead+
  `<div class="card" style="overflow:auto"><table class="t"><thead><tr><th>العنوان</th><th>المنشأة</th><th>الحالة</th><th>التاريخ</th></tr></thead><tbody>${error?'<tr><td colspan=4>تعذر التحميل</td></tr>':rows.length?rows.map(r=>`<tr data-id="${r.id}" style="cursor:pointer"><td>${esc(r.title)}</td><td>${esc(facName(r.facility_id))}</td><td>${ST[r.status]||esc(r.status)}</td><td>${new Date(r.created_at).toLocaleDateString('ar-EG')}</td></tr>`).join(''):'<tr><td colspan=4>لا توجد سجلات</td></tr>'}</tbody></table></div>`;
  const edit=r=>{const d=(r&&r.details)||{};
   openModal(`<h3>${r?'تعديل':'جديد'} - ${m.name}</h3>`+facSel(r&&r.facility_id)+`<div class="f"><label>العنوان</label><input id="q_title" value="${esc(r&&r.title)}"></div>`+m.fields.map(f=>inp(f,d[f[0]])).join('')+`<div class="f"><label>الحالة</label><select id="q_status">${S_OPTS.map(x=>`<option value="${x[0]}" ${r&&r.status===x[0]?'selected':''}>${x[1]}</option>`).join('')}</select></div>`+
   `<div class="err" id="q_err"></div><button class="btn gold" id="q_save">حفظ</button> `+(r&&r.id?`<button class="btn sm ghost" id="q_files">الملفات</button>`:''));
   $('#q_save').onclick=async()=>{const t=$('#q_title').value.trim();if(!t){$('#q_err').textContent='اكتب العنوان';return}
    const det={};m.fields.forEach(f=>det[f[0]]=$('#q_'+f[0]).value);
    const row={facility_id:$('#q_fac').value,title:t,status:$('#q_status').value,details:det,updated_at:new Date().toISOString()};
    const res=r?await sb.from(table).update(row).eq('id',r.id):await sb.from(table).insert(row);
    if(res.error){$('#q_err').textContent=saveErr(res.error);return}closeModal();PAGES[m.r]()};
   const bf=$('#q_files');if(bf)bf.onclick=()=>filesFor(table,r);
  };
  const nb=$('#q_new');if(nb)nb.onclick=()=>edit(null);
  const incF=$('#inc_f');if(incF)incF.onchange=e=>{st.fac=e.target.value;PAGES[m.r]()};
  const incX=$('#inc_exp');if(incX)incX.onclick=()=>incAggXls();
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
 openModal(`<h3>ملفات: ${esc(rec.title)}</h3>`+(FLIST.map((f,i)=>`<div style="padding:6px 0;border-bottom:1px solid #edf2fb">${!CAN_MIN()?'<span>✔ ملف مرفوع</span>':`<div style="display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap"><span style="word-break:break-all">${esc(f.file_name||f.title)}</span>${dlb('تحميل','data-i="'+i+'"')}</div>`}</div>`).join('')||'<p>لا توجد ملفات</p>')+(CAN_W()?`<div class="f"><label>رفع ملف (حتى 20 ميجا، بدون بيانات مرضى)</label>${fileIn('q_file')}</div><div class="err" id="q_ferr"></div><button class="btn gold" id="q_up">رفع</button>`:''));
 const b=$('#q_up');if(b)b.onclick=()=>upload(table,rec);
 document.querySelectorAll('#mb button[data-i]').forEach(a=>a.onclick=async e=>{e.preventDefault();await dl(FLIST[+a.dataset.i])});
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
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([u8],{type:j.mime}));a.download=j.name;a.click();return;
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
 $('#main').innerHTML=title('📄 السياسات والإجراءات',CAN_W()?'<button class="btn gold" id="pl_new">+ رفع سياسة</button>':'')+
  `<div class="card" style="margin-bottom:10px;display:flex;gap:12px;flex-wrap:wrap;align-items:end">${hq?`<div class="f" style="margin:0"><label>المنشأة</label><select id="pl_f"><option value="">كل المنشآت</option>${facs.map(f=>`<option value="${f.id}" ${f.id===st.fac?'selected':''}>${esc(f.name_ar)}</option>`).join('')}</select></div>`:''}<div class="f" style="margin:0;min-width:230px"><label>الفصل</label>${codeBox('pl_cb',st.code,true)}</div><div class="f" style="margin:0;flex:1;min-width:160px"><label>بحث</label><input id="pl_q" placeholder="عنوان السياسة أو الكود" value="${esc(st.q)}"></div><label style="font-size:13px"><input type="checkbox" id="pl_l" ${st.last?'checked':''}> الأحدث فقط</label></div><div id="pl_t"></div>`;
 const draw=()=>{
  const q=st.q.trim().toLowerCase();
  const list=rows.filter(r=>{const d=r.details||{};return (!st.fac||r.facility_id===st.fac)&&(!st.code||polChap(d)===st.code)&&(!st.last||latest[r.facility_id+'|'+polChap(d)]===r)&&(!q||(r.title+' '+polChap(d)+' '+facName(r.facility_id)).toLowerCase().includes(q))});
  $('#pl_t').innerHTML=`<div class="card" style="overflow:auto"><table class="t"><thead><tr><th>المنشأة</th><th>الفصل</th><th>عنوان السياسة</th><th>الإصدار</th><th>الحالة</th><th>رفعها</th><th>التاريخ</th><th>الملف</th></tr></thead><tbody>${error?'<tr><td colspan=8>تعذر التحميل</td></tr>':list.length?list.map(r=>{const d=r.details||{},f=fileOf(r.id),isL=latest[r.facility_id+'|'+polChap(d)]===r;return `<tr><td>${esc(facName(r.facility_id))}</td><td><b>${esc(polChap(d)||'-')}</b></td><td>${esc(r.title)}</td><td>${esc(d.version_no||'')}</td><td>${isL?'<span style="color:#1a8f4c;font-weight:700">الأحدث</span>':'<span style="color:#889">إصدار سابق</span>'}</td><td>${esc(users[r.created_by]||'')}</td><td>${new Date(r.created_at).toLocaleDateString('ar-EG')}</td><td>${f?(CAN_MIN()?dlb('تحميل','data-f="'+f.id+'"'):'<span style="color:#1e8449">✔ ملف مرفوع</span>'):'-'}</td></tr>`}).join(''):'<tr><td colspan=8>لا توجد سياسات</td></tr>'}</tbody></table></div>`;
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
  <div class="card" style="overflow:auto"><table class="t"><thead><tr><th>اللجنة</th><th>النسبة</th><th>الاجتماع القادم</th><th>التوصيات المنفذة / الإجمالي</th><th>المحضر</th><th></th></tr></thead><tbody>${COMMS.map((c,i)=>{const r=byKey[st.fac+'|'+st.month+'|'+c[0]],d=(r&&r.details)||{};return `<tr><td>${c[1]}</td><td>${csBadge(ps[i])}</td><td>${esc(d.next_meeting||'-')}</td><td>${r?esc((d.implemented??'-')+' / '+(d.total??'-')):'-'}</td><td>${r&&FM[r.id]?(!CAN_MIN()?'<span style="color:#1e8449">✔ تم رفع المحضر</span>':dlb('تحميل المحضر'+(FM[r.id].length>1?' ('+FM[r.id].length+')':''),'data-m="'+c[0]+'"')):(r?'<span style="color:#c0392b">لا يوجد محضر</span>':'-')}</td><td>${CAN_W()?`<button class="btn sm ghost" data-c="${c[0]}">${r?'تعديل':'إدخال'}</button>`:''}</td></tr>`}).join('')}</tbody></table></div>
  <div class="card" style="margin-top:10px"><b>التطور الشهري</b>${months.length?months.map(m=>{const p=csAvg(COMMS.map(c=>csPct(byKey[st.fac+'|'+m+'|'+c[0]])));return `<div style="display:flex;align-items:center;gap:8px;margin:6px 0"><span style="width:70px">${m}</span><div style="flex:1;background:#edf2fb;border-radius:6px;height:14px"><div style="width:${p||0}%;background:${csCol(p)};height:14px;border-radius:6px"></div></div><span style="width:45px">${csBadge(p)}</span></div>`}).join(''):'<p>لا توجد بيانات بعد</p>'}</div>`;
 }
 $('#main').innerHTML=title('📋 تقييم أداء اللجان','<button class="btn sm ghost" id="cs_exp">تصدير Excel (xlsx) للشهر</button>')+
  `<div class="card" style="margin-bottom:10px;display:flex;gap:12px;flex-wrap:wrap;align-items:end"><div class="f" style="margin:0"><label>الشهر</label><input type="month" id="cs_m" value="${st.month}"></div><div class="f" style="margin:0"><label>إلى شهر (للفترة، اختياري)</label><input type="month" id="cs_m2" value="${st.to||''}"></div>${hq?`<div class="f" style="margin:0"><label>المنشأة</label><select id="cs_f"><option value="all" ${st.fac==='all'?'selected':''}>كل المنشآت</option>${facs.map(f=>`<option value="${f.id}" ${f.id===st.fac?'selected':''}>${esc(f.name_ar)}</option>`).join('')}</select></div>`:''}</div>`+
  '<div class="err" style="margin:0 0 10px">ممنوع كتابة أي بيانات مرضى. التقييم: 0 غير مطابق، 1 مطابق جزئيا، 2 مطابق. النسبة 80% فأكثر أخضر، 50% إلى أقل من 80% أصفر، أقل من 50% أحمر.</div>'+body;
 $('#cs_m2').onchange=e=>{st.to=e.target.value;PAGES.cs()};
 $('#cs_m').onchange=e=>{if(e.target.value){st.month=e.target.value;PAGES.cs()}};
 const sf=$('#cs_f');if(sf)sf.onchange=e=>{st.fac=e.target.value;PAGES.cs()};
 document.querySelectorAll('#main tr[data-f]').forEach(tr=>tr.onclick=()=>{st.fac=tr.dataset.f;PAGES.cs()});
 document.querySelectorAll('#main button[data-c]').forEach(b=>b.onclick=()=>edit(b.dataset.c));
 document.querySelectorAll('#main button[data-m]').forEach(b=>b.onclick=()=>{const r=byKey[st.fac+'|'+st.month+'|'+b.dataset.m],fl=(r&&FM[r.id])||[];if(fl.length===1)viewFile(fl[0]);else if(fl.length)filesFor('committee_scores',r)});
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
   dlXlsx(XB.build(Object.assign(await tbx('c','تقييم اللجان بالمستشفيات عن الفترة من '+mTxt(st.month)+' إلى '+mTxt(ms[ms.length-1])),{pretty:true,headerH:48,sheetName:'لجان الفترة',header:head,rows:rows,detail:{sheetName:'تفصيل الشهور',header:dhead,rows:det},charts:[{kind:'multi',title:'متوسط اللجان خلال الفترة',catsRange:'$A$2:$A$'+(sum.length+1),series:series,nrows:sum.length}]})),'committees-'+st.month+'_'+st.to+'.xlsx');
   return;
  }
  if(st.fac==='all'){
   const list=isHQ()?facs:facs.filter(f=>f.id===me.facility_id);
   const CCOL=['4472C4','C0392B','F0B400','4CAF50','ED7D31','4BC0C0','8FAADC'];
   const head=['المنشأة',...COMMS.map(c=>c[1])];
   const rows=list.map(f=>{const byC={};monthRows.filter(r=>r.facility_id===f.id).forEach(r=>{byC[r.committee]=csPct(r)});return [f.name_ar,...COMMS.map(c=>byC[c[0]]==null?null:byC[c[0]])]});
   const series=COMMS.map((c,ci)=>({name:c[1],col:String.fromCharCode(66+ci),color:CCOL[ci%7]}));
   dlXlsx(XB.build(Object.assign(await tbx('c','تقييم اللجان بالمستشفيات عن شهر '+mTxt(st.month)),{pretty:true,headerH:48,sheetName:'نسب اللجان',header:head,rows:rows,charts:[{kind:'multi',title:'نسب اللجان حسب المنشأة - '+st.month,catsRange:'$A$2:$A$'+(rows.length+1),series:series,anchorCol:0,anchorRow:rows.length+3,height:3800000}]})),'committees-'+st.month+'.xlsx');
   return;
  }
  const head=['المنشأة','الشهر','اللجنة',...CRIT,'المجموع','النسبة %','الاجتماع القادم','التوصيات المنفذة','إجمالي التوصيات','ملاحظات'];
  const rows=monthRows.filter(r=>r.facility_id===st.fac).sort((a,b)=>(CNAME[a.committee]||a.committee).localeCompare(CNAME[b.committee]||b.committee,'ar')).map(r=>{const d=r.details||{},sc=d.scores||[];return [facName(r.facility_id),r.month,CNAME[r.committee]||r.committee,...CRIT.map((_,i)=>sc[i]??null),sc.reduce((a,b)=>a+(+b||0),0),csPct(r),d.next_meeting||'',d.implemented??null,d.total??null,d.notes||'']});
  const pctCol=colName(head.indexOf('النسبة %'));
  dlXlsx(XB.build(Object.assign(await tbx('c','تقييم اللجان - '+facName(st.fac)+' عن شهر '+mTxt(st.month)),{pretty:true,headerH:48,sheetName:'تقييم اللجان',header:head,rows:rows,chart:{title:'تقييم اللجان - '+facName(st.fac)+' - '+st.month,catCol:'C',valCol:pctCol,valTitle:'النسبة %',colors:rows.map(r=>hex(r[head.indexOf('النسبة %')])),anchorCol:head.length+1}})),'committees-'+st.fac.slice(0,8)+'-'+st.month+'.xlsx');
 };
 st.edit=edit;
 function edit(cid){
  const r=byKey[st.fac+'|'+st.month+'|'+cid],d=(r&&r.details)||{},s=d.scores||[];
  openModal(`<h3>${CNAME[cid]} - ${st.month}</h3>`+CRIT.map((c,i)=>`<div class="f"><label>${c}</label><select id="cs_s${i}"><option value="">-</option>${[0,1,2].map(v=>`<option value="${v}" ${String(s[i])===String(v)?'selected':''}>${v}</option>`).join('')}</select></div>`).join('')+
   `<div class="f"><label>موعد الاجتماع القادم</label><input type="date" id="cs_nm" value="${esc(d.next_meeting||'')}"></div><div class="f"><label>عدد التوصيات المنفذة من اجتماع الشهر السابق</label><input type="number" min="0" id="cs_im" value="${esc(d.implemented??'')}"></div><div class="f"><label>إجمالي توصيات الاجتماع السابق</label><input type="number" min="0" id="cs_tt" value="${esc(d.total??'')}"></div><div class="f"><label>ملاحظات</label><textarea id="cs_nt" rows="3" style="width:100%">${esc(d.notes||'')}</textarea></div><div class="f"><label>محضر الاجتماع <b style="color:#c0392b">*</b> (مطلوب، ملف حتى 20 ميجا، بدون بيانات مرضى)</label>${fileIn('cs_file')}<div class="err" id="cs_ferr" style="margin-top:4px"></div></div><div class="err" id="cs_err"></div><button class="btn gold" id="cs_save">حفظ</button> `+(r?`<button class="btn sm ghost" id="cs_files">${CAN_MIN()?'ملفات اللجنة (تنزيل / رفع إضافي)':'رفع ملف إضافي'}</button>`:''));
  $('#cs_save').onclick=async()=>{
   $('#cs_ferr').textContent='';
   if(!pickFile('cs_file')){let has=false;if(r&&r.id){const q=await sb.from('qfiles').select('id',{count:'exact',head:true}).eq('link_table','committee_scores').eq('link_id',r.id);has=(q.count||0)>0}if(!has){$('#cs_ferr').textContent='محضر الاجتماع مطلوب';$('#cs_err').textContent='ارفع محضر الاجتماع قبل الحفظ';$('#cs_file').scrollIntoView({block:'center'});return}}
   const sc=CRIT.map((_,i)=>$('#cs_s'+i).value);
   if(sc.some(x=>x==='')){$('#cs_err').textContent='أكمل كل المعايير (0 أو 1 أو 2)';return}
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
['timeout','الوقت المستقطع','عدد مرات القيام بالوقت المستقطع قبل الاجراء التداخلي وفقا للسياسة','اجمالي عدد الاجراءات التداخلية التي تم مراجعتها',0],
['instrument_count','عد الآلات والأدوات','عدد مرات الالتزام بعد الآلات والادوات قبل الاجراء التداخلي وفقا للسياسة','اجمالي عدد الاجراءات التداخلية التي تم مراجعتها',0],
['med_rec','التوافق الدوائي','عدد مرات عمل التوافق الدوائي بطريقة  صحيحة','اجمالي عدد الملفات التي تم مراجعتها',0],
['drug_label','تعريف الأدوية','عدد مرات تعريف الادوية بطريقة صحيحة','اجمالي عدد الادوية التي تم مراجعتها',0],
['high_risk_drugs','الأدوية عالية الخطورة والالكتروليتات المركزة','عدد بنود المطابقة (من واقع قائمة التحقق للتخزين و الفصل و التمييز طبقا للسياسة )','اجمالي عدد البنود (من واقع قائمة التحقق)',0],
['lookalike','الأدوية المتشابهة في الشكل أو النطق','عدد بنود المطابقة (من واقع قائمة التحقق للتخزين و الفصل و التمييز طبقا للسياسة )','اجمالي عدد البنود (من واقع قائمة التحقق)',0],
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
 let body='';let KF=[];
 if(error)body='<div class="err">تعذر التحميل</div>';
 else if(st.fac==='all'){
  body=`<div class="card" style="overflow:auto"><table class="t"><thead><tr><th>المنشأة</th><th>المؤشرات المسجلة</th><th>المتوسط العام</th><th>أقل مؤشر</th></tr></thead><tbody>${visFacs.map(f=>{const a=avgFor(f.id);const ps=KPIS.map(k=>{const r=map[key(f.id,st.month,k[0])];return r?kPct(r.num,r.den):null}).filter(x=>x!==null);const min=ps.length?Math.min(...ps):null;return `<tr data-f="${f.id}" style="cursor:pointer"><td>${esc(f.name_ar)}</td><td>${a.n} / ${KPIS.length}</td><td>${kBadge(a.avg)}</td><td>${min===null?'-':kBadge(min)}</td></tr>`}).join('')}</tbody></table></div><p style="color:#667">اضغط على مستشفى لإدخال المؤشرات.</p>`;
 }else{
  const f=facs.find(x=>x.id===st.fac);
  const a=avgFor(st.fac);
  const months=[...new Set(all.filter(r=>r.facility_id===st.fac).map(r=>r.month))].sort().reverse();
  const resp=(monthRows.find(r=>r.facility_id===st.fac&&r.responsible)||{}).responsible||'';
  const kq=await sb.from('qfiles').select('*').eq('link_table','kpi_files').eq('link_id',st.fac).eq('category',st.month).order('created_at',{ascending:false});KF=kq.data||[];
  body=`<div class="card" style="margin-bottom:10px"><b>${esc(f?f.name_ar:'')}</b> - المتوسط العام: ${kBadge(a.avg)} (${a.n} من ${KPIS.length} مؤشر)</div>
  <div class="card" style="overflow:auto"><table class="t"><thead><tr><th>المؤشر</th><th>البسط</th><th>المقام</th><th>النسبة</th></tr></thead><tbody>${KPIS.map(k=>{const r=map[key(st.fac,st.month,k[0])];return `<tr><td><div>${k[1]}</div><div style="font-size:11px;color:#667;line-height:1.5"><b style="color:#b3261e">البسط:</b> ${esc(k[2])}<br><b style="color:#b3261e">المقام:</b> ${esc(k[3])}</div></td><td><input class="kpi_in" data-k="${k[0]}" data-f="num" type="number" min="0" step="any" style="width:90px" title="البسط: ${esc(k[2])}" value="${r&&r.num!==null?r.num:''}"></td><td><input class="kpi_in" data-k="${k[0]}" data-f="den" type="number" min="0" step="any" style="width:90px" title="المقام: ${esc(k[3])}" value="${r&&r.den!==null?r.den:''}"></td><td id="kp_${k[0]}">${kBadge(r?kPct(r.num,r.den):null)}</td></tr>`}).join('')}</tbody></table></div>
  <div class="card" style="margin-top:10px"><div class="f"><label>مسؤول المؤشرات بالمنشأة</label><input id="kp_resp" value="${esc(resp)}"></div><div class="f"><label>المؤشرات الشهرية معتمدة (ملف)</label>${fileIn('kp_f1')}</div><div class="f"><label>استمارة التطبيق اليومية (ملف)</label>${fileIn('kp_f2')}</div><div class="err" id="kp_err"></div><button class="btn gold" id="kp_save">حفظ المؤشرات</button> <span id="kp_ok" style="color:#1a8f4c"></span></div>
  <div class="card" style="margin-top:10px"><b>ملفات الشهر</b><div style="margin-top:8px">${KF.length?KF.map((x,i)=>`<div style="display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin:6px 0"><span style="word-break:break-all">${esc(x.file_name||x.title)}</span>${CAN_MIN()?dlb('تحميل','data-k="'+i+'"'):'<span style="color:#1e8449">✔ ملف مرفوع</span>'}</div>`).join(''):'<span style="color:#667">لا توجد ملفات لهذا الشهر</span>'}</div></div>
  <div class="card" style="margin-top:10px"><b>التطور الشهري</b>${months.length?months.map(m=>{const ps=KPIS.map(k=>{const r=map[key(st.fac,m,k[0])];return r?kPct(r.num,r.den):null}).filter(x=>x!==null);const p=ps.length?Math.round(ps.reduce((x,y)=>x+y,0)/ps.length*10)/10:null;return `<div style="display:flex;align-items:center;gap:8px;margin:6px 0"><span style="width:70px">${m}</span><div style="flex:1;background:#edf2fb;border-radius:6px;height:14px"><div style="width:${p||0}%;background:${kCol(p)};height:14px;border-radius:6px"></div></div><span style="width:60px">${kBadge(p)}</span></div>`}).join(''):'<p>لا توجد بيانات بعد</p>'}</div>`;
 }
 $('#main').innerHTML=title('📊 مؤشرات سلامة المرضى','<button class="btn sm ghost" id="kp_exp">تصدير Excel (xlsx) للشهر</button>')+
  `<div class="card" style="margin-bottom:10px;display:flex;gap:12px;flex-wrap:wrap;align-items:end"><div class="f" style="margin:0"><label>الشهر</label><input type="month" id="kp_m" value="${st.month}"></div><div class="f" style="margin:0"><label>إلى شهر (للفترة، اختياري)</label><input type="month" id="kp_m2" value="${st.to||''}"></div>${hq?`<div class="f" style="margin:0"><label>المنشأة</label><select id="kp_f"><option value="all" ${st.fac==='all'?'selected':''}>كل المنشآت</option>${facs.map(f=>`<option value="${f.id}" ${f.id===st.fac?'selected':''}>${esc(f.name_ar)}</option>`).join('')}</select></div>`:''}</div>`+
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
   dlXlsx(XB.build(Object.assign(await tbx('k','مؤشرات سلامة المرضى بالمستشفيات عن الفترة من '+mTxt(st.month)+' إلى '+mTxt(ms[ms.length-1])),{pretty:true,headerH:48,sheetName:'مؤشرات الفترة',header:head,rows:rows,detail:{sheetName:'تفصيل الشهور',header:dhead,rows:det},chart:{title:'متوسط المؤشرات خلال الفترة',catCol:'A',valCol:colName(KPIS.length+1),valTitle:'المتوسط العام %',colors:sum.map(r=>hex(r[KPIS.length+1])),nrows:sum.length}})),'kpi-'+st.month+'_'+st.to+'.xlsx');
   return;
  }
  if(st.fac==='all'){
   const rows=visFacs.map(f=>{const a=avgFor(f.id);return [f.name_ar,...KPIS.map(k=>{const r=map[key(f.id,st.month,k[0])];return r?kPct(r.num,r.den):null}),a.avg]});
   const avgCol=colName(KPIS.length+1);
   const head=['المنشأة',...KPIS.map(k=>k[1]),'المتوسط العام %'];
   dlXlsx(XB.build(Object.assign(await tbx('k','مؤشرات سلامة المرضى بالمستشفيات عن شهر '+mTxt(st.month)),{pretty:true,headerH:48,sheetName:'نسب المؤشرات',header:head,rows:rows,chart:{title:'متوسط مؤشرات سلامة المرضى - '+st.month,catCol:'A',valCol:avgCol,valTitle:'المتوسط العام %',colors:rows.map(r=>hex(r[KPIS.length+1])),anchorCol:0,anchorRow:rows.length+3,height:3600000}})),'kpi-'+st.month+'.xlsx');
   return;
  }
  const head=['المنشأة','الشهر','المؤشر','البسط','المقام','النسبة %'];
  const rows=KPIS.map(k=>{const r=map[key(st.fac,st.month,k[0])];return [facName(st.fac),st.month,k[1],r?r.num:null,r?r.den:null,r?kPct(r.num,r.den):null]});
  dlXlsx(XB.build(Object.assign(await tbx('k','مؤشرات سلامة المرضى - '+facName(st.fac)+' عن شهر '+mTxt(st.month)),{pretty:true,headerH:48,sheetName:'المؤشرات',header:head,rows:rows,chart:{title:'مؤشرات '+facName(st.fac)+' - '+st.month,catCol:'C',valCol:'F',valTitle:'النسبة %',colors:rows.map(r=>hex(r[5])),anchorCol:7}})),'kpi-'+st.fac.slice(0,8)+'-'+st.month+'.xlsx');
 };
};
/* ---- Drive space (master_admin, or super_admin with the 'space' module) ---- */
PAGES.space=async function(){
 const ok=me&&(me.role==='master_admin'||(me.role==='super_admin'&&Array.isArray(me.modules)&&me.modules.includes('space')));
 if(!ok){$('#main').innerHTML=title('💾 مساحة درايف','')+'<div class="err">غير مسموح لك بهذه الصفحة</div>';return}
 const tk=async f=>{let s=(await sb.auth.getSession()).data.session;if(!s||f||(s.expires_at&&s.expires_at*1000-Date.now()<120000)){try{const r=await sb.auth.refreshSession();if(r&&r.data&&r.data.session)s=r.data.session}catch(e){}}return s?s.access_token:''};
 const post=async o=>{const call=async f=>{const t=await tk(f);if(!t)return{ok:false,e:'auth'};const r=await fetch(DRIVE_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(Object.assign({token:t},o))});return r.json()};let d=await call(false);if(d&&d.ok===false&&d.e==='auth')d=await call(true);return d};
 const fb=n=>{n=Number(n)||0;if(n<1024)return n+' B';if(n<1048576)return (n/1024).toFixed(1)+' KB';if(n<1073741824)return (n/1048576).toFixed(1)+' MB';return (n/1073741824).toFixed(2)+' GB'};
 $('#main').innerHTML=title('💾 مساحة درايف','')+'<div class="card">جاري التحميل...</div>';
 let d;try{d=await post({op:'sp_list'})}catch(e){d=null}
 if(!d||!d.ok){const em=(d&&d.e==='auth')?'انتهت صلاحية الجلسة. حدّث الصفحة وأعد المحاولة، وإذا تكرر سجّل الدخول من جديد.':(d&&d.e?' ('+esc(d.e)+')':'');$('#main').innerHTML=title('💾 مساحة درايف','')+'<div class="err">تعذر تحميل بيانات المساحة '+em+'</div>';return}
 const months=Object.keys(d.months).sort().reverse();
 const files=(d.files||[]).slice().sort(function(a,b){return (b.month+'-'+b.hospital+'-'+b.name).localeCompare(a.month+'-'+a.hospital+'-'+a.name)});
 const pct=d.limit?Math.min(100,Math.round(d.used/d.limit*100)):0;
 let tf=0,tb=0;months.forEach(m=>{tf+=d.months[m].files;tb+=d.months[m].bytes});
 $('#main').innerHTML=title('💾 مساحة درايف','')+
  `<div class="card" style="margin-bottom:10px"><div style="display:flex;gap:18px;flex-wrap:wrap"><div><small>المستخدم من درايف</small><div style="font-size:20px;font-weight:800">${fb(d.used)}</div></div><div><small>الحد الكلي</small><div style="font-size:20px;font-weight:800">${fb(d.limit)}</div></div><div><small>ملفات المنصة</small><div style="font-size:20px;font-weight:800">${fb(tb)} (${tf} ملف)</div></div></div><div style="height:10px;background:#edf2fb;border-radius:6px;margin-top:10px;overflow:hidden"><div style="height:100%;width:${pct}%;background:${pct>=90?'#c0392b':pct>=70?'#e0a800':'#2e9e5b'}"></div></div><small>${pct}% مستخدم</small></div>`+
  '<div class="err" style="margin:0 0 10px">الحذف ينقل الملفات المحددة فقط إلى سلة درايف ولا يحذف أي شيء نهائياً، ولا يحرر المساحة إلا بعد تفريغ سلة درايف.</div>'+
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
  if(!confirm('سيتم نقل '+ids.length+' ملف إلى سلة درايف (لا حذف نهائي)، وحذف سجلاته المرتبطة في المنصة (مثل سجل التقييم الذاتي SAT للملف). متابعة؟'))return;
  delb.disabled=true;const o=delb.textContent;delb.textContent='جاري التنفيذ...';
  try{const r=await post({op:'sp_trash_files',ids:ids});
   if(!r.ok){alert('تعذر التنفيذ ('+(r.e||'')+')')}else{alert('تم نقل '+r.files+' ملف إلى سلة درايف'+(r.audits?(' وحذف '+r.audits+' سجل تقييم ذاتي مرتبط'):'')+'. لتحرير المساحة فرّغ سلة درايف.')}
  }catch(e){alert('تعذر التنفيذ')}
  PAGES.space()};
};
try{const GM=(0,eval)('MODS');if(Array.isArray(GM)&&!GM.some(m=>m[0]==='space'))GM.push(['space','💾','مساحة درايف'])}catch(e){}


/* ---- CAPA plan file + SAT file per hospital: Drive <hospital>/خطط التحسين or <hospital>/SAT/<month> ---- */
const PLANK={capa_files:{sec:'خطط التحسين',month:false,label:'خطة التحسين'},sat_files:{sec:'SAT',month:true,label:'ملف SAT'}};
const canDlPlan=()=>!!(me&&(me.role==='master_admin'||me.role==='super_admin'));
async function planUp(kind,fid,month,f){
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
   ${k.month?`<div class="f" style="margin:0"><label>الشهر</label><input type="month" class="pk_mon" value="${new Date().toISOString().slice(0,7)}"></div>`:''}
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
  ls.innerHTML=rows.length?rows.map(f=>`<div style="display:flex;gap:8px;align-items:center;justify-content:space-between;padding:6px 0;border-bottom:1px solid #edf2fb;flex-wrap:wrap"><span>${esc(f.file_name||f.title)} <small style="color:#889">${new Date(f.created_at).toLocaleDateString('ar-EG')}</small></span>${canDlPlan()?`<button class="dlb" data-f="${f.id}">تحميل</button>`:'<small style="color:#889">التحميل للمستر والسوبر أدمن</small>'}</div>`).join(''):'<div style="color:#889">لا توجد ملفات مرفوعة بعد</div>';
  ls.querySelectorAll('button[data-f]').forEach(b=>b.onclick=async e=>{e.preventDefault();const f=rows.find(x=>x.id===b.dataset.f);if(f)await dl(f)});
 };
 fs.onchange=draw; if(mo)mo.onchange=draw;
 bt.onclick=async()=>{
  const f=fi.files[0];
  if(!f){er.textContent='اختر ملفاً';return}
  if(k.month&&!mo.value){er.textContent='اختر الشهر';return}
  bt.disabled=true;er.textContent='جاري الرفع...';
  const r=await planUp(kind,fs.value,mo?mo.value:'',f);
  bt.disabled=false;er.textContent=r.ok?'تم رفع الملف':('تعذر الرفع ('+(r.e||'')+')');
  if(r.ok){fi.value='';draw()}
 };
 await draw();
}
const _capaBase=PAGES.capa;
PAGES.capa=async function(){await _capaBase();await planMount('capa_files')};
const _audBase=PAGES.aud;
PAGES.aud=async function(){await _audBase();await planMount('sat_files')};

/* ---- التقارير: quarterly report (التقرير الربع سنوي) ---- */
PLANK.rep_files={sec:'التقارير',month:false,label:'التقرير الربع سنوي المعتمد (ممسوح بعد التوقيع)'};
const QN=['الأول','الثاني','الثالث','الرابع'];
const qRange=(y,q)=>{const s=y+'-'+String((q-1)*3+1).padStart(2,'0');const e=y+'-'+String(q*3).padStart(2,'0');const ms=[0,1,2].map(i=>y+'-'+String((q-1)*3+1+i).padStart(2,'0'));return {s:s+'-01',e:(q===4?(y+1)+'-01':y+'-'+String(q*3+1).padStart(2,'0'))+'-01',ms}};
const repPriority=(l,i)=>{const s=(+l||0)*(+i||0);return s>=15?'عالية':s>=8?'متوسطة':s>0?'منخفضة':'-'};
const RSET_DEF={risk_name:'',risk_dir:'مديرية الشئون الصحية بمطروح',risk_dept:'إدارة سلامة المرضى',director:'',coord:'',target_nur:'',target_dr:'',collectors:{},target_fac:'',grp:{}};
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
 const tN=+S.target_nur||0,tD=+S.target_dr||0,tF=+S.target_fac||(tN+tD)||0;
 const trn=d.sessions.map((r,i)=>{const x=r.details||{},a=x.att||{},m=(M.trn||{})[r.id]||{};const done=(+a.nur||0)+(+a.dr||0);return [i+1,fn,tN||'',tD||'',done||'',pct(done,tN+tD),m.place||'رأس العمل',r.title||x.topic||'']});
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
const RH={capa:['م','اسم المستشفى','الخطة التصحيحية مستكملة','المسئول عن تنفيذ الخطة','المعوقات','ما تم تنفيذه'],trn:['م','اسم المستشفى','المستهدف من التمريض (عدد)','المستهدف من الأطباء (عدد)','عدد ما تم تدريبه','النسبة','مكان التدريب','موضوع التدريب'],trnF:['م','اسم المنشأة','المستهدف (عدد)','عدد ما تم تدريبه','النسبة','مكان التدريب','موضوع التدريب'],trnM:['الشهر','عدد الجلسات','إجمالي الحضور'],team:['م','الاسم','المؤهل','الوظيفة','رقم الهاتف','البريد الإلكتروني'],proj:['اسم المنشأة','اسم مشروع التحسين','المنهج العلمي المتبع','المسئول عن التنفيذ','التاريخ'],risk5:['اسم مسئول المخاطر','المديرية','الإدارة'],risk:['اسم الإدارة','اسم المستشفى','هل تم تقييم المخاطر / أسلوب التقييم','أولويات المخاطر لهذا العام','أسلوب FMEA للتعامل مع المخاطر ذات الأولوية لكل قسم','هل تم عمل الخطط التصحيحية المستخدمة مع باقي المخاطر','مسئول المخاطر / مسئول القسم'],kp:['اسم المستشفى','اسم المؤشر','اسم المسئول عن تجميع البيانات','الوظيفة'],kp24:['م','المستشفى','المؤشر','مسئول التجميع','الوظيفة','متوسط الربع']};
const REP_SEC={capa:'أولًا: الالتزام بتنفيذ الخطط الموضوعة',trn:'ثانيًا: الالتزام بتدريب العاملين طبقًا للخطة الموضوعة',team:'ثالثًا: تحديث فريق سلامة المرضى بالمستشفى',proj:'رابعًا: متابعة مشاريع التحسين',risk5:'خامسًا: تحديد مسئول مخاطر بكل من المديرية والإدارة',risk:'سادسًا: التقييم الدوري للمخاطر في المستشفيات',kp:'سابعًا: المؤشرات'};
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
 const extra=M.extras?`<div class="sec pb"><div class="sh">ملحق (اختياري): ملخص التدريب الشهري</div>${tbl(RH.trnM,mdl.trnM)}</div><div class="sec"><div class="sh">ملحق (اختياري): تفاصيل المؤشرات الـ24 (متوسط الربع)</div>${tbl(RH.kp24,mdl.kp24)}</div>`:'';
 return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>${esc(repTitle(d))}</title><style>
@page{size:A4;margin:12mm}*{box-sizing:border-box}body{font-family:Tahoma,Arial,sans-serif;font-size:11.5px;color:#111;margin:0}
table.pg{width:100%;border:0;margin:0}table.pg>thead{display:table-header-group}table.pg>thead>tr>td,table.pg>tbody>tr>td{border:0;padding:0;background:none;text-align:right;vertical-align:top}
h1{text-align:center;font-size:19px;color:#fff;background:linear-gradient(90deg,#0f3270,#1b4fa3);border-radius:8px;padding:8px;margin:8px 0 4px;border-bottom:3px solid #d9a521}.sub{text-align:center;margin-bottom:10px;font-weight:700}
.sec{margin:10px 0;page-break-inside:auto}.sh{background:#0f3270;color:#fff;padding:5px 10px;font-weight:700;border-radius:4px;margin-bottom:4px;page-break-after:avoid}
table{width:100%;border-collapse:collapse;margin:3px 0}th,td{border:1px solid #556;padding:4px 5px;text-align:center;vertical-align:middle;word-break:break-word}th{background:#dfe8f7;word-break:normal;min-width:44px}tr{page-break-inside:avoid}tbody tr:nth-child(even){background:#f6f8fc}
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
${sec(REP_SEC.kp,'<div style="text-align:right;margin:2px 0 4px">الالتزام بالحصر الشامل للمؤشرات المطلوبة كمرحلة أولى لجميع المستشفيات بالمحافظة (شهريًا).</div>'+tbl(RH.kp,mdl.kp))}
${M.notes?`<div class="sec"><div class="sh">ملاحظات</div><div class="nt">${esc(M.notes)}</div></div>`:''}
${extra}
${sign}
</td></tr></tbody></table>
<script>window.onload=function(){setTimeout(function(){window.print()},400)}<\/script></body></html>`;
}
async function repXls(d){
 const PX=window.PSM_XLSX,mdl=repModel(d),M=d.manual;
 const tb=await PX.tbx('c',repTitle(d)+' - '+facName(d.fac)+' - '+d.y);
 tb.signers=['أعضاء فريق سلامة المرضى','منسق الفريق','مدير المستشفى'];
 const sh=(n,t,k)=>({sheetName:n,title:t,header:RH[k],rows:mdl[k].length?mdl[k]:[RH[k].map((x,i)=>i?'':'لا توجد بيانات')],col1W:22,colW:20});
 const sheets=[sh('الخطط',REP_SEC.capa,'capa'),sh('التدريب',REP_SEC.trn,'trn'),sh('التدريب بالمنشأة','ثانيًا: على مستوى المنشأة','trnF'),sh('الفريق',REP_SEC.team,'team'),sh('المشاريع',REP_SEC.proj,'proj'),sh('مسئول المخاطر',REP_SEC.risk5,'risk5'),sh('التقييم الدوري',REP_SEC.risk,'risk'),sh('المؤشرات',REP_SEC.kp,'kp')];
 if(M.extras){sheets.push(sh('ملحق التدريب الشهري','ملحق: ملخص التدريب الشهري','trnM'),sh('ملحق المؤشرات 24','ملحق: تفاصيل المؤشرات','kp24'))}
 PX.dlXlsx(PX.XB.buildSheets({titleLines:tb.titleLines,signers:tb.signers,logo:tb.logo,logoExt:tb.logoExt,colW:16,sheets}),'تقرير الربع سنوي - '+facName(d.fac)+' - '+d.y+' Q'+d.q+'.xlsx');
}
async function repSaveManual(d,manual){
 const row={facility_id:d.fac,title:d.y+'-Q'+d.q,status:(d.rep&&d.rep.status)||'draft',details:Object.assign({},(d.rep&&d.rep.details)||{},{year:d.y,quarter:d.q,manual:manual}),updated_at:new Date().toISOString()};
 const r=d.rep?await sb.from('ps_reports').update(row).eq('id',d.rep.id):await sb.from('ps_reports').insert(Object.assign({created_by:me&&me.id},row));
 return !r.error;
}
const repFld=(f,r,x)=>{const v=f[0]==='title'?(r?r.title:''):(x[f[0]]||'');if(f[2]!=='select')return `<input id="rc_${f[0]}" type="${f[2]||'text'}" value="${esc(v)}">`;const o=f[3].slice();if(v&&o.indexOf(v)<0)o.push(v);return `<select id="rc_${f[0]}">${o.map(z=>`<option ${z===(v||o[0])?'selected':''}>${esc(z)}</option>`).join('')}</select>`};
function repTeamDoc(fac,rows,logoUrl,word){
 const fn=facName(fac);
 const body=`<table class="tt"><thead><tr><th style="width:5%">م</th><th>الاسم</th><th>المؤهل</th><th style="width:14%">الوظيفة</th><th style="width:16%">رقم الهاتف</th><th style="width:24%">البريد الإلكتروني</th></tr></thead><tbody>${rows.length?rows.map((r,i)=>{const x=r.details||{};return `<tr><td>${i+1}</td><td>${esc(r.title)}</td><td>${esc(x.qual||'')}</td><td>${esc(x.job||'')}</td><td dir="ltr">${esc(x.phone||'')}</td><td dir="ltr" style="font-size:10.5px">${esc(x.email||'')}</td></tr>`}).join(''):'<tr><td colspan="6" style="height:34px;color:#888">لا يوجد أعضاء مسجلون</td></tr>'}</tbody></table>`;
 const head=word?`<p style="text-align:center;font-weight:bold;font-size:13pt;margin:0">محافظة مطروح<br>مديرية الشئون الصحية<br>إدارة سلامة المرضى<br>${esc(fn)}</p>`:repHead({fac},logoUrl);
 const css=`@page{size:A4;margin:14mm}body{font-family:Tahoma,Arial,sans-serif;font-size:12px;color:#111;margin:0}h2{text-align:center;color:#fff;background:#0f3270;border-bottom:3px solid #d9a521;padding:8px;margin:10px 0}table.tt{width:100%;border-collapse:collapse}table.tt th,table.tt td{border:1px solid #445;padding:7px 6px;text-align:center;vertical-align:middle}table.tt th{background:#dfe8f7;color:#0f3270}table.tt tbody tr:nth-child(even){background:#f6f8fc}tr{page-break-inside:avoid}.sg2{display:flex;justify-content:space-between;gap:30px;margin-top:34px;text-align:center;page-break-inside:avoid}.sg2>div{flex:1}.ln2{margin-top:34px;color:#444}`;
 return `<!doctype html><html lang="ar" dir="rtl" xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>تشكيل فريق سلامة المرضى</title><style>${css}</style></head><body dir="rtl">${head}<h2>تشكيل فريق سلامة المرضى بالمستشفى</h2>${body}<div class="sg2"><div><b>توقيع الفريق</b><div class="ln2">....................................</div></div><div><b>مدير المنشأة</b><div class="ln2">التوقيع والختم: ....................</div></div></div>${word?'':'<script>window.onload=function(){setTimeout(function(){window.print()},400)}<\/script>'}</body></html>`;
}
const REP_CRUD={team:{tbl:'ps_team',label:'عضو الفريق',fields:[['title','الاسم'],['qual','المؤهل'],['job','الوظيفة','select',REP_OPT.job],['phone','رقم الهاتف'],['email','البريد الإلكتروني']],cols:RH.team.slice(1),pick:r=>{const x=r.details||{};return [r.title,x.qual,x.job,x.phone,x.email]}},
 proj:{tbl:'ps_projects',label:'مشروع تحسين',fields:[['title','اسم مشروع التحسين'],['method','المنهج العلمي المتبع','select',REP_OPT.meth],['owner','المسئول عن التنفيذ'],['date','التاريخ','date']],cols:['اسم مشروع التحسين','المنهج العلمي المتبع','المسئول عن التنفيذ','التاريخ'],pick:r=>{const x=r.details||{};return [r.title,x.method||'FOCUS PDCA',x.owner,x.date]}}};
PAGES.rep=async function(){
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
 $('#main').innerHTML=title('🗂️ التقارير','')+hdr;
 $('#main').appendChild(body);
 $('#rp_fac').onchange=e=>{st.fac=e.target.value;draw()};$('#rp_y').onchange=e=>{st.y=+e.target.value;draw()};$('#rp_q').onchange=e=>{st.q=+e.target.value;draw()};
 document.querySelectorAll('#main button[data-t]').forEach(b=>b.onclick=()=>{st.tab=b.dataset.t;draw()});
 body.innerHTML='<div class="card">جاري التحميل...</div>';
 if(st.tab==='gen'){
  const d=await repGather(st.fac,st.y,st.q);const mdl=repModel(d);const M=d.manual,R=M.risk||{};
  const logo=location.origin+location.pathname.replace(/[^\/]*$/,'')+'logo.jpg';
  const inpx=(cls,id,v,ph)=>`<input class="${cls}" data-id="${id}" value="${esc(v||'')}" placeholder="${ph||''}" style="width:100%;min-width:90px">`;
  const sel=(cls,id,v,opts)=>{const o=opts.slice();if(v&&o.indexOf(v)<0)o.push(v);return `<select class="${cls}" ${id?`data-id="${id}"`:`id="${cls}"`} style="width:100%">${o.map(z=>`<option ${z===v?'selected':''}>${esc(z)}</option>`).join('')}</select>`};
  const tb=(h,rr,n)=>`<div style="overflow:auto"><table class="t"><thead><tr>${h.map(x=>`<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${rr||`<tr><td colspan="${h.length}" style="color:#889">${n||'لا توجد بيانات من الموقع لهذا الربع'}</td></tr>`}</tbody></table></div>`;
  const ro=(k,from)=>mdl[k].map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('');
  const cd=(t)=>`<div class="card" style="margin-bottom:10px"><b>${t}</b>`;
  const capaR=d.capa.map((r,i)=>{const m=(M.capa||{})[r.id]||{},v=mdl.capa[i];return `<tr><td>${i+1}</td><td>${esc(v[1])}</td><td>${esc(v[2])}</td><td>${esc(v[3])}</td><td>${inpx('m_obst',r.id,m.obst)}</td><td>${inpx('m_done',r.id,m.done,v[5])}</td></tr>`}).join('');
  const trnR=d.sessions.map((r,i)=>{const m=(M.trn||{})[r.id]||{},v=mdl.trn[i];return `<tr>${v.slice(0,6).map(c=>`<td>${esc(c)}</td>`).join('')}<td>${sel('m_place',r.id,m.place||'رأس العمل',REP_OPT.place)}</td><td>${esc(v[7])}</td></tr>`}).join('');
  const ta=(id,v,r)=>`<textarea id="${id}" rows="${r||3}" style="width:100%">${esc(v||'')}</textarea>`;
  const riskRow=`<tr><td>${esc(mdl.risk[0][0])}</td><td>${esc(mdl.risk[0][1])}</td><td>${sel('m_ra','',mdl.rAss,REP_OPT.assessed)}<div style="height:6px"></div>${sel('m_rm','',mdl.rMeth,REP_OPT.method)}</td><td>${ta('m_rpr',R.prior!==undefined?R.prior:mdl.autoPrior)}</td><td>${ta('m_rfm',R.fmea)}</td><td>${sel('m_rpd','',R.plansDone||'',REP_OPT.plans)}<div style="height:6px"></div>${ta('m_rpt',R.plans,2)}</td><td><input id="m_rown" value="${esc(R.owner||d.sets.risk_name||'')}" style="width:100%;min-width:90px"></td></tr>`;
  const kpU=g=>mdl.kp.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('');
  body.innerHTML=`<div class="card" style="margin-bottom:10px;padding:0;overflow:hidden"><div style="padding:10px 12px 0;background:#fff;color:#111">${repHead(d,logo)}</div><div style="text-align:center;color:#fff;background:linear-gradient(90deg,#0f3270,#1b4fa3);padding:9px;font-weight:700;font-size:17px;border-bottom:3px solid #d9a521">${esc(repTitle(d))}</div><div style="padding:10px 12px"><b>${esc(facName(st.fac))} - ${st.y}</b> ${d.rep&&d.rep.status==='approved'?'<span style="color:#1e8449">(معتمد)</span>':'<span style="color:#889">(مسودة)</span>'}<div style="margin-top:6px;color:#667;font-size:13px">البيانات تُجمّع تلقائياً من الموقع. الخانات القابلة للتعديل تُحفظ مع التقرير. بعد الطباعة والتوقيع والاعتماد على الورق، ارفع الملف الممسوح من تبويب «الملفات المعتمدة».</div></div></div>
  ${cd(REP_SEC.capa)}${tb(RH.capa,capaR)}</div>
  ${cd(REP_SEC.trn)}${tb(RH.trn,trnR,'لا توجد جلسات تدريب مسجلة في هذا الربع')}<div style="margin-top:6px"><b><u>على مستوى المنشأة</u></b></div>${tb(RH.trnF,ro('trnF'),'لا توجد جلسات تدريب مسجلة في هذا الربع')}</div>
  ${cd(REP_SEC.team+' <span style="font-weight:400;color:#889">(يُدار من تبويب تشكيل الفريق)</span>')}${tb(RH.team,ro('team'),'لا يوجد أعضاء - أضفهم من تبويب تشكيل الفريق')}</div>
  ${cd(REP_SEC.proj+' <span style="font-weight:400;color:#889">(يُدار من تبويب مشاريع التحسين)</span>')}${tb(RH.proj,ro('proj'),'لا توجد مشاريع')}</div>
  ${cd(REP_SEC.risk5+' <span style="font-weight:400;color:#889">(من إعدادات التقرير)</span>')}${tb(RH.risk5,ro('risk5'))}</div>
  ${cd(REP_SEC.risk)}${tb(RH.risk,riskRow)}</div>
  ${cd(REP_SEC.kp+' <span style="font-weight:400;color:#889">(أسماء المسئولين من إعدادات التقرير)</span>')}<div style="margin:6px 0;font-size:13px">الالتزام بالحصر الشامل للمؤشرات المطلوبة كمرحلة أولى لجميع المستشفيات بالمحافظة (شهريًا).</div>${tb(RH.kp,kpU())}</div>
  <div class="card" style="margin-bottom:10px"><div class="f"><label>ملاحظات</label>${ta('m_notes',M.notes)}</div><label style="display:flex;gap:8px;align-items:center;margin:6px 0;font-size:13px"><input type="checkbox" id="m_extras" ${M.extras?'checked':''}> إضافة ملحق اختياري (ملخص التدريب الشهري + تفاصيل المؤشرات الـ24) للطباعة والإكسل</label><div class="err" id="rp_err"></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn gold" id="rp_save">حفظ</button><button class="btn" id="rp_print">طباعة / PDF</button><button class="btn" id="rp_xls">تنزيل Excel</button></div></div>`;
  const collect=()=>{const m={capa:{},trn:{}};document.querySelectorAll('.m_obst').forEach(i=>{(m.capa[i.dataset.id]=m.capa[i.dataset.id]||{}).obst=i.value});document.querySelectorAll('.m_done').forEach(i=>{(m.capa[i.dataset.id]=m.capa[i.dataset.id]||{}).done=i.value});document.querySelectorAll('.m_place').forEach(i=>{(m.trn[i.dataset.id]=m.trn[i.dataset.id]||{}).place=i.value});m.risk={assessed:$('#m_ra').value,method:$('#m_rm').value,prior:$('#m_rpr').value,fmea:$('#m_rfm').value,plansDone:$('#m_rpd').value,plans:$('#m_rpt').value,owner:$('#m_rown').value};m.extras=$('#m_extras').checked;m.notes=$('#m_notes').value;return m};
  const apply=async()=>{d.manual=collect();const ok=await repSaveManual(d,d.manual);if(!ok){$('#rp_err').textContent='تعذر الحفظ';return false}return true};
  $('#rp_save').onclick=async()=>{const ok=await apply();$('#rp_err').textContent=ok?'تم الحفظ':'';if(ok){const x=await repGather(st.fac,st.y,st.q);d.rep=x.rep}};
  $('#rp_print').onclick=async()=>{d.manual=collect();const w=window.open('','_blank');if(!w){$('#rp_err').textContent='اسمح بالنوافذ المنبثقة';return}w.document.write(repHtml(d,logo));w.document.close()};
  $('#rp_xls').onclick=async()=>{d.manual=collect();await repXls(d)};
 }else if(st.tab==='team'||st.tab==='proj'){
  const C=REP_CRUD[st.tab];const {data}=await sb.from(C.tbl).select('*').eq('facility_id',st.fac).order('created_at');const rows=data||[];
  const _lg=location.origin+location.pathname.replace(/[^\/]*$/,'')+'logo.jpg';const _bn=st.tab==='team'?`<style>.rtt th{background:#0f3270!important;color:#fff!important;padding:10px 6px}.rtt td{padding:10px 6px}.rtt tbody tr:nth-child(even){background:#f3f6fc}</style><div style="background:#fff;color:#111;padding:8px 10px 0;border-radius:10px 10px 0 0">${repHead({fac:st.fac},_lg)}</div><div style="text-align:center;color:#fff;background:linear-gradient(90deg,#0f3270,#1b4fa3);padding:9px;font-weight:700;font-size:17px;border-bottom:3px solid #d9a521;margin-bottom:10px">تشكيل فريق سلامة المرضى بالمستشفى</div>`:'';body.innerHTML=`<div class="card">${_bn}<div style="overflow:auto"><table class="t ${st.tab==='team'?'rtt':''}"><thead><tr><th>م</th>${C.cols.map(c=>`<th>${c}</th>`).join('')}<th></th></tr></thead><tbody>${rows.map((r,i)=>`<tr><td>${i+1}</td>${C.pick(r).map(c=>`<td>${esc(c||'')}</td>`).join('')}<td><button class="btn sm ghost" data-e="${r.id}">تعديل</button> <button class="btn sm ghost" data-x="${r.id}">حذف</button></td></tr>`).join('')||`<tr><td colspan="9" style="color:#889">لا يوجد</td></tr>`}</tbody></table></div><button class="btn gold" id="rc_add" style="margin-top:10px">+ إضافة ${C.label}</button>${st.tab==='team'?' <button class="btn" id="rt_print">طباعة / PDF</button> <button class="btn" id="rt_doc">تنزيل Word</button>':''}</div>`;
  const form=r=>{const x=(r&&r.details)||{};openModal(`<h3>${r?'تعديل':'إضافة'} ${C.label}</h3>`+C.fields.map(f=>`<div class="f"><label>${f[1]}</label>${repFld(f,r,x)}</div>`).join('')+'<div class="err" id="rc_err"></div><button class="btn gold" id="rc_ok">حفظ</button>');
   $('#rc_ok').onclick=async()=>{const t=$('#rc_title').value.trim();if(!t){$('#rc_err').textContent='الحقل الأول مطلوب';return}const det={};C.fields.forEach(f=>{if(f[0]!=='title')det[f[0]]=$('#rc_'+f[0]).value.trim()});const row={facility_id:st.fac,title:t,details:det,status:'active'};const res=r?await sb.from(C.tbl).update(Object.assign({},row,{updated_at:new Date().toISOString()})).eq('id',r.id):await sb.from(C.tbl).insert(Object.assign({created_by:me&&me.id},row));if(res.error){$('#rc_err').textContent=saveErr(res.error);return}closeModal();draw()}};
  $('#rc_add').onclick=()=>form(null);
  if(st.tab==='team'){const lg=location.origin+location.pathname.replace(/[^\/]*$/,'')+'logo.jpg';$('#rt_print').onclick=()=>{const w=window.open('','_blank');if(!w)return;w.document.write(repTeamDoc(st.fac,rows,lg,false));w.document.close()};$('#rt_doc').onclick=()=>{const bl=new Blob(['\ufeff'+repTeamDoc(st.fac,rows,lg,true)],{type:'application/msword'});const a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download='تشكيل فريق سلامة المرضى - '+facName(st.fac)+'.doc';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}}
  body.querySelectorAll('button[data-e]').forEach(b=>b.onclick=()=>form(rows.find(x=>x.id===b.dataset.e)));
  body.querySelectorAll('button[data-x]').forEach(b=>b.onclick=async()=>{if(!confirm('حذف هذا السجل؟'))return;await sb.from(C.tbl).delete().eq('id',b.dataset.x);draw()});
 }else if(st.tab==='set'){
  const {data}=await sb.from('ps_settings').select('*').eq('facility_id',st.fac).limit(1);const row=data&&data[0];const S=Object.assign({},RSET_DEF,(row&&row.details)||{});
  const fi=(id,l,v,t)=>`<div class="f"><label>${l}</label><input id="${id}" type="${t||'text'}" value="${esc(v||'')}"></div>`;
  body.innerHTML=`<div class="card">${fi('s_rn','اسم مسئول المخاطر',S.risk_name)}${fi('s_rd','المديرية',S.risk_dir)}${fi('s_rp','الإدارة',S.risk_dept)}${fi('s_co','منسق سلامة المرضى (للتوقيع)',S.coord)}${fi('s_di','مدير المستشفى (للتوقيع)',S.director)}${fi('s_tn','المستهدف تدريبه من التمريض (عدد)',S.target_nur,'number')}${fi('s_td','المستهدف تدريبه من الأطباء (عدد)',S.target_dr,'number')}${fi('s_tf','المستهدف تدريبه على مستوى المنشأة (عدد)',S.target_fac,'number')}
  <div style="margin:8px 0"><b>مسئولو تجميع المؤشرات (القسم السابع)</b>${REP_G.map((n,i)=>{const c=(S.grp||{})['g'+(i+1)]||{};return `<div style="display:flex;gap:6px;margin:4px 0;flex-wrap:wrap"><span style="min-width:220px">${esc(n)}</span><input class="s_gn" data-k="g${i+1}" placeholder="الاسم" value="${esc(c.name||'')}"><input class="s_gj" data-k="g${i+1}" placeholder="الوظيفة" value="${esc(c.job||'')}"></div>`}).join('')}</div>
  <details style="margin:8px 0"><summary><b>مسئولو تجميع المؤشرات الـ24 (للملحق الاختياري)</b></summary>${KPIS.map(k=>{const c=(S.collectors||{})[k[0]]||{};return `<div style="display:flex;gap:6px;margin:4px 0;flex-wrap:wrap"><span style="min-width:200px">${esc(k[1])}</span><input class="s_cn" data-k="${k[0]}" placeholder="الاسم" value="${esc(c.name||'')}"><input class="s_cj" data-k="${k[0]}" placeholder="الوظيفة" value="${esc(c.job||'')}"></div>`}).join('')}</details>
  <div class="err" id="s_err"></div><button class="btn gold" id="s_ok">حفظ الإعدادات</button></div>`;
  $('#s_ok').onclick=async()=>{const col={};document.querySelectorAll('.s_cn').forEach(i=>{col[i.dataset.k]={name:i.value.trim(),job:''}});document.querySelectorAll('.s_cj').forEach(i=>{col[i.dataset.k].job=i.value.trim()});const det={risk_name:$('#s_rn').value.trim(),risk_dir:$('#s_rd').value.trim(),risk_dept:$('#s_rp').value.trim(),coord:$('#s_co').value.trim(),director:$('#s_di').value.trim(),target_nur:$('#s_tn').value,target_dr:$('#s_td').value,target_fac:$('#s_tf').value,grp:(()=>{const g={};document.querySelectorAll('.s_gn').forEach(i=>{g[i.dataset.k]={name:i.value.trim(),job:''}});document.querySelectorAll('.s_gj').forEach(i=>{g[i.dataset.k].job=i.value.trim()});return g})(),collectors:col};const rr={facility_id:st.fac,title:'settings',status:'active',details:det,updated_at:new Date().toISOString()};const res=row?await sb.from('ps_settings').update(rr).eq('id',row.id):await sb.from('ps_settings').insert(Object.assign({created_by:me&&me.id},rr));$('#s_err').textContent=res.error?saveErr(res.error):'تم الحفظ'};
 }else{
  body.innerHTML='<div class="card" id="rp_files_host"></div>';
  const host=body.firstChild;
  const q=await sb.from('qfiles').select('*').eq('link_table','rep_files').eq('facility_id',st.fac).order('created_at',{ascending:false}).limit(100);const rows=q.data||[];
  host.innerHTML=`<div style="color:#667;font-size:13px;margin-bottom:8px">ارفع هنا التقرير بعد الطباعة والتوقيع والاعتماد (صورة أو PDF). ${canDlPlan()?'':'لا يمكن لمسئول سلامة المرضى تنزيل الملفات المرفوعة؛ يمكنه تنزيل النسخة المولّدة من الموقع (غير المعتمدة) فقط.'}</div>
  <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:end"><div class="f" style="margin:0;flex:1;min-width:210px"><label>التقرير المعتمد - الربع ${QN[st.q-1]} ${st.y}</label><input type="file" id="rf_file" accept="image/*,application/pdf,.doc,.docx"></div><button class="btn gold" id="rf_up" style="min-height:44px">رفع الملف المعتمد</button></div><div class="err" id="rf_err" style="margin:8px 0"></div>
  <div>${rows.length?rows.map(f=>`<div style="display:flex;gap:8px;align-items:center;justify-content:space-between;padding:6px 0;border-bottom:1px solid #edf2fb;flex-wrap:wrap"><span>${esc(f.file_name||f.title)} <small style="color:#889">${new Date(f.created_at).toLocaleDateString('ar-EG')}</small></span>${canDlPlan()?`<button class="dlb" data-f="${f.id}">تحميل</button>`:'<span style="color:#1e8449">✔ ملف مرفوع</span>'}</div>`).join(''):'<div style="color:#889">لا توجد ملفات معتمدة بعد</div>'}</div>`;
  host.querySelectorAll('button[data-f]').forEach(b=>b.onclick=async e=>{e.preventDefault();const f=rows.find(x=>x.id===b.dataset.f);if(f)await dl(f)});
  $('#rf_up').onclick=async()=>{const f=$('#rf_file').files[0];const er=$('#rf_err');if(!f){er.textContent='اختر ملفاً';return}if(f.size>20*1024*1024){er.textContent='الحد 20 ميجا';return}$('#rf_up').disabled=true;er.textContent='جاري الرفع...';const nf=new File([f],st.y+'-Q'+st.q+'_'+f.name,{type:f.type});const r=await planUp('rep_files',st.fac,'',nf);$('#rf_up').disabled=false;if(r.ok){const x=await repGather(st.fac,st.y,st.q);await repSaveManual(x,x.manual);const y=await repGather(st.fac,st.y,st.q);if(y.rep)await sb.from('ps_reports').update({status:'approved'}).eq('id',y.rep.id);er.textContent='تم رفع الملف المعتمد';draw()}else er.textContent='تعذر الرفع ('+(r.e||'')+')'};
 }
};
try{const GM2=(0,eval)('MODS');if(Array.isArray(GM2)&&!GM2.some(m=>m[0]==='rep'))GM2.push(['rep','🗂️','التقارير'])}catch(e){}

/* ---- shared print/PDF layout (header with logos, navy bars, signatures) ---- */
const PP_CSS=`@page{size:A4;margin:12mm}*{box-sizing:border-box}body{font-family:Tahoma,Arial,sans-serif;font-size:11.5px;color:#111;margin:0}
table.pg{width:100%;border:0;margin:0}table.pg>thead{display:table-header-group}table.pg>thead>tr>td,table.pg>tbody>tr>td{border:0;padding:0;background:none;text-align:right;vertical-align:top}
h1{text-align:center;font-size:19px;color:#fff;background:linear-gradient(90deg,#0f3270,#1b4fa3);border-radius:8px;padding:8px;margin:8px 0 4px;border-bottom:3px solid #d9a521}.sub{text-align:center;margin-bottom:10px;font-weight:700}
.sec{margin:10px 0;page-break-inside:auto}.sh{background:#0f3270;color:#fff;padding:5px 10px;font-weight:700;border-radius:4px;margin-bottom:4px;page-break-after:avoid}
table{width:100%;border-collapse:collapse;margin:3px 0}th,td{border:1px solid #556;padding:4px 5px;text-align:center;vertical-align:middle;word-break:break-word}th{background:#dfe8f7;word-break:normal;min-width:40px}tr{page-break-inside:avoid}tbody tr:nth-child(even){background:#f6f8fc}
.nt{border:1px solid #556;padding:6px;white-space:pre-wrap;margin:3px 0;text-align:right}.sg{display:flex;justify-content:space-around;gap:10px;margin-top:22px;text-align:center;page-break-inside:avoid}.sg>div{flex:1}.ln{margin-top:26px;color:#555}.dt{text-align:left;color:#666;font-size:10px;margin-top:6px}`;
function ppHtml(o){
 const lg=location.origin+location.pathname.replace(/[^\/]*$/,'')+'logo.jpg';
 const f=o.fac?facs.find(x=>x.id===o.fac):null;const fl=(f&&f.logo_url)||lg;
 const cell=c=>c&&typeof c==='object'?`<b style="color:${c.c||'#111'}">${esc(c.t)}</b>`:esc(c);
 const W=!!o.word;const tbl=(h,rows)=>`<table${W?' border="1" cellspacing="0" cellpadding="4" style="width:100%;border-collapse:collapse"':''}><thead><tr>${h.map(x=>`<th${W?' bgcolor="#dfe8f7"':''}>${esc(x)}</th>`).join('')}</tr></thead><tbody>${rows.length?rows.map(r=>r.length===1&&h.length>1?`<tr><td colspan="${h.length}" style="color:#666">${cell(r[0])}</td></tr>`:`<tr>${r.map(c=>`<td>${cell(c)}</td>`).join('')}</tr>`).join(''):`<tr><td colspan="${h.length}" style="color:#888;height:30px">لا توجد بيانات</td></tr>`}</tbody></table>`;
 const maxc=Math.max(0,...(o.blocks||[]).map(b=>b.head?b.head.length:0));
 const land=o.landscape===undefined?maxc>7:o.landscape;
 const blocks=(o.blocks||[]).map(b=>`<div class="sec">${b.h?`<div class="sh"${W?' style="background:#0f3270;color:#fff;padding:4px"':''}>${esc(b.h)}</div>`:''}${b.html||tbl(b.head||[],b.rows||[])}</div>`).join('');
 const sg=(o.signers||[['إعداد: مسئول سلامة المرضى'],['اعتماد: مدير المنشأة']]);
 const sign=o.nosign?'':W?`<table width="100%" style="margin-top:24px"><tr>${sg.map(s=>`<td align="center"><b>${esc(s[0])}</b><br><br>التوقيع: ....................</td>`).join('')}</tr></table>`:`<div class="sg">${sg.map(s=>`<div><b>${esc(s[0])}</b>${s[1]?`<div style="margin-top:6px">${esc(s[1])}</div>`:''}<div class="ln">التوقيع: ....................</div></div>`).join('')}</div>`;
 const head=W?`<table width="100%" style="border-bottom:4px double #d9a521"><tr><td width="20%" align="center"><img src="${lg}" height="80"></td><td align="center"><b>محافظة مطروح<br>مديرية الشئون الصحية<br>إدارة سلامة المرضى</b><br><b style="color:#0f3270;font-size:14pt">${esc(o.label||'')}</b></td><td width="20%" align="center"><img src="${fl}" height="80"></td></tr></table>`:`<div style="display:flex;align-items:center;justify-content:space-between;border-bottom:4px double #d9a521;padding-bottom:8px;margin-bottom:10px"><img src="${lg}" alt="" style="height:78px;max-width:120px;object-fit:contain"><div style="text-align:center;font-weight:700;line-height:1.7">محافظة مطروح<br>مديرية الشئون الصحية<br>إدارة سلامة المرضى<div style="color:#0f3270;font-size:14px;margin-top:4px">${esc(o.label||'')}</div></div><img src="${fl}" alt="" style="height:78px;max-width:120px;object-fit:contain" onerror="this.onerror=null;this.src='${lg}'"></div>`;
 return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>${esc(o.title)}</title><style>${PP_CSS}${land?'@page{size:A4 landscape;margin:10mm}':''}</style></head><body>
<table class="pg"><thead><tr><td>${head}</td></tr></thead><tbody><tr><td><h1${W?' style="background:#0f3270;color:#fff;text-align:center;padding:6px"':''}>${esc(o.title)}</h1>${o.sub?`<div class="sub">${esc(o.sub)}</div>`:''}${blocks}${sign}<div class="dt">تاريخ الطباعة: ${new Date().toLocaleDateString('ar-EG',{year:'numeric',month:'long',day:'numeric'})}</div></td></tr></tbody></table>
${W?'':'<script>window.onload=function(){setTimeout(function(){window.print()},500)}<\/script>'}</body></html>`;
}
function ppOpen(o){const w=window.open('','_blank');if(!w){alert('اسمح بالنوافذ المنبثقة');return false}w.document.write(ppHtml(o));w.document.close();return true}
function ppScrape(){
 const main=document.querySelector('#main');if(!main)return null;
 const ctl=(c)=>{const k=c.cloneNode(true);const oc=[...c.querySelectorAll('input,select,textarea')],cc=[...k.querySelectorAll('input,select,textarea')];oc.forEach((x,i)=>{let v='';if(x.tagName==='SELECT')v=(x.options[x.selectedIndex]||{}).text||'';else if(x.type==='checkbox'||x.type==='radio')v=x.checked?'✔':'';else if(x.type==='file'||x.type==='button')v='';else v=x.value;cc[i].replaceWith(document.createTextNode(v||''))});k.querySelectorAll('button,.dlb,script,style').forEach(x=>x.remove());return (k.textContent||'').replace(/\s+/g,' ').trim()};
 const blocks=[];
 main.querySelectorAll('table').forEach(tb=>{
  if(tb.closest('#mb'))return;
  const trs=[...tb.querySelectorAll('tr')].filter(r=>r.offsetParent!==null||true);
  if(!trs.length)return;
  let head=[...trs[0].children].map(ctl);let body=trs.slice(1);
  if(!trs[0].querySelector('th')){head=[...trs[0].children].map((_,i)=>'');body=trs}
  const rows=body.map(r=>[...r.children].map(ctl));
  const n=head.length;const keep=head.map((h,i)=>!!h||rows.some(r=>r.length>1&&r[i]));
  const hh=head.filter((_,i)=>keep[i]);
  const rr=rows.map(r=>r.length===1?r:r.filter((_,i)=>keep[i]));
  const card=tb.closest('.card');let h='';if(card){const b=card.querySelector('b,h3');if(b&&!tb.contains(b))h=(b.textContent||'').replace(/\s+/g,' ').trim()}
  blocks.push({h,head:hh,rows:rr});
 });
 if(!blocks.length){const t=(main.innerText||'').split('\n').map(s=>s.trim()).filter(Boolean).join('\n');blocks.push({h:'',html:`<div class="nt">${esc(t)}</div>`})}
 const h2=main.querySelector('.top h2');const title=h2?(h2.textContent||'').replace(/\s+/g,' ').trim().replace(/^[^\p{L}\p{N}]+/u,''):'تقرير';
 const parts=[];let fac=null,label=null;
 main.querySelectorAll('select,input[type=month]').forEach(x=>{if(x.offsetParent===null||x.classList.contains('pk_fac')||(x.closest('div[style*="display:flex"]')&&x.closest('div[style*="display:flex"]').querySelector('input[type=file]'))||x.closest('form')||x.closest('.fm,#q_form,.qform')||x.closest('table')||x.closest('#mb')||x.closest('label[style*="display:flex"]')&&false)return;const lab=(x.closest('.f')&&x.closest('.f').querySelector('label'))||(x.closest('label'))||null;let lt=lab?(lab.childNodes[0]&&lab.childNodes[0].textContent||lab.textContent).replace(/[:\s]+$/,'').trim():'';const v=x.tagName==='SELECT'?(x.options[x.selectedIndex]||{}).text:x.value;if(!v)return;if(/المنشأة/.test(lt)||/^(inc_f|rp_fac|trn_f|cs_f|kp_f)$/.test(x.id)){label=v;if(facs.some(f=>f.id===x.value))fac=x.value}else if(lt)parts.push(lt+': '+v)});
 if(!label){if(isHQ())label='جميع المنشآت';else{label=facName(me.facility_id);fac=me.facility_id}}
 return {fac,label,title,sub:parts.join('   |   '),blocks,landscape:undefined};
}
function ppDl(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
function ppWord(o){const h=ppHtml(Object.assign({},o,{word:true})).replace('<html ','<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" ');ppDl(new Blob(['\ufeff'+h],{type:'application/msword'}),(o.title||'تقرير')+(o.label?' - '+o.label:'')+'.doc')}
async function ppXlsx(o){const PX=window.PSM_XLSX;if(!PX)return;const tb=await PX.tbx('c',o.title+(o.label?' - '+o.label:''));const used={};const tx=c=>c&&typeof c==='object'?c.t:c;
 const sheets=(o.blocks||[]).filter(b=>b.head&&b.head.length).map((b,i)=>{let n=String(b.h||o.title||'ورقة').replace(/[\[\]\\\/?*:]/g,' ').slice(0,28)||'ورقة';if(used[n])n=n.slice(0,25)+' '+(i+1);used[n]=1;return {sheetName:n,title:(b.h||o.title),header:b.head.map(tx),rows:b.rows.filter(r=>r.length===b.head.length).map(r=>r.map(c=>{c=tx(c);return c!==''&&!isNaN(c)&&/^-?\d+(\.\d+)?$/.test(String(c).trim())?Number(c):c})),col1W:26,colW:16}});
 if(!sheets.length)return false;PX.dlXlsx(PX.XB.buildSheets({titleLines:tb.titleLines,signers:tb.signers,logo:tb.logo,logoExt:tb.logoExt,colW:16,sheets}),(o.title||'تقرير')+(o.label?' - '+o.label:'')+'.xlsx');return true}
window.PSM_PRINT={html:ppHtml,open:ppOpen,scrape:ppScrape,word:ppWord,xlsx:ppXlsx,dl:ppDl};
const PP_PAGES=['inc','nc','capa','kpi','risk','aud','pol','com','trn','cs','psikpi'];
function ppInject(){
 const main=document.querySelector('#main');if(!main||typeof me==='undefined'||!me)return;
 const r=location.hash.slice(1);
 const ok=PP_PAGES.includes(r)||(r==='rep'&&!!main.querySelector('#rc_add')&&!main.querySelector('#rt_print,#rp_print,#s_ok,#rf_up'));
 const top=main.querySelector('.top');const ex=document.getElementById('psm_pr');
 if(!ok||!top){if(ex)ex.parentNode.remove();return}
 if(ex&&top.contains(ex))return;if(ex)ex.parentNode.remove();
 const hasX=[...main.querySelectorAll('button')].some(x=>/Excel/.test(x.textContent)&&x.id!=='psm_xl');
 const g=document.createElement('span');g.style.cssText='display:inline-flex;gap:6px;flex-wrap:wrap;margin-inline-start:8px';
 const mk=(id,t,fn)=>{const b=document.createElement('button');b.type='button';b.id=id;b.className='btn sm ghost';b.textContent=t;b.onclick=async()=>{const o=ppScrape();if(o)await fn(o)};g.appendChild(b)};
 mk('psm_pr','🖨️ طباعة / PDF',o=>ppOpen(o));
 mk('psm_wd','📝 Word للتعديل',o=>ppWord(o));
 if(!hasX)mk('psm_xl','📊 Excel للتعديل',async o=>{if(!await ppXlsx(o))alert('لا يوجد جدول للتصدير في هذه الصفحة')});
 top.appendChild(g);
}
try{const _m=document.querySelector('#main');if(_m)new MutationObserver(()=>{clearTimeout(window.__ppT);window.__ppT=setTimeout(ppInject,150)}).observe(_m,{childList:true,subtree:true});window.addEventListener('hashchange',()=>setTimeout(ppInject,600));setTimeout(ppInject,800)}catch(e){}

/* ---- nav ---- */
const ins=[['inc','⚠️','الإبلاغ عن الأحداث العارضة (OVR)'],['capa','🔄','خطط التحسين'],['risk','🛡️','إدارة المخاطر'],['aud','✅','التقييم الذاتي (SAT)'],['pol','📄','السياسات'],['trn','🎓','التدريب'],['cs','📋','تقييم أداء اللجان'],['psikpi','📊','مؤشرات سلامة المرضى']];
const at=NAV.findIndex(n=>n[0]==='audit');
ins.forEach((n,i)=>NAV.splice((at<0?NAV.length:at)+i,0,[n[0],n[1],n[2],()=>true]));
NAV.splice((NAV.findIndex(n=>n[0]==='audit')+1)||NAV.length,0,['rep','🗂️','التقارير',()=>true]);
NAV.splice(NAV.findIndex(n=>n[0]==='audit')+1||NAV.length,0,['space','💾','مساحة درايف',()=>me&&(me.role==='master_admin'||(me.role==='super_admin'&&Array.isArray(me.modules)&&me.modules.includes('space')))]);
if(typeof me!=='undefined'&&me)buildNav();
})();
