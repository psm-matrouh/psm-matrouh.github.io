/* minutes_docx.js — يبني ملف Word حقيقي (.docx) لنفس المحضر المطبوع.
   الاستخدام: buildMinutesDocx({m,att,fol,ag,rec,fac,cname,deptLogo,facLogo}) → Uint8Array
   deptLogo / facLogo: {bytes:Uint8Array, ext:'png'|'jpeg'} أو null
   رأس الصفحة (الشعارات والأربع أسطر) داخل header1.xml فيتكرر تلقائياً على كل صفحة. */
(function(){
  function enc(s){return new TextEncoder().encode(s)}
  function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
  function crc32(u8){var t=[],c,n,k;for(n=0;n<256;n++){c=n;for(k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}
    var crc=0xFFFFFFFF;for(var i=0;i<u8.length;i++)crc=t[(crc^u8[i])&0xFF]^(crc>>>8);return (crc^0xFFFFFFFF)>>>0}
  function zip(files){
    var parts=[],central=[],offset=0;
    files.forEach(function(f){
      var nameB=enc(f.name),crc=crc32(f.data),size=f.data.length;
      var lh=new Uint8Array(30+nameB.length),dv=new DataView(lh.buffer);
      dv.setUint32(0,0x04034b50,true);dv.setUint16(4,20,true);dv.setUint16(6,0x0800,true);dv.setUint16(8,0,true);
      dv.setUint16(10,0,true);dv.setUint16(12,0,true);dv.setUint32(14,crc,true);dv.setUint32(18,size,true);dv.setUint32(22,size,true);
      dv.setUint16(26,nameB.length,true);dv.setUint16(28,0,true);lh.set(nameB,30);
      parts.push(lh,f.data);
      var cd=new Uint8Array(46+nameB.length),cv=new DataView(cd.buffer);
      cv.setUint32(0,0x02014b50,true);cv.setUint16(4,20,true);cv.setUint16(6,20,true);cv.setUint16(8,0x0800,true);cv.setUint16(10,0,true);
      cv.setUint16(12,0,true);cv.setUint16(14,0,true);cv.setUint32(16,crc,true);cv.setUint32(20,size,true);cv.setUint32(24,size,true);
      cv.setUint16(28,nameB.length,true);cv.setUint16(30,0,true);cv.setUint16(32,0,true);cv.setUint16(34,0,true);cv.setUint16(36,0,true);
      cv.setUint32(38,0,true);cv.setUint32(42,offset,true);cd.set(nameB,46);
      central.push(cd);offset+=lh.length+size;
    });
    var cdStart=offset,cdSize=0;central.forEach(function(c){cdSize+=c.length});
    var end=new Uint8Array(22),ev=new DataView(end.buffer);
    ev.setUint32(0,0x06054b50,true);ev.setUint16(8,files.length,true);ev.setUint16(10,files.length,true);
    ev.setUint32(12,cdSize,true);ev.setUint32(16,cdStart,true);
    var out=new Uint8Array(cdStart+cdSize+22),p=0;
    parts.forEach(function(b){out.set(b,p);p+=b.length});
    central.forEach(function(c){out.set(c,p);p+=c.length});
    out.set(end,p);return out;
  }

  /* أبعاد الصورة من البايتات (PNG / JPEG) */
  function imgSize(b){
    if(!b||b.length<24)return null;
    if(b[0]===0x89&&b[1]===0x50){return {w:(b[16]<<24|b[17]<<16|b[18]<<8|b[19])>>>0,h:(b[20]<<24|b[21]<<16|b[22]<<8|b[23])>>>0}}
    if(b[0]===0xFF&&b[1]===0xD8){
      var i=2;
      while(i<b.length-9){
        if(b[i]!==0xFF){i++;continue}
        var mk=b[i+1];
        if(mk>=0xC0&&mk<=0xCF&&mk!==0xC4&&mk!==0xC8&&mk!==0xCC){
          return {h:(b[i+5]<<8|b[i+6]),w:(b[i+7]<<8|b[i+8])};
        }
        i+=2+(b[i+2]<<8|b[i+3]);
      }
    }
    return null;
  }

  var NS='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"';
  var FONT='Cairo';
  function run(text,o){o=o||{};
    var rpr='<w:rPr><w:rFonts w:ascii="'+FONT+'" w:hAnsi="'+FONT+'" w:cs="'+FONT+'"/>'+(o.b?'<w:b/><w:bCs/>':'')+(o.color?'<w:color w:val="'+o.color+'"/>':'')+'<w:sz w:val="'+(o.sz||20)+'"/><w:szCs w:val="'+(o.sz||20)+'"/>'+(o.ltr?'<w:rtl w:val="0"/>':'<w:rtl/>')+'</w:rPr>';
    return '<w:r>'+rpr+'<w:t xml:space="preserve">'+esc(text)+'</w:t></w:r>';
  }
  function para(text,o){o=o||{};
    var ppr='<w:pPr>'+(o.keep?'<w:keepNext/>':'')+(o.pbdr?'<w:pBdr><w:bottom w:val="single" w:sz="12" w:space="1" w:color="000000"/></w:pBdr>':'')+'<w:bidi/><w:spacing w:before="0" w:after="0" w:line="'+(o.line||240)+'" w:lineRule="auto"/>'+(o.jc?'<w:jc w:val="'+o.jc+'"/>':'')+'</w:pPr>';
    return '<w:p>'+ppr+(text?run(text,o):'')+'</w:p>';
  }
  function gap(){return '<w:p><w:pPr><w:bidi/><w:spacing w:before="0" w:after="0" w:line="140" w:lineRule="exact"/></w:pPr></w:p>'}
  function imgPara(rid,emu,id){
    var d='<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="'+emu.cx+'" cy="'+emu.cy+'"/><wp:docPr id="'+id+'" name="logo'+id+'"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="'+id+'" name="logo'+id+'"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="'+rid+'"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="'+emu.cx+'" cy="'+emu.cy+'"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>';
    return '<w:p><w:pPr><w:bidi/><w:jc w:val="center"/><w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/></w:pPr>'+d+'</w:p>';
  }
  function cell(content,w,o){o=o||{};
    var shd=o.fill?'<w:shd w:val="clear" w:color="auto" w:fill="'+o.fill+'"/>':'';
    var va='<w:vAlign w:val="'+(o.va||'center')+'"/>';
    var body=Array.isArray(content)?content:[para(content,o)];
    return '<w:tc><w:tcPr><w:tcW w:w="'+w+'" w:type="dxa"/>'+shd+va+'</w:tcPr>'+body.join('')+'</w:tc>';
  }
  function table(rows,widths,opts){
    opts=opts||{};
    var grid=widths.map(function(w){return '<w:gridCol w:w="'+w+'"/>'}).join('');
    var bd='<w:tblBorders><w:top w:val="single" w:sz="6" w:color="000000"/><w:left w:val="single" w:sz="6" w:color="000000"/><w:bottom w:val="single" w:sz="6" w:color="000000"/><w:right w:val="single" w:sz="6" w:color="000000"/><w:insideH w:val="single" w:sz="6" w:color="000000"/><w:insideV w:val="single" w:sz="6" w:color="000000"/></w:tblBorders>';
    var lastRow=rows.length-1;
    var trs=rows.map(function(cells,ri){
      var keep=ri<lastRow;
      return '<w:tr><w:trPr><w:cantSplit/></w:trPr>'+cells.map(function(c){
        var w=c.w||1000;
        if(c.span){
          return '<w:tc><w:tcPr><w:tcW w:w="'+w+'" w:type="dxa"/><w:gridSpan w:val="'+c.span+'"/>'+(c.fill?'<w:shd w:val="clear" w:color="auto" w:fill="'+c.fill+'"/>':'')+'<w:vAlign w:val="center"/></w:tcPr>'+para(c.text,{b:c.b,jc:c.jc||'center',sz:c.sz,color:c.color,keep:keep,line:336,ltr:c.ltr})+'</w:tc>';
        }
        return cell(c.text,w,{fill:c.fill,b:c.b,jc:c.jc||'center',sz:c.sz,color:c.color,keep:keep,line:336,ltr:c.ltr});
      }).join('')+'</w:tr>';
    }).join('');
    return '<w:tbl><w:tblPr><w:tblW w:w="'+(opts.w||9360)+'" w:type="dxa"/><w:jc w:val="center"/>'+bd+'<w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="60" w:type="dxa"/><w:left w:w="80" w:type="dxa"/><w:bottom w:w="60" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>'+grid+'</w:tblGrid>'+trs+'</w:tbl>';
  }
  function dateTxt(s){if(!s)return '';var p=String(s).slice(0,10).split('-');return p.length===3?'\u200E'+p[2]+' / '+p[1]+' / '+p[0]:''}
  var DAYS=['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
  function dayTxt(s){if(!s)return '';var d=new Date(s+'T00:00:00');return isNaN(d)?'':DAYS[d.getDay()]}

  window.buildMinutesDocx=function(o){
    var m=o.m,att=o.att||[],fol=o.fol||[],ag=o.ag||[],rec=o.rec||[],fac=o.fac||{};
    var pres=att.filter(function(x){return x.present}),abs=att.filter(function(x){return !x.present});
    var NAVY='0F3270',RED='C0392B',GREY='E8E8E8';
    var W=9360;
    var media=[],hdrRels=[];
    function addImg(img,rid,cy){
      if(!img||!img.bytes||!img.bytes.length)return null;
      var ext=(img.ext||'png').toLowerCase()==='jpeg'?'jpeg':'png';
      var sz=imgSize(img.bytes)||{w:1,h:1};
      var h=cy,cx=Math.round(h*sz.w/sz.h);
      var maxCx=1600000;
      if(cx>maxCx){cx=maxCx;h=Math.round(cx*sz.h/sz.w)}
      media.push({name:'word/media/'+rid+'.'+ext,data:img.bytes});
      hdrRels.push('<Relationship Id="rId'+rid+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/'+rid+'.'+ext+'"/>');
      return imgPara('rId'+rid,{cx:cx,cy:h},rid==='img1'?101:102);
    }

    /* ---------- رأس الصفحة (يتكرر على كل صفحة) ---------- */
    var LOGO_CY=560000; /* ≈ 1.55 سم */
    var deptXml=addImg(o.deptLogo,'img1',LOGO_CY);
    var facXml=addImg(o.facLogo,'img2',LOGO_CY);
    var hdrTable='<w:tbl><w:tblPr><w:bidiVisual/><w:tblW w:w="'+W+'" w:type="dxa"/><w:jc w:val="center"/>'+
      '<w:tblBorders><w:top w:val="none" w:sz="0"/><w:left w:val="none" w:sz="0"/><w:bottom w:val="none" w:sz="0"/><w:right w:val="none" w:sz="0"/><w:insideH w:val="none" w:sz="0"/><w:insideV w:val="none" w:sz="0"/></w:tblBorders><w:tblLayout w:type="fixed"/></w:tblPr>'+
      '<w:tblGrid><w:gridCol w:w="1600"/><w:gridCol w:w="6160"/><w:gridCol w:w="1600"/></w:tblGrid><w:tr>'+
      '<w:tc><w:tcPr><w:tcW w:w="1600" w:type="dxa"/><w:vAlign w:val="center"/></w:tcPr>'+(deptXml||para('',{}))+'</w:tc>'+
      '<w:tc><w:tcPr><w:tcW w:w="6160" w:type="dxa"/><w:vAlign w:val="center"/></w:tcPr>'+
        para('محافظة مطروح',{b:true,jc:'center',sz:24,line:288})+
        para('مديرية الشئون الصحية',{b:true,jc:'center',sz:24,line:288})+
        para(fac.name_ar||'',{b:true,jc:'center',sz:24,line:288})+
        para('فريق سلامة المرضى وجودة الرعاية الصحية',{b:true,jc:'center',sz:22,line:264})+
      '</w:tc>'+
      '<w:tc><w:tcPr><w:tcW w:w="1600" w:type="dxa"/><w:vAlign w:val="center"/></w:tcPr>'+(facXml||para('',{}))+'</w:tc>'+
      '</w:tr></w:tbl>';
    var hdrXml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:hdr '+NS+'>'+hdrTable+
      para('',{pbdr:true})+'</w:hdr>';

    /* ---------- متن المحضر ---------- */
    var body=[];
    body.push(para('محضر اجتماع',{b:true,jc:'center',sz:32}));

    var t1=[[{w:3040,text:'اسم اللجنة',fill:GREY,b:true},{w:6320,text:o.cname||'',jc:'center'}],
            [{w:3040,text:'اجتماع رقم',fill:GREY,b:true},{w:6320,text:String(m.meeting_no||''),jc:'center'}]];
    body.push(table(t1,[3040,6320]));
    body.push(gap());

    var t2=[[{w:1900,text:'اليوم',fill:GREY,b:true},{w:2780,text:dayTxt(m.meeting_date),jc:'center'},{w:1400,text:'التاريخ',fill:GREY,b:true},{w:3280,text:dateTxt(m.meeting_date),jc:'center',ltr:true}],
            [{w:1900,text:'وقت البدء',fill:GREY,b:true},{w:2780,text:String(m.start_time||'').slice(0,5),jc:'center'},{w:1400,text:'وقت الإنتهاء',fill:GREY,b:true},{w:3280,text:String(m.end_time||'').slice(0,5),jc:'center'}],
            [{w:1900,text:'المكان',fill:GREY,b:true},{w:7460,text:m.place||'',jc:'center',span:3}],
            [{w:1900,text:'منسق الإجتماع',fill:GREY,b:true},{w:2780,text:m.coordinator||'',jc:'center'},{w:1400,text:'اعتماد',fill:GREY,b:true},{w:3280,text:m.approval||'',jc:'center'}]];
    body.push(table(t2,[1900,2780,1400,3280]));
    body.push(gap());

    var at=[[{w:W,text:'الحضور',fill:NAVY,color:'FFFFFF',b:true,sz:22,span:4}],
            [{w:600,text:'م',fill:GREY,b:true},{w:3000,text:'الإسم',fill:GREY,b:true},{w:3760,text:'الوظيفة',fill:GREY,b:true},{w:2000,text:'التوقيع',fill:GREY,b:true}]];
    pres.forEach(function(x,i){at.push([{w:600,text:String(i+1),jc:'center'},{w:3000,text:x.full_name||''},{w:3760,text:x.job_title||''},{w:2000,text:''}])});
    if(!pres.length)at.push([{w:600,text:'',jc:'center'},{w:3000,text:''},{w:3760,text:''},{w:2000,text:''}]);
    body.push(table(at,[600,3000,3760,2000]));
    body.push(gap());

    var ab=[[{w:W,text:'الغياب',fill:RED,color:'FFFFFF',b:true,sz:22,span:3}],
            [{w:600,text:'م',fill:GREY,b:true},{w:4400,text:'الإسم',fill:GREY,b:true},{w:4360,text:'الوظيفة',fill:GREY,b:true}]];
    abs.forEach(function(x,i){ab.push([{w:600,text:String(i+1),jc:'center'},{w:4400,text:x.full_name||''},{w:4360,text:x.job_title||''}])});
    if(!abs.length)ab.push([{w:600,text:'',jc:'center'},{w:4400,text:''},{w:4360,text:''}]);
    body.push(table(ab,[600,4400,4360]));
    body.push(gap());

    var fo=[[{w:W,text:'متابعة توصيات الإجتماع السابق',fill:RED,color:'FFFFFF',b:true,sz:22,span:5}],
            [{w:600,text:'م',fill:GREY,b:true},{w:3300,text:'الموضوع',fill:GREY,b:true},{w:2000,text:'المسؤول عن التنفيذ',fill:GREY,b:true},{w:1200,text:'تم / لم يتم',fill:GREY,b:true},{w:2260,text:'المعوقات',fill:GREY,b:true}]];
    (fol.length?fol:[{topic:'',owner:'',done:null,obstacles:''}]).forEach(function(x,i){
      fo.push([{w:600,text:String(i+1),jc:'center'},{w:3300,text:x.topic||''},{w:2000,text:x.owner||''},{w:1200,text:x.done===true?'تم':x.done===false?'لم يتم':'',jc:'center'},{w:2260,text:x.obstacles||''}]);
    });
    body.push(table(fo,[600,3300,2000,1200,2260]));
    body.push(gap());

    body.push('<w:p><w:pPr><w:bidi/><w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/></w:pPr><w:r><w:br w:type="page"/></w:r></w:p>');
    var ag2=[[{w:W,text:'جدول الأعمال (أجندة الاجتماع)',fill:NAVY,color:'FFFFFF',b:true,sz:22,span:4}],
             [{w:600,text:'',fill:GREY,b:true},{w:4560,text:'الموضوع',fill:GREY,b:true},{w:1500,text:'الوقت',fill:GREY,b:true},{w:2700,text:'المسؤول عن التنفيذ',fill:GREY,b:true}]];
    (ag.length?ag:[{topic:'',item_time:'',owner:''}]).forEach(function(x,i){
      ag2.push([{w:600,text:String(i+1),jc:'center'},{w:4560,text:x.topic||''},{w:1500,text:x.item_time||'',jc:'center'},{w:2700,text:x.owner||''}]);
    });
    body.push(table(ag2,[600,4560,1500,2700]));
    body.push(gap());

    var rc=[[{w:W,text:'توصيات الاجتماع الحالي',fill:NAVY,color:'FFFFFF',b:true,sz:22,span:5}],
            [{w:600,text:'م',fill:GREY,b:true},{w:3000,text:'الموضوع',fill:GREY,b:true},{w:2460,text:'الإجراء',fill:GREY,b:true},{w:1800,text:'المسؤول عن التنفيذ',fill:GREY,b:true},{w:1500,text:'المدة الزمنية للتنفيذ',fill:GREY,b:true}]];
    (rec.length?rec:[{topic:'',action:'',owner:'',duration:''}]).forEach(function(x,i){
      rc.push([{w:600,text:String(i+1),jc:'center'},{w:3000,text:x.topic||''},{w:2460,text:x.action||''},{w:1800,text:x.owner||''},{w:1500,text:x.duration||''}]);
    });
    body.push(table(rc,[600,3000,2460,1800,1500]));
    body.push(gap());
    body.push(para('يتم انعقاد هذه اللجنه شهريا بحضور 75% من الأعضاء و لما لها من مهام و مسؤوليات',{b:true,jc:'center',sz:18}));

    var nm=[[{w:W,text:'الإجتماع القادم',fill:NAVY,color:'FFFFFF',b:true,sz:22,span:5}],
            [{w:900,text:'رقم',fill:GREY,b:true},{w:2260,text:'المكان',fill:GREY,b:true},{w:1800,text:'اليوم',fill:GREY,b:true},{w:2400,text:'التاريخ',fill:GREY,b:true},{w:2000,text:'الوقت',fill:GREY,b:true}],
            [{w:900,text:String(m.next_meeting_no||''),jc:'center'},{w:2260,text:m.next_meeting_place||'',jc:'center'},{w:1800,text:dayTxt(m.next_meeting_date),jc:'center'},{w:2400,text:dateTxt(m.next_meeting_date),jc:'center',ltr:true},{w:2000,text:String(m.next_meeting_time||'').slice(0,5),jc:'center'}]];
    body.push(table(nm,[900,2260,1800,2400,2000]));
    body.push(gap());
    body.push('<w:tbl><w:tblPr><w:tblW w:w="'+W+'" w:type="dxa"/><w:jc w:val="center"/><w:tblBorders><w:top w:val="none" w:sz="0"/><w:left w:val="none" w:sz="0"/><w:bottom w:val="none" w:sz="0"/><w:right w:val="none" w:sz="0"/><w:insideH w:val="none" w:sz="0"/><w:insideV w:val="none" w:sz="0"/></w:tblBorders></w:tblPr><w:tblGrid><w:gridCol w:w="4680"/><w:gridCol w:w="4680"/></w:tblGrid><w:tr><w:trPr><w:cantSplit/></w:trPr>'+
      '<w:tc><w:tcPr><w:tcW w:w="4680" w:type="dxa"/><w:tcBorders><w:top w:val="single" w:sz="6" w:color="000000"/></w:tcBorders></w:tcPr>'+para('توقيع منسق اللجنة',{b:true,jc:'center'})+'</w:tc>'+
      '<w:tc><w:tcPr><w:tcW w:w="4680" w:type="dxa"/><w:tcBorders><w:top w:val="single" w:sz="6" w:color="000000"/></w:tcBorders></w:tcPr>'+para('اعتماد مدير المستشفى ،،،،،',{b:true,jc:'center'})+'</w:tc>'+
      '</w:tr></w:tbl>');

    var sect='<w:sectPr><w:headerReference w:type="default" r:id="rIdHdr"/><w:pgSz w:w="11906" w:h="16838"/>'+
      '<w:pgMar w:top="2600" w:right="1080" w:bottom="1008" w:left="1080" w:header="960" w:footer="480" w:gutter="0"/>'+
      '<w:pgBorders w:offsetFrom="page"><w:top w:val="thinThickSmallGap" w:sz="24" w:space="24" w:color="auto"/><w:left w:val="thinThickSmallGap" w:sz="24" w:space="24" w:color="auto"/><w:bottom w:val="thinThickSmallGap" w:sz="24" w:space="24" w:color="auto"/><w:right w:val="thinThickSmallGap" w:sz="24" w:space="24" w:color="auto"/></w:pgBorders><w:cols w:space="720"/></w:sectPr>';

    var doc='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document '+NS+'><w:body>'+body.join('')+sect+'</w:body></w:document>';

    var styles='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="'+FONT+'" w:hAnsi="'+FONT+'" w:cs="'+FONT+'"/><w:sz w:val="20"/><w:szCs w:val="20"/><w:rtl/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:bidi/><w:spacing w:before="0" w:after="0"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style></w:styles>';

    var ct='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Default Extension="jpeg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/></Types>';
    var rels='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>';
    var drels='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rIdHdr" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/></Relationships>';
    var hrels='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+hdrRels.join('')+'</Relationships>';

    var files=[
      {name:'[Content_Types].xml',data:enc(ct)},
      {name:'_rels/.rels',data:enc(rels)},
      {name:'word/document.xml',data:enc(doc)},
      {name:'word/styles.xml',data:enc(styles)},
      {name:'word/header1.xml',data:enc(hdrXml)},
      {name:'word/_rels/document.xml.rels',data:enc(drels)},
      {name:'word/_rels/header1.xml.rels',data:enc(hrels)}
    ].concat(media);
    return zip(files);
  };
})();
