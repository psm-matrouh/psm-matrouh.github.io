/* محكمة التدريب — منطق الحساب والتحليل (نقي، من غير DOM) */
(function(root){
'use strict';
var W={verdict:15,evidence:15,diagnosis:35,court:25,speed:10};
var CASE_SECONDS=360;

function scoreAnswer(c, a){
  /* a: {verdict, evidence, diagnosis, court, msLeft} — c: صف القضية من mahkama-cases.json */
  var q2 = c.q2 ? c.q2.correct : c.diagnosis;          /* القضية الخامسة سؤالها التاني مخصوص */
  var s={verdict:0,evidence:0,diagnosis:0,court:0,speed:0,total:0};
  if(a.verdict===c.verdict) s.verdict=W.verdict;
  if(Number(a.evidence)===Number(c.evidence_correct)) s.evidence=W.evidence;
  if(a.diagnosis===q2) s.diagnosis=W.diagnosis;
  if(a.court===c.court) s.court=W.court;
  var left=Math.max(0,Math.min(CASE_SECONDS,Number(a.msLeft)||0));
  s.speed=Math.round(W.speed*left/CASE_SECONDS);
  s.total=s.verdict+s.evidence+s.diagnosis+s.court+s.speed;
  return s;
}

/* تحليل الاحتياج: كل إجابة بتغذي المحاور الأربعة */
function axisWeights(c,a){
  var q2 = c.q2 ? c.q2.correct : c.diagnosis;
  var w={knowledge:0,resources:0,motivation:0,monitoring:0};
  var diag=a.diagnosis===q2?a.diagnosis:(a.diagnosis||'');
  if(w.hasOwnProperty(diag)) w[diag]+=1;                       /* السؤال 2: نقطة كاملة */
  if(a.court==='training') w.knowledge+=0.5;                   /* المحكمة: نصف نقطة */
  else if(a.court==='management') w.monitoring+=0.5;
  else if(a.court==='both'){w.knowledge+=0.25;w.monitoring+=0.25}
  return w;
}

function analyse(cases, answersByCase){
  var w={knowledge:0,resources:0,motivation:0,monitoring:0}, sys=0, answered=0;
  for(var i=0;i<cases.length;i++){
    var a=answersByCase[i]; if(!a) continue; answered++;
    var x=axisWeights(cases[i],a);
    for(var k in w) if(w.hasOwnProperty(k)) w[k]+=x[k]||0;
    if(a.verdict==='not'||a.verdict==='partial') sys++;
  }
  var sum=w.knowledge+w.resources+w.motivation+w.monitoring;
  var pct={};
  for(var k2 in w) if(w.hasOwnProperty(k2)) pct[k2]=sum>0?Math.round(w[k2]/sum*100):0;
  return {weights:w,percent:pct,total:sum,answered:answered,systemMarks:sys};
}

var REC={
  knowledge:'برنامج تدريبي على أداة تقييم مخاطر السقوط + تدريب عملي على حالات حقيقية.',
  resources:'خطة توفير وتوزيع وصيانة وسائل المساعدة على الحركة — مش تدريب.',
  motivation:'تدريب تذكيري قصير + ربط الالتزام بالمتابعة والمساءلة.',
  monitoring:'Audit شهري للالتزام ومؤشر السقوط، مع تغذية راجعة للفرق.'
};
function recommendations(pct){
  var out=[], keys=['knowledge','resources','motivation','monitoring'];
  keys.sort(function(a,b){return (pct[b]||0)-(pct[a]||0)});
  for(var i=0;i<keys.length;i++){ if((pct[keys[i]]||0)>0) out.push({axis:keys[i],pct:pct[keys[i]],text:REC[keys[i]]}) }
  return out;
}

function verdictLine(cases, answersByCase){
  var real=0;
  for(var i=0;i<cases.length;i++){
    var a=answersByCase[i]; if(!a) continue;
    if(a.diagnosis===cases[i].diagnosis && cases[i].verdict==='guilty') real++;
  }
  return real===1?'من 5 ظروف، ظرف واحد بس احتياج تدريبي حقيقي.':'راجع الإجابات — المفروض يطلع احتياج تدريبي حقيقي واحد بس.';
}

var API={W:W,CASE_SECONDS:CASE_SECONDS,scoreAnswer:scoreAnswer,axisWeights:axisWeights,analyse:analyse,recommendations:recommendations,verdictLine:verdictLine,REC:REC};
if(typeof module!=='undefined'&&module.exports) module.exports=API; else root.MK=API;
})(typeof window!=='undefined'?window:this);
