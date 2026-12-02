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
const AM=['يناير','فبراير','مارس','ابريل','مايو','يونيو','يوليو','اغسطس','سبتمبر','اكتوبر','نوفمبر','ديسمبر'];
const mTxt=m=>AM[+String(m).slice(5,7)-1]+' '+String(m).slice(0,4);
const rangeMonths=(a,b)=>{const ms=[];let [y,m]=a.split('-').map(Number);const [y2,m2]=b.split('-').map(Number);while(y*12+m<=y2*12+m2&&ms.length<60){ms.push(y+'-'+String(m).padStart(2,'0'));m++;if(m>12){m=1;y++}}return ms};
const avgArr=(a,d)=>{a=a.filter(x=>x!==null&&x!==undefined);return a.length?Math.round(a.reduce((x,y)=>x+y,0)/a.length*(d?10:1))/(d?10:1):null};
const DIR_LOGO_B64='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';
function dirLogoBytes(){try{return Uint8Array.from(atob(DIR_LOGO_B64),c=>c.charCodeAt(0))}catch(e){return null}}
async function tbx(kind,title,fid){let logo=null;try{logo=new Uint8Array(await (await fetch('logo.jpg')).arrayBuffer())}catch(e){}let logo2=null;try{fid=fid||(typeof me!=='undefined'&&me&&me.facility_id)||null;const f=(typeof facs!=='undefined'&&fid&&fid!=='all')?facs.find(x=>x.id===fid):null;if(f&&f.logo_url){const im=new Image();im.crossOrigin='anonymous';await new Promise((ok,no)=>{im.onload=ok;im.onerror=no;im.src=f.logo_url});const c=document.createElement('canvas');c.width=im.naturalWidth||200;c.height=im.naturalHeight||200;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0);const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.92));logo2=new Uint8Array(await b.arrayBuffer())}}catch(e){logo2=null}if(!logo2)logo2=(fid==='all'?dirLogoBytes():null)||logo;return {hdr:true,logo2:logo2,titleBlock:true,titleLines:['محافظة مطروح','مديرية الشئون الصحية','ادارة سلامة المرضى'],title:title,signers:[kind==='c'?'مسئول اللجان':kind==='t'?'مسئول التدريب':'مسئول المؤشرات','مدير إدارة سلامة المرضى','مدير مديرية مطروح'],logo:logo,logoExt:'jpeg',colW:kind==='c'?18:14}}

function dlXlsx(bytes,name){const blob=new Blob([bytes],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;a.click();}
window.PSM_XLSX={XB:XB,tbx:tbx,dlXlsx:dlXlsx};
const INC_TYPES=[['fall','سقوط'],['medication','دواء'],['infection','عدوى'],['equipment','جهاز'],['near_miss','حادث وشيك'],['other','أخرى']];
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
  frows.push(tot);
  const mrows=Object.keys(byMonth).sort().reverse().map(m=>[mTxt(m),...INC_TYPES.map(x=>byMonth[m].types[x[0]]||0),byMonth[m].total]);
  mrows.push(['الإجمالي',...INC_TYPES.map(x=>byType[x[0]]||0),all.length]);
  const trows=INC_TYPES.map(x=>[x[1],byType[x[0]]||0,all.length?Math.round((byType[x[0]]||0)/all.length*100):0]);
  if(mode==='print'){
   const base=location.origin+location.pathname.replace(/[^\/]*$/,'');
   const tbl=(h,rows)=>'<table><thead><tr>'+h.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map((r,i)=>'<tr'+(i===rows.length-1?' class="tt"':'')+'>'+r.map(c=>'<td>'+esc(String(c))+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
   const sec=(t,h,rows,pb)=>'<div class="sec'+(pb?' pb':'')+'"><div class="sh">'+t+'</div>'+tbl(h,rows)+'</div>';
   const sg='<div class="sg"><div><b>مسئول سلامة المرضى</b><div class="ln">التوقيع: ....................</div></div><div><b>مدير إدارة سلامة المرضى</b><div class="ln">التوقيع: ....................</div></div><div><b>مدير مديرية مطروح</b><div class="ln">التوقيع: ....................</div></div></div>';
   const head='<div class="hd"><img src="'+base+'logo.jpg" alt=""><div class="ht">محافظة مطروح<br>مديرية الشئون الصحية<br>إدارة سلامة المرضى</div><img src="data:image/jpeg;base64,'+DIR_LOGO_B64+'" alt=""></div>';
   const html='<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>تقرير OVR مجمع - كل المنشآت</title><style>@page{size:A4 landscape;margin:10mm}*{box-sizing:border-box}body{font-family:Tahoma,Arial,sans-serif;font-size:11.5px;color:#111;margin:0}.hd{display:flex;align-items:center;justify-content:space-between;border-bottom:4px double #d9a521;padding-bottom:8px;margin-bottom:10px}.hd img{height:78px;max-width:120px;object-fit:contain}.ht{text-align:center;font-weight:700;line-height:1.7}h1{text-align:center;font-size:18px;color:#fff;background:linear-gradient(90deg,#0f3270,#1b4fa3);border-radius:8px;padding:8px;margin:4px 0 10px;border-bottom:3px solid #d9a521}.sec{margin:10px 0}.sec.pb{page-break-before:always}.sh{background:#0f3270;color:#fff;padding:5px 10px;font-weight:700;border-radius:4px;margin-bottom:4px;page-break-after:avoid}table{width:100%;border-collapse:collapse;margin:3px 0}th,td{border:1px solid #556;padding:4px 5px;text-align:center}th{background:#dfe8f7}tr{page-break-inside:avoid}tbody tr:nth-child(even){background:#f6f8fc}tr.tt td{font-weight:700;background:#e9eefb}.sg{display:flex;justify-content:space-around;gap:10px;margin-top:26px;text-align:center;page-break-inside:avoid}.sg>div{flex:1}.ln{margin-top:26px;color:#555}</style></head><body>'+
    '<table style="border:0;width:100%"><thead><tr><td style="border:0;padding:0;background:none">'+head+'</td></tr></thead><tbody><tr><td style="border:0;padding:0;background:none"><h1>تقرير مجمع للأحداث العارضة (OVR) بجميع المنشآت</h1>'+
    sec('الأحداث العارضة مجمعة بالمنشأة',thead,frows)+sec('الأحداث العارضة مجمعة بالشهر - جميع المنشآت',['الشهر',...INC_TYPES.map(x=>x[1]),'الإجمالي'],mrows,true)+sec('الأحداث العارضة مجمعة بالنوع - جميع المنشآت',['النوع','العدد','النسبة %'],trows.map(r=>[r[0],r[1],r[2]+'%']),true)+sg+
    '</td></tr></tbody></table><script>window.onload=function(){setTimeout(function(){window.print()},500)}<\/script></body></html>';
   pw.document.write(html);pw.document.close();return;
  }
  const PX=window.PSM_XLSX;
  const tb=await PX.tbx('c','تقرير مجمع للأحداث العارضة (OVR) بجميع المنشآت','all');
  tb.signers=['مسئول سلامة المرضى','مدير إدارة سلامة المرضى','مدير مديرية مطروح'];
  PX.dlXlsx(PX.XB.buildSheets({titleLines:tb.titleLines,signers:tb.signers,logo:tb.logo,logo2:tb.logo2,hdr:tb.hdr,logoExt:tb.logoExt,colW:12,sheets:[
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
  const incHead=table==='incidents'&&hq?`<div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin:0 0 10px"><label style="font-weight:700">المنشأة: <select id="inc_f"><option value="all" ${st.fac==='all'?'selected':''}>كل المنشآت</option>${facs.filter(f=>f.status!=='archived').map(f=>`<option value="${f.id}" ${f.id===st.fac?'selected':''}>${esc(f.name_ar)}</option>`).join('')}</select></label><button class="btn sm gold" id="inc_exp">تصدير Excel مجمع لكل المنشآت</button><button class="btn sm" id="inc_prn">طباعة / PDF</button></div>`:'';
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
  const incX=$('#inc_exp');if(incX)incX.onclick=()=>incAggXls();const incP=$('#inc_prn');if(incP)incP.onclick=()=>incAggXls('print');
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
 $('#main').innerHTML=kpPrintHead(st)+title('📊 مؤشرات سلامة المرضى','<button class="btn sm ghost" id="kp_exp">تصدير Excel (xlsx) للشهر</button>')+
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
   dlXlsx(XB.build(Object.assign(await tbx('k','مؤشرات سلامة المرضى بالمستشفيات عن الفترة من '+mTxt(st.month)+' إلى '+mTxt(ms[ms.length-1]),'all'),{pretty:true,headerH:48,sheetName:'مؤشرات الفترة',header:head,rows:rows,detail:{sheetName:'تفصيل الشهور',header:dhead,rows:det},chart:{title:'متوسط المؤشرات خلال الفترة',catCol:'A',valCol:colName(KPIS.length+1),valTitle:'المتوسط العام %',colors:sum.map(r=>hex(r[KPIS.length+1])),nrows:sum.length}})),'kpi-'+st.month+'_'+st.to+'.xlsx');
   return;
  }
  if(st.fac==='all'){
   const rows=visFacs.map(f=>{const a=avgFor(f.id);return [f.name_ar,...KPIS.map(k=>{const r=map[key(f.id,st.month,k[0])];return r?kPct(r.num,r.den):null}),a.avg]});
   const avgCol=colName(KPIS.length+1);
   const head=['المنشأة',...KPIS.map(k=>k[1]),'المتوسط العام %'];
   dlXlsx(XB.build(Object.assign(await tbx('k','مؤشرات سلامة المرضى بالمستشفيات عن شهر '+mTxt(st.month),'all'),{pretty:true,headerH:48,sheetName:'نسب المؤشرات',header:head,rows:rows,chart:{title:'متوسط مؤشرات سلامة المرضى - '+st.month,catCol:'A',valCol:avgCol,valTitle:'المتوسط العام %',colors:rows.map(r=>hex(r[KPIS.length+1])),anchorCol:0,anchorRow:rows.length+3,height:3600000}})),'kpi-'+st.month+'.xlsx');
   return;
  }
  const head=['المنشأة','الشهر','اسم المؤشر','البسط','المقام','النسبة %'];
  const rows=KPIS.map(k=>{const r=map[key(st.fac,st.month,k[0])];return [facName(st.fac),st.month,k[1],k[2]+'\n'+(r&&r.num!==null?r.num:''),k[3]+'\n'+(r&&r.den!==null?r.den:''),r?kPct(r.num,r.den):null]});
  dlXlsx(XB.build(Object.assign(await tbx('k','مؤشرات سلامة المرضى - '+facName(st.fac)+' عن شهر '+mTxt(st.month),st.fac),{pretty:true,headerH:48,sheetName:'المؤشرات',header:head,rows:rows,widths:[22,10,26,48,48,14],chart:{title:'مؤشرات '+facName(st.fac)+' - '+st.month,catCol:'C',valCol:'F',valTitle:'النسبة %',colors:rows.map(r=>hex(r[5])),anchorCol:7}})),'kpi-'+st.fac.slice(0,8)+'-'+st.month+'.xlsx');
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
 const extra='';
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
<div style="page-break-inside:avoid">${sec(REP_SEC.kp,'<div style="text-align:right;margin:2px 0 4px">الالتزام بالحصر الشامل للمؤشرات المطلوبة كمرحلة أولى لجميع المستشفيات بالمحافظة (شهريًا).</div>'+tbl(RH.kp,mdl.kp))}
${M.notes?`<div class="sec"><div class="sh">ملاحظات</div><div class="nt">${esc(M.notes)}</div></div>`:''}
${extra}
${sign}
</div>
</td></tr></tbody></table>
<script>window.onload=function(){setTimeout(function(){window.print()},400)}<\/script></body></html>`;
}
function kpPrintHead(st){
 const lg=location.origin+location.pathname.replace(/[^\/]*$/,'')+'logo.jpg';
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
 const sheets=[sh('الخطط',REP_SEC.capa,'capa'),sh('التدريب',REP_SEC.trn,'trn'),sh('التدريب بالمنشأة','ثانيًا: على مستوى المنشأة','trnF'),sh('الفريق',REP_SEC.team,'team'),sh('المشاريع',REP_SEC.proj,'proj'),sh('مسئول المخاطر',REP_SEC.risk5,'risk5'),sh('التقييم الدوري',REP_SEC.risk,'risk'),sh('المؤشرات',REP_SEC.kp,'kp')];

 PX.dlXlsx(PX.XB.buildSheets({titleLines:tb.titleLines,signers:tb.signers,logo:tb.logo,logo2:tb.logo2,hdr:tb.hdr,logoExt:tb.logoExt,colW:16,sheets}),'تقرير الربع سنوي - '+facName(d.fac)+' - '+d.y+' Q'+d.q+'.xlsx');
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
  <div class="card" style="margin-bottom:10px"><div class="f"><label>ملاحظات</label>${ta('m_notes',M.notes)}</div><div class="err" id="rp_err"></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn gold" id="rp_save">حفظ</button><button class="btn" id="rp_print">طباعة / PDF</button><button class="btn" id="rp_xls">تنزيل Excel</button></div></div>`;
  const collect=()=>{const m={capa:{},trn:{}};document.querySelectorAll('.m_obst').forEach(i=>{(m.capa[i.dataset.id]=m.capa[i.dataset.id]||{}).obst=i.value});document.querySelectorAll('.m_done').forEach(i=>{(m.capa[i.dataset.id]=m.capa[i.dataset.id]||{}).done=i.value});document.querySelectorAll('.m_place').forEach(i=>{(m.trn[i.dataset.id]=m.trn[i.dataset.id]||{}).place=i.value});m.risk={assessed:$('#m_ra').value,method:$('#m_rm').value,prior:$('#m_rpr').value,fmea:$('#m_rfm').value,plansDone:$('#m_rpd').value,plans:$('#m_rpt').value,owner:$('#m_rown').value};m.notes=$('#m_notes').value;return m};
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

  <div class="err" id="s_err"></div><button class="btn gold" id="s_ok">حفظ الإعدادات</button></div>`;
  $('#s_ok').onclick=async()=>{const det={risk_name:$('#s_rn').value.trim(),risk_dir:$('#s_rd').value.trim(),risk_dept:$('#s_rp').value.trim(),coord:$('#s_co').value.trim(),director:$('#s_di').value.trim(),target_nur:$('#s_tn').value,target_dr:$('#s_td').value,target_fac:$('#s_tf').value,grp:(()=>{const g={};document.querySelectorAll('.s_gn').forEach(i=>{g[i.dataset.k]={name:i.value.trim(),job:''}});document.querySelectorAll('.s_gj').forEach(i=>{g[i.dataset.k].job=i.value.trim()});return g})()};const rr={facility_id:st.fac,title:'settings',status:'active',details:det,updated_at:new Date().toISOString()};const res=row?await sb.from('ps_settings').update(rr).eq('id',row.id):await sb.from('ps_settings').insert(Object.assign({created_by:me&&me.id},rr));$('#s_err').textContent=res.error?saveErr(res.error):'تم الحفظ'};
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

/* ---- nav ---- */
const ins=[['inc','⚠️','الإبلاغ عن الأحداث العارضة (OVR)'],['capa','🔄','خطط التحسين'],['risk','🛡️','إدارة المخاطر'],['aud','✅','التقييم الذاتي (SAT)'],['pol','📄','السياسات'],['trn','🎓','التدريب'],['cs','📋','تقييم أداء اللجان'],['psikpi','📊','مؤشرات سلامة المرضى']];
const at=NAV.findIndex(n=>n[0]==='audit');
ins.forEach((n,i)=>NAV.splice((at<0?NAV.length:at)+i,0,[n[0],n[1],n[2],()=>true]));
NAV.splice((NAV.findIndex(n=>n[0]==='audit')+1)||NAV.length,0,['rep','🗂️','التقارير',()=>true]);
NAV.splice(NAV.findIndex(n=>n[0]==='audit')+1||NAV.length,0,['space','💾','مساحة درايف',()=>me&&(me.role==='master_admin'||(me.role==='super_admin'&&Array.isArray(me.modules)&&me.modules.includes('space')))]);
if(typeof me!=='undefined'&&me)buildNav();
})();
